import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { Button } from "@/components/reusable/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  MainTestMediaQuestion as MainTestMediaQuestionData,
  MainTestRecordingMode,
  ValidatedMediaRecording,
} from "@/entities/Session";
import MainTestMediaPlayer from "@/components/reusable/MainTestMediaPlayer";

interface MainTestMediaQuestionProps {
  question: MainTestMediaQuestionData;
  sessionId: number;
  questionNumber: number;
  totalQuestions: number;
  cameraDeviceId?: string;
  microphoneDeviceId?: string;
  onRecordingChange: (
    sessionQuestionId: number,
    recording: ValidatedMediaRecording | null,
  ) => void | Promise<void>;
}

interface RecordingResult extends ValidatedMediaRecording {
  previewUrl: string;
}

function formatTime(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getRecordingError(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError" || error.name === "SecurityError") {
      return "Permission to use the microphone or camera was denied. Allow access in your browser settings and try again.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "The required microphone or camera could not be found.";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "The microphone or camera is already in use by another application.";
    }
  }
  return error instanceof Error ? error.message : "Unable to start recording. Check your devices and try again.";
}

function getRecorderOptions(mode: MainTestRecordingMode): MediaRecorderOptions | undefined {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return undefined;
  }

  const mimeTypes = mode === "VIDEO"
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["audio/webm;codecs=opus", "audio/webm"];
  const mimeType = mimeTypes.find((candidate) => MediaRecorder.isTypeSupported(candidate));
  return mimeType ? { mimeType } : undefined;
}

