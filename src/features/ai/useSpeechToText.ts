"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
};

type SpeechRecognitionErrorEventLike = {
  error: string;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type UseSpeechToTextOptions = {
  lang?: string;
};

export type UseSpeechToTextReturn = {
  supported: boolean;
  listening: boolean;
  transcript: string;
  interim: string;
  error: string | null;
  start: () => void;
  stop: () => void;
};

export function useSpeechToText(
  options?: UseSpeechToTextOptions,
): UseSpeechToTextReturn {
  const lang = options?.lang ?? "es-PE";
  const [supported] = useState<boolean>(() =>
    Boolean(getSpeechRecognitionCtor()),
  );
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignora si ya estaba detenido
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError("Tu navegador no soporta dictado por voz.");
      return;
    }

    setError(null);
    setInterim("");

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      setInterim("");
    };
    recognition.onerror = (evt) => {
      setListening(false);
      if (evt.error === "not-allowed") {
        setError("Permiso de micrófono denegado.");
      } else if (evt.error !== "aborted") {
        setError("No se pudo escuchar el audio. Intenta de nuevo.");
      }
    };
    recognition.onresult = (evt) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = evt.resultIndex; i < evt.results.length; i += 1) {
        const res = evt.results[i];
        const text = res?.[0]?.transcript ?? "";
        if (res?.isFinal) {
          finalChunk += text;
        } else {
          interimChunk += text;
        }
      }
      if (finalChunk.trim()) {
        setTranscript(finalChunk.trim());
      }
      setInterim(interimChunk.trim());
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError("No se pudo iniciar el micrófono.");
      setListening(false);
    }
  }, [lang]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignora
      }
    };
  }, []);

  return {
    supported,
    listening,
    transcript,
    interim,
    error,
    start,
    stop,
  };
}
