import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export interface SpeechToTextButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onError"> {
  lang?: string;
  continuous?: boolean;
  idleLabel?: string;
  listeningLabel?: string;
  /** Receives the full current transcript (cumulative); replace, don't append. */
  onTranscript?: (text: string, isFinal: boolean) => void;
  onFinalTranscript?: (text: string) => void;
  onError?: (error: string) => void;
}

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function SpeechToTextButton({
  lang = "en-US",
  continuous = false,
  idleLabel = "Start voice input",
  listeningLabel = "Stop voice input",
  onTranscript,
  onFinalTranscript,
  onError,
  disabled = false,
  className = "",
  style,
  children,
  ...rest
}: SpeechToTextButtonProps) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const emittedFinalsRef = useRef<Set<number>>(new Set());
  const prevResultsLengthRef = useRef(0);
  const onTranscriptRef = useRef(onTranscript);
  const onFinalTranscriptRef = useRef(onFinalTranscript);
  const onErrorRef = useRef(onError);

  // Re-apply mutable settings to an active recognition instance when props change.
  useEffect(() => {
    if (recRef.current) {
      recRef.current.lang = lang;
      recRef.current.continuous = continuous;
    }
  }, [lang, continuous]);

  // Stop recognition if the button becomes disabled while listening.
  useEffect(() => {
    if (disabled && listening) {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      recRef.current = null;
      setListening(false);
    }
  }, [disabled, listening]);

  useEffect(() => {
    setSupported(Boolean(getSpeechCtor()));
  }, []);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onFinalTranscriptRef.current = onFinalTranscript;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    return () => {
      const rec = recRef.current;
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          rec.stop();
        } catch {
          // ignore cleanup errors
        }
        recRef.current = null;
      }
    };
  }, []);

  const toggle = () => {
    if (disabled || !supported) return;
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      recRef.current = null;
      setListening(false);
      return;
    }

    const Ctor = getSpeechCtor();
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = continuous;
    rec.interimResults = true;
    rec.onresult = (event) => {
      if (recRef.current !== rec) return;
      // Reset tracking if the engine replaced the results array, or a new session started.
      const isNewSession =
        prevResultsLengthRef.current > 0 &&
        event.resultIndex === 0 &&
        event.results.length === 1 &&
        !event.results[0]?.isFinal;
      if (event.results.length < prevResultsLengthRef.current || isNewSession) {
        emittedFinalsRef.current.clear();
      }
      prevResultsLengthRef.current = event.results.length;

      let full = "";
      let newlyFinal = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const chunk = res[0]?.transcript ?? "";
        full += chunk;
        if (res.isFinal && !emittedFinalsRef.current.has(i)) {
          newlyFinal += chunk;
          emittedFinalsRef.current.add(i);
        }
      }
      const allFinal =
        event.results.length > 0 &&
        Array.from(event.results).every((r) => r.isFinal);
      onTranscriptRef.current?.(full, allFinal);
      if (newlyFinal) onFinalTranscriptRef.current?.(newlyFinal);
    };
    rec.onerror = (ev) => {
      if (recRef.current !== rec) return;
      recRef.current = null;
      setListening(false);
      onErrorRef.current?.(ev.error);
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      recRef.current = null;
      setListening(false);
    };

    emittedFinalsRef.current = new Set();
    prevResultsLengthRef.current = 0;
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch (err) {
      setListening(false);
      recRef.current = null;
      onErrorRef.current?.(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || !supported}
      aria-pressed={listening}
      aria-label={listening ? listeningLabel : idleLabel}
      title={supported ? (listening ? listeningLabel : idleLabel) : "Speech recognition not supported"}
      {...rest}
      onClick={toggle}
      className={`ui-btn ui-speech-btn ${listening ? "ui-speech-btn--listening" : ""} ${className}`.trim()}
      style={style}
    >
      <Icon name={listening ? "mic_off" : "mic"} size={15} />
      {children ?? (listening ? "Listening…" : "Speak")}
    </button>
  );
}
