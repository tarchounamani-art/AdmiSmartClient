import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  LoaderCircle,
  Mic,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/reusable/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DeviceStatus = "idle" | "checking" | "ready" | "denied" | "missing" | "error";
type InputDevice = Pick<MediaDeviceInfo, "deviceId" | "label">;

function statusDetails(status: DeviceStatus) {
  switch (status) {
    case "checking":
      return { label: "Checking", className: "text-gray-600" };
    case "ready":
      return { label: "Ready", className: "text-emerald-700" };
    case "denied":
      return { label: "Permission denied", className: "text-red-700" };
    case "missing":
      return { label: "No device found", className: "text-amber-700" };
    case "error":
      return { label: "Unavailable", className: "text-red-700" };
    default:
      return { label: "Not checked", className: "text-gray-500" };
  }
}

function getDeviceStatus(error: unknown): DeviceStatus {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return "denied";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
    return "missing";
  }
  return "error";
}

function deviceLabel(device: InputDevice, index: number, kind: "Camera" | "Microphone") {
  return device.label || `${kind} ${index + 1}`;
}

export default function MainTestDeviceCheck() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraDevices, setCameraDevices] = useState<InputDevice[]>([]);
  const [microphoneDevices, setMicrophoneDevices] = useState<InputDevice[]>([]);
  const [cameraId, setCameraId] = useState("");
  const [microphoneId, setMicrophoneId] = useState("");
  const [cameraStatus, setCameraStatus] = useState<DeviceStatus>("idle");
  const [microphoneStatus, setMicrophoneStatus] = useState<DeviceStatus>("idle");
  const [isRequested, setIsRequested] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [deviceRefreshKey, setDeviceRefreshKey] = useState(0);
  const [requestRetryKey, setRequestRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    const refreshDevices = async () => {
      if (!navigator.mediaDevices?.enumerateDevices) return;

      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (!active) return;

        const cameras = devices
          .filter((device) => device.kind === "videoinput")
          .map(({ deviceId, label }) => ({ deviceId, label }));
        const microphones = devices
          .filter((device) => device.kind === "audioinput")
          .map(({ deviceId, label }) => ({ deviceId, label }));

        setCameraDevices(cameras);
        setMicrophoneDevices(microphones);
        setCameraId((current) => current && cameras.some((device) => device.deviceId === current)
          ? current
          : cameras[0]?.deviceId ?? "");
        setMicrophoneId((current) => current && microphones.some((device) => device.deviceId === current)
          ? current
          : microphones[0]?.deviceId ?? "");
      } catch {
        if (active) {
          setCameraStatus((current) => current === "idle" ? "error" : current);
          setMicrophoneStatus((current) => current === "idle" ? "error" : current);
        }
      }
    };

    void refreshDevices();
    return () => {
      active = false;
    };
  }, [deviceRefreshKey]);

  useEffect(() => {
    if (!navigator.mediaDevices) return;

    const handleDeviceChange = () => setDeviceRefreshKey((current) => current + 1);
    navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => navigator.mediaDevices.removeEventListener("devicechange", handleDeviceChange);
  }, []);

  useEffect(() => {
    if (!isRequested) return;

    let active = true;
    let cameraStream: MediaStream | null = null;
    let microphoneStream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    let audioSource: MediaStreamAudioSourceNode | null = null;
    let analyser: AnalyserNode | null = null;
    let animationFrame = 0;

    const stopStream = (stream: MediaStream | null) => {
      stream?.getTracks().forEach((track) => track.stop());
    };

    const requestDevices = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("error");
        setMicrophoneStatus("error");
        return;
      }

      setCameraStatus("checking");
      setMicrophoneStatus("checking");
      setAudioLevel(0);

      const cameraConstraints: MediaTrackConstraints | boolean = cameraId
        ? { deviceId: { exact: cameraId } }
        : true;
      const microphoneConstraints: MediaTrackConstraints | boolean = microphoneId
        ? { deviceId: { exact: microphoneId } }
        : true;

      const cameraRequest = navigator.mediaDevices.getUserMedia({
        video: cameraConstraints,
        audio: false,
      }).then((stream) => {
        if (!active) {
          stopStream(stream);
          return;
        }
        cameraStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
        setCameraStatus("ready");
      }).catch((error: unknown) => {
        if (active) setCameraStatus(getDeviceStatus(error));
      });

      const microphoneRequest = navigator.mediaDevices.getUserMedia({
        video: false,
        audio: microphoneConstraints,
      }).then(async (stream) => {
        if (!active) {
          stopStream(stream);
          return;
        }
        microphoneStream = stream;
        setMicrophoneStatus("ready");

        try {
          audioContext = new AudioContext();
          audioSource = audioContext.createMediaStreamSource(stream);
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
              const rms = Math.sqrt(sumSquares / samples.length);
              setAudioLevel(Math.min(100, Math.round(rms * 350)));
              lastUpdate = timestamp;
            }

            animationFrame = window.requestAnimationFrame(measureLevel);
          };
          animationFrame = window.requestAnimationFrame(measureLevel);
        } catch {
          setAudioLevel(0);
        }
      }).catch((error: unknown) => {
        if (active) setMicrophoneStatus(getDeviceStatus(error));
      });

      await Promise.all([cameraRequest, microphoneRequest]);
      if (active) setDeviceRefreshKey((current) => current + 1);
    };

    void requestDevices();

    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      audioSource?.disconnect();
      analyser?.disconnect();
      if (audioContext && audioContext.state !== "closed") {
        void audioContext.close();
      }
      stopStream(cameraStream);
      stopStream(microphoneStream);
      if (videoRef.current?.srcObject === cameraStream) {
        videoRef.current.srcObject = null;
      }
    };
  }, [cameraId, isRequested, microphoneId, requestRetryKey]);

  const canContinue = cameraStatus === "ready" && microphoneStatus === "ready";
  const secureContextRequired = typeof window !== "undefined" && !window.isSecureContext;
  const cameraDetails = statusDetails(cameraStatus);
  const microphoneDetails = statusDetails(microphoneStatus);

  const refreshDeviceList = () => {
    setDeviceRefreshKey((current) => current + 1);
  };

  const retryDeviceAccess = () => {
    setIsRequested(true);
    setRequestRetryKey((current) => current + 1);
  };

  const handleContinue = () => {
    if (!canContinue) return;
    if (sessionId) {
      window.sessionStorage.setItem(`main-test-device-check:${sessionId}`, "complete");
      navigate(`/candidat/main-test-session/${sessionId}?step=media`, {
        replace: true,
        state: { cameraDeviceId: cameraId, microphoneDeviceId: microphoneId },
      });
      return;
    }
    navigate("/candidat/profile", { replace: true });
  };

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-red-700">Main assessment</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
            Audio and video device check
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
            Confirm your camera and microphone are working before the examination.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={refreshDeviceList}
          className="h-10 gap-2 self-start sm:self-auto"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh devices
        </Button>
      </header>

      {secureContextRequired && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>Camera and microphone access requires HTTPS or localhost. Open this page in a secure context.</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="camera-heading" className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-800">
                <Camera aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="camera-heading" className="font-heading text-base font-semibold text-gray-950">Camera</h2>
                <p className={`mt-0.5 text-sm font-medium ${cameraDetails.className}`} role="status" aria-live="polite">
                  {cameraStatus === "checking" && <LoaderCircle aria-hidden="true" className="mr-1 inline size-3.5 animate-spin" />}
                  {cameraStatus === "ready" && <CheckCircle2 aria-hidden="true" className="mr-1 inline size-3.5" />}
                  {cameraDetails.label}
                </p>
              </div>
            </div>
          </div>

          <div className="relative aspect-video overflow-hidden rounded-md bg-gray-950">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview"
              className={`h-full w-full object-cover ${cameraStatus === "ready" ? "" : "invisible"}`}
            />
            {cameraStatus !== "ready" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-gray-300">
                {cameraStatus === "checking"
                  ? <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
                  : <Camera aria-hidden="true" className="size-6" />}
                <span className="text-sm">
                  {cameraStatus === "denied"
                    ? "Allow camera access in your browser settings, then retry."
                    : cameraStatus === "missing"
                      ? "No camera is connected. Connect one and refresh devices."
                      : cameraStatus === "error"
                        ? "Camera preview is unavailable. Check your browser and device."
                        : "Camera preview will appear here."}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="camera-select" className="text-sm font-medium text-gray-900">Camera device</label>
            <Select
              value={cameraId || undefined}
              onValueChange={(value) => {
                if (typeof value === "string") setCameraId(value);
              }}
              disabled={cameraDevices.length === 0}
            >
              <SelectTrigger id="camera-select" className="h-10 w-full bg-white">
                <SelectValue placeholder={cameraDevices.length ? "Select a camera" : "No cameras found"} />
              </SelectTrigger>
              <SelectContent>
                {cameraDevices.map((device, index) => (
                  <SelectItem key={device.deviceId} value={device.deviceId}>
                    {deviceLabel(device, index, "Camera")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section aria-labelledby="microphone-heading" className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-800">
                <Mic aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="microphone-heading" className="font-heading text-base font-semibold text-gray-950">Microphone</h2>
                <p className={`mt-0.5 text-sm font-medium ${microphoneDetails.className}`} role="status" aria-live="polite">
                  {microphoneStatus === "checking" && <LoaderCircle aria-hidden="true" className="mr-1 inline size-3.5 animate-spin" />}
                  {microphoneStatus === "ready" && <CheckCircle2 aria-hidden="true" className="mr-1 inline size-3.5" />}
                  {microphoneDetails.label}
                </p>
              </div>
            </div>
          </div>

          <div className="flex aspect-video flex-col items-center justify-center rounded-md border border-gray-200 bg-gray-50 px-6">
            <div className="flex h-12 w-full max-w-sm items-center gap-1" role="meter" aria-label="Microphone input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={audioLevel}>
              {Array.from({ length: 20 }, (_, index) => (
                <span
                  key={index}
                  className={`h-full min-w-0 flex-1 rounded-sm transition-colors ${
                    microphoneStatus === "ready" && index < Math.round(audioLevel / 5)
                      ? index > 16 ? "bg-red-600" : index > 12 ? "bg-amber-500" : "bg-teal-600"
                      : "bg-gray-200"
                  }`}
                />
              ))}
            </div>
            <p className="mt-3 text-sm text-gray-600" aria-live="polite">
              {microphoneStatus === "ready"
                ? audioLevel > 4 ? "Sound detected" : "Speak to test your microphone"
                : microphoneStatus === "denied"
                  ? "Allow microphone access in your browser settings, then retry."
                  : microphoneStatus === "missing"
                    ? "No microphone is connected. Connect one and refresh devices."
                    : microphoneStatus === "error"
                      ? "Microphone input is unavailable. Check your browser and device."
                      : "Input level will appear here."}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="microphone-select" className="text-sm font-medium text-gray-900">Microphone device</label>
            <Select
              value={microphoneId || undefined}
              onValueChange={(value) => {
                if (typeof value === "string") setMicrophoneId(value);
              }}
              disabled={microphoneDevices.length === 0}
            >
              <SelectTrigger id="microphone-select" className="h-10 w-full bg-white">
                <SelectValue placeholder={microphoneDevices.length ? "Select a microphone" : "No microphones found"} />
              </SelectTrigger>
              <SelectContent>
                {microphoneDevices.map((device, index) => (
                  <SelectItem key={device.deviceId} value={device.deviceId}>
                    {deviceLabel(device, index, "Microphone")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600" aria-live="polite">
          {canContinue
            ? "Both devices are ready. You can continue."
            : "Camera and microphone access are both required to continue."}
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={retryDeviceAccess}
            disabled={cameraStatus === "checking" || microphoneStatus === "checking" || canContinue}
            className="h-11 w-full sm:w-auto"
          >
            {isRequested ? "Retry device access" : "Enable camera and microphone"}
          </Button>
          <Button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="h-11 w-full gap-2 bg-red-700 px-5 text-white hover:bg-red-600 sm:w-auto"
          >
            Continue
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </main>
  );
}