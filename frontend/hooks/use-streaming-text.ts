"use client";

import { useState, useRef, useCallback } from "react";

interface UseStreamingTextOptions {
  charsPerTick?: number;
  intervalMs?: number;
  onComplete?: () => void;
}

export function useStreamingText({
  charsPerTick = 3,
  intervalMs = 18,
  onComplete,
}: UseStreamingTextOptions = {}) {
  const [displayed, setDisplayed] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Split by Unicode code points (Array.from) so emoji and accented chars
  // are treated as single units and never sliced mid-surrogate-pair.
  const charsRef = useRef<string[]>([]);
  const posRef = useRef(0);

  const stream = useCallback(
    (text: string) => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      charsRef.current = Array.from(text);
      posRef.current = 0;
      setDisplayed("");
      setIsStreaming(true);

      intervalRef.current = setInterval(() => {
        posRef.current = Math.min(
          posRef.current + charsPerTick,
          charsRef.current.length,
        );
        setDisplayed(charsRef.current.slice(0, posRef.current).join(""));
        if (posRef.current >= charsRef.current.length) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setIsStreaming(false);
          onComplete?.();
        }
      }, intervalMs);
    },
    [charsPerTick, intervalMs, onComplete],
  );

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    charsRef.current = [];
    posRef.current = 0;
    setDisplayed("");
    setIsStreaming(false);
  }, []);

  return { displayed, isStreaming, stream, reset };
}