function MainTestMediaQuestion({
  question,
  sessionId,
  questionNumber,
  totalQuestions,
  cameraDeviceId,
  microphoneDeviceId,
  onRecordingChange,
}: MainTestMediaQuestionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const mountedRef = useRef(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recording, setRecording] = useState<RecordingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isValidated, setIsValidated] = useState(question.hasRecording);
  const [isSaving, setIsSaving] = useState(false);
  const [replaceSavedRecording, setReplaceSavedRecording] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<"checking" | "ready" | "error" | "not-required">("checking");
  const [microphoneStatus, setMicrophoneStatus] = useState<"checking" | "ready" | "error">("checking");
  const [audioLevel, setAudioLevel] = useState(0);

  const mode = question.recordingConfig.mode;
  const maxDurationSeconds = Number.isFinite(question.recordingConfig.maxDurationSeconds)
    && question.recordingConfig.maxDurationSeconds > 0
    ? question.recordingConfig.maxDurationSeconds
    : 1;
  const minDurationSeconds = Number.isFinite(question.recordingConfig.minDurationSeconds)
    && question.recordingConfig.minDurationSeconds >= 0
    ? question.recordingConfig.minDurationSeconds
    : 0;
  const maxDurationMs = maxDurationSeconds * 1000;
  const remainingMs = Math.max(0, maxDurationMs - elapsedMs);
  const minDurationMs = minDurationSeconds * 1000;
  const validDurationConfig = minDurationSeconds <= maxDurationSeconds;
  const hasValidDuration = validDurationConfig && !!recording
    && recording.durationMs >= minDurationMs
    && recording.durationMs <= maxDurationMs;
  const canValidate = !!recording && hasValidDuration && !isValidated;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    let active = true;
    let audioContext: AudioContext | null = null;
    let audioSource: MediaStreamAudioSourceNode | null = null;
    let analyser: AnalyserNode | null = null;
    let animationFrame = 0;

    const initializeDevices = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("error");
        setMicrophoneStatus("error");
        setError("This browser does not support camera and microphone access.");
        return;
      }

      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          video: mode === "VIDEO"
            ? (cameraDeviceId ? { deviceId: { exact: cameraDeviceId } } : true)
            : false,
          audio: microphoneDeviceId ? { deviceId: { exact: microphoneDeviceId } } : true,
        });
        if (!active) {
          nextStream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = nextStream;
        setStream(nextStream);
        setCameraStatus(mode === "VIDEO"
          ? (nextStream.getVideoTracks().length ? "ready" : "error")
          : "not-required");
        setMicrophoneStatus(nextStream.getAudioTracks().length ? "ready" : "error");
        if (!nextStream.getAudioTracks().length || (mode === "VIDEO" && !nextStream.getVideoTracks().length)) {
          setError(mode === "VIDEO"
            ? "Both a working camera and microphone are required for this assessment."
            : "A working microphone is required for this assessment.");
        }

        try {
          audioContext = new AudioContext();
          audioSource = audioContext.createMediaStreamSource(nextStream);
          analyser = audioContext.createAnalyser();
          analyser.fftSize = 512;
          audioSource.connect(analyser);
          await audioContext.resume();

          const samples = new Uint8Array(analyser.fftSize);
          let lastUpdate = 0;
          const measureLevel = (timestamp: number) => {
            if (!active || !analyser) return;
            analyser.getByteTimeDomainData(samples);
            if (timestamp - lastUpdate >= 50) {
              let sumSquares = 0;
              for (const sample of samples) {
                const normalized = (sample - 128) / 128;
                sumSquares += normalized * normalized;
              }
              setAudioLevel(Math.min(100, Math.round(Math.sqrt(sumSquares / samples.length) * 350)));
              lastUpdate = timestamp;
            }
            animationFrame = window.requestAnimationFrame(measureLevel);
          };
          animationFrame = window.requestAnimationFrame(measureLevel);
        } catch {
          setAudioLevel(0);
        }
      } catch (deviceError: unknown) {
        if (active) {
          const message = getRecordingError(deviceError);
          setError(message);
          setCameraStatus("error");
          setMicrophoneStatus("error");
        }
      }
    };

    void initializeDevices();
    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      audioSource?.disconnect();
      analyser?.disconnect();
      if (audioContext && audioContext.state !== "closed") void audioContext.close();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [cameraDeviceId, microphoneDeviceId, mode]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.srcObject = stream;
    return () => {
      if (videoRef.current?.srcObject === stream) videoRef.current.srcObject = null;
    };
  }, [stream]);

  useEffect(() => {
    if (!recording) return;
    return () => URL.revokeObjectURL(recording.previewUrl);
  }, [recording]);

  useEffect(() => {
    if (!isRecording) return;

    const timerId = window.setInterval(() => {
      const currentElapsed = Math.min(Date.now() - startedAtRef.current, maxDurationMs);
      setElapsedMs(currentElapsed);
      if (currentElapsed >= maxDurationMs && recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
    }, 100);

    return () => window.clearInterval(timerId);
  }, [isRecording, maxDurationMs]);

  const startRecording = async () => {
    if (isRecording) return;
    setError(null);
    setElapsedMs(0);

    if (typeof MediaRecorder === "undefined") {
      setError("This browser does not support camera and microphone recording.");
      return;
    }

    if (!streamRef.current || microphoneStatus !== "ready" || (mode === "VIDEO" && cameraStatus !== "ready")) {
      setError(mode === "VIDEO"
        ? "Wait until both your camera and microphone are ready before recording."
        : "Wait until your microphone is ready before recording.");
      return;
    }

    try {
      chunksRef.current = [];
      const recordingStream = mode === "VIDEO"
        ? streamRef.current
        : new MediaStream(streamRef.current.getAudioTracks());
      const recorder = new MediaRecorder(recordingStream, getRecorderOptions(mode));
      recorderRef.current = recorder;
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (mountedRef.current) setError("A recording error occurred. Please retry.");
        if (recorder.state === "recording") recorder.stop();
      };
      recorder.onstop = () => {
        const durationMs = Math.min(Date.now() - startedAtRef.current, maxDurationMs);
        const recorderMimeType = recorder.mimeType || chunksRef.current[0]?.type || "";
        const normalizedMimeType = recorderMimeType.split(";")[0]?.trim().toLowerCase()
          || (mode === "VIDEO" ? "video/webm" : "audio/webm");
        const mimeType = normalizedMimeType === "video/webm" || normalizedMimeType === "audio/webm"
          ? normalizedMimeType
          : (mode === "VIDEO" ? "video/webm" : "audio/webm");
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (!mountedRef.current) return;
        setIsRecording(false);
        setElapsedMs(durationMs);
        if (blob.size === 0) {
          setError("The recording is empty. Check your device and try again.");
          return;
        }
        setRecording({
          blob,
          mode,
          mimeType,
          durationMs,
          previewUrl: URL.createObjectURL(blob),
        });
      };

      startedAtRef.current = Date.now();
      recorder.start(250);
      setIsRecording(true);
    } catch (recordingError: unknown) {
      setError(getRecordingError(recordingError));
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const retryRecording = () => {
    if (isRecording) return;
    setRecording(null);
    setElapsedMs(0);
    setError(null);
    setIsValidated(false);
    setReplaceSavedRecording(question.hasRecording);
    onRecordingChange(question.sessionQuestionId, null);
  };

  const validateRecording = async () => {
    if (!recording || !hasValidDuration || isSaving) return;
    setError(null);
    setIsSaving(true);
    try {
      await onRecordingChange(question.sessionQuestionId, {
        blob: recording.blob,
        mode: recording.mode,
        mimeType: recording.mimeType,
        durationMs: recording.durationMs,
      });
      setIsValidated(true);
      setReplaceSavedRecording(false);
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to save the recording. Please retry.");
    } finally {
      setIsSaving(false);
    }
  };

  const ModeIcon = mode === "VIDEO" ? Camera : Mic;

  return (
    <Card
      id={`question-${question.id}`}
      className="scroll-mt-24 rounded-lg border border-gray-200 bg-white shadow-none"
    >
      <CardHeader className="gap-4 border-b border-gray-100 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-950 font-heading text-sm font-semibold text-white">
            {String(questionNumber).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <CardTitle className="text-sm font-semibold text-gray-500">
              Question {questionNumber} of {totalQuestions}
            </CardTitle>
            <p className="mt-2 text-base font-medium leading-7 text-gray-950 sm:text-lg">
              {question.text}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
          <ModeIcon aria-hidden="true" className="size-3.5" />
          {mode === "VIDEO" ? "Video response" : "Audio response"}
        </span>
      </CardHeader>

      <CardContent className="space-y-5 pt-4">
        {question.hasRecording && question.mediaType && !recording ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase text-gray-500">Saved response</p>
            <MainTestMediaPlayer
              sessionId={sessionId}
              sessionQuestionId={question.sessionQuestionId}
              mediaType={question.mediaType}
            />
            <p className="text-xs text-gray-500">
              {question.mediaDuration !== null
                ? `Duration: ${formatTime(question.mediaDuration * 1000)}`
                : "Recording available"}
              {question.transcriptionStatus && ` · Transcription ${question.transcriptionStatus.toLowerCase()}`}
            </p>
            {question.transcription && (
              <p className="rounded-md bg-gray-50 px-3 py-2 text-sm leading-6 text-gray-700">
                <span className="font-semibold text-gray-900">Transcript: </span>{question.transcription}
              </p>
            )}
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-gray-300 bg-gray-50 px-3 py-3 text-sm text-gray-600">
            No recording exists for this question yet.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(15rem,0.7fr)]">
          <div className="relative aspect-video max-h-104 overflow-hidden rounded-md bg-gray-950">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview"
              className={`h-full w-full object-cover ${cameraStatus === "ready" ? "" : "invisible"}`}
            />
            {cameraStatus !== "ready" && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-300">
                {cameraStatus === "not-required"
                  ? "Camera not required for audio response"
                  : cameraStatus === "checking"
                    ? "Connecting to camera..."
                    : "Camera unavailable"}
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center gap-5 rounded-md border border-gray-200 bg-gray-50 p-4">
            <p className={`flex items-center gap-2 text-sm font-medium ${cameraStatus === "ready" ? "text-emerald-700" : "text-gray-600"}`} role="status">
              <Camera aria-hidden="true" className="size-4" />
              Camera {cameraStatus === "ready"
                ? "ready"
                : cameraStatus === "checking"
                  ? "checking"
                  : cameraStatus === "not-required"
                    ? "not required"
                    : "unavailable"}
            </p>
            <div>
              <p className={`flex items-center gap-2 text-sm font-medium ${microphoneStatus === "ready" ? "text-emerald-700" : "text-gray-600"}`} role="status">
                <Mic aria-hidden="true" className="size-4" />
                Microphone {microphoneStatus === "ready" ? "ready" : microphoneStatus === "checking" ? "checking" : "unavailable"}
              </p>
              <div className="mt-3 flex h-8 gap-1" role="meter" aria-label="Microphone input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={audioLevel}>
                {Array.from({ length: 16 }, (_, index) => (
                  <span key={index} className={`min-w-0 flex-1 rounded-sm ${microphoneStatus === "ready" && index < Math.round(audioLevel / 6.25) ? index > 13 ? "bg-red-600" : index > 10 ? "bg-amber-500" : "bg-teal-600" : "bg-gray-200"}`} />
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-600" aria-live="polite">
                {microphoneStatus !== "ready" ? "Microphone input is unavailable." : audioLevel > 4 ? "Sound detected" : "Speak to test your microphone"}
              </p>
            </div>
          </div>
        </div>

        <p className="rounded-md border-l-2 border-teal-700 bg-gray-50 px-3 py-2 text-sm leading-6 text-gray-700">
          {question.instructions || (question.language === "FR"
            ? "Parlez clairement et respectez la durée autorisée."
            : "Speak clearly and stay within the configured recording duration.")}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-gray-200 bg-gray-50 px-4 py-3">
          <div className="flex items-center gap-3">
            {isRecording ? (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-700" role="status" aria-live="assertive">
                <span className="size-2 animate-pulse rounded-full bg-red-600" />
                REC
              </span>
            ) : isValidated || (question.hasRecording && !replaceSavedRecording) ? (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700" role="status">
                <CheckCircle2 aria-hidden="true" className="size-4" />
                Recording validated
              </span>
            ) : recording ? (
              <span className="text-sm font-medium text-gray-700" role="status">Recording ready to review</span>
            ) : (
              <span className="text-sm font-medium text-gray-600" role="status">Not recording</span>
            )}
          </div>
          <p className="font-mono text-sm tabular-nums text-gray-900" role="timer" aria-live="off">
            <span>{formatTime(elapsedMs)} elapsed</span>
            <span className="text-gray-500"> · {formatTime(remainingMs)} remaining</span>
          </p>
        </div>

        {recording && (
          <div className="space-y-3" aria-label="Recording preview">
            {mode === "VIDEO" ? (
              <video controls playsInline src={recording.previewUrl} className="w-full max-h-104 rounded-md bg-gray-950" />
            ) : (
              <audio controls src={recording.previewUrl} className="w-full" />
            )}
            <p className="text-xs text-gray-500">
              Recorded {formatTime(recording.durationMs)} · {recording.mimeType}
            </p>
          </div>
        )}

        {recording && recording.durationMs < minDurationMs && (
          <p className="flex items-start gap-2 text-sm text-amber-800" role="alert">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Minimum recording time is {question.recordingConfig.minDurationSeconds} seconds. Retry to record a longer response.
          </p>
        )}

        {!validDurationConfig && (
          <p className="flex items-start gap-2 text-sm text-red-800" role="alert">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Recording duration settings are invalid for this question. Please contact the examination administrator.
          </p>
        )}

        {validDurationConfig && (
          <p className="text-xs text-gray-500">
            Minimum {minDurationSeconds} seconds · Maximum {maxDurationSeconds} seconds
          </p>
        )}

        {error && (
          <p className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
          {recording && (
            <Button
              type="button"
              variant="outline"
              onClick={retryRecording}
              className="h-10 gap-2"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Retry
            </Button>
          )}
          {!recording && !isRecording && question.hasRecording && !replaceSavedRecording && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setReplaceSavedRecording(true);
                setIsValidated(false);
              }}
              className="h-10 gap-2"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Record again
            </Button>
          )}
          {!recording && !isRecording && (!question.hasRecording || replaceSavedRecording) && (
            <Button
              type="button"
              onClick={() => void startRecording()}
              disabled={cameraStatus !== "ready" || microphoneStatus !== "ready"}
              className="h-10 gap-2 bg-red-700 px-4 text-white hover:bg-red-600"
            >
              <Play aria-hidden="true" className="size-4" />
              Start recording
            </Button>
          )}
          {isRecording && (
            <Button
              type="button"
              onClick={stopRecording}
              className="h-10 gap-2 bg-gray-950 px-4 text-white hover:bg-gray-800"
            >
              <Square aria-hidden="true" className="size-4 fill-current" />
              Stop recording
            </Button>
          )}
          {recording && (
            <Button
              type="button"
              onClick={validateRecording}
              disabled={!canValidate || isSaving}
              className="h-10 gap-2 bg-teal-700 px-4 text-white hover:bg-teal-600"
            >
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {isSaving ? "Saving recording..." : isValidated ? "Validated" : "Validate recording"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default MainTestMediaQuestion;