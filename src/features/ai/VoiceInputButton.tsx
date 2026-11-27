"use client";

import { useEffect, useRef } from "react";
import { Mic, Square } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSpeechToText } from "./useSpeechToText";

export type VoiceInputButtonProps = {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  className?: string;
};

export function VoiceInputButton({
  onTranscript,
  disabled = false,
  className,
}: VoiceInputButtonProps) {
  const { supported, listening, transcript, interim, error, start, stop } =
    useSpeechToText({ lang: "es-PE" });
  const lastDeliveredRef = useRef<string>("");

  useEffect(() => {
    if (transcript && transcript !== lastDeliveredRef.current) {
      lastDeliveredRef.current = transcript;
      onTranscript(transcript);
    }
  }, [onTranscript, transcript]);

  if (!supported) {
    return null;
  }

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-[11px] text-muted-foreground"
          title="Quechua y aimara estarán disponibles próximamente"
        >
          ES-PE · <span className="italic">Quechua / Aimara: próximamente</span>
        </span>

        <Button
          type="button"
          size="sm"
          variant={listening ? "destructive" : "secondary"}
          disabled={disabled}
          aria-label={
            listening ? "Detener dictado por voz" : "Dictar por voz"
          }
          onClick={() => (listening ? stop() : start())}
          className="min-h-11 gap-2 px-3.5 text-xs font-semibold"
        >
          {listening ? (
            <>
              <motion.span
                animate={{ scale: [1, 1.35, 1] }}
                transition={{ repeat: Infinity, duration: 0.9 }}
                className="inline-flex"
              >
                <Square className="size-3.5 fill-current" aria-hidden="true" />
              </motion.span>
              <span>Escuchando...</span>
            </>
          ) : (
            <>
              <Mic className="size-4 text-primary" aria-hidden="true" />
              <span>Hablar</span>
            </>
          )}
        </Button>
      </div>

      {interim ? (
        <p className="max-w-xs truncate rounded bg-muted px-2 py-0.5 text-[11px] italic text-foreground">
          “{interim}”
        </p>
      ) : null}

      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}
