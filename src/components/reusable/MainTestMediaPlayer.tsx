import { useEffect, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { testSessionService } from "@/services/testSessionService";
import type { MainTestRecordingMode } from "@/entities/Session";

interface MainTestMediaPlayerProps {
  sessionId: number;
  sessionQuestionId: number;
  mediaType: MainTestRecordingMode;
}

export default function MainTestMediaPlayer({
  sessionId,
  sessionQuestionId,
  mediaType,
}: MainTestMediaPlayerProps) {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | null = null;
    let active = true;

    const loadMedia = async () => {
      setIsLoading(true);
      setError(null);
      setMediaUrl(null);

      try {
        const blob = await testSessionService.getMainTestQuestionMedia(
          sessionId,
          sessionQuestionId,
          controller.signal,
        );
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setMediaUrl(objectUrl);
      } catch (loadError: unknown) {
        if (active && !controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load the recording.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadMedia();
    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [sessionId, sessionQuestionId]);

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-600" role="status">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        Loading recording...
      </p>
    );
  }

  if (error || !mediaUrl) {
    return (
      <p className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-800" role="alert">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{error ?? "The recording could not be loaded."}</span>
      </p>
    );
  }

  return mediaType === "VIDEO" ? (
    <video controls playsInline src={mediaUrl} className="w-full max-h-104 rounded-md bg-gray-950" aria-label="Candidate video recording" />
  ) : (
    <audio controls src={mediaUrl} className="w-full" aria-label="Candidate audio recording" />
  );
}