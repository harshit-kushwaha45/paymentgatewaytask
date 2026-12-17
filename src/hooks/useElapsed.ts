import { useEffect, useState } from 'react';

/** Milliseconds since the component mounted, updated every `stepMs`. */
export function useElapsed(stepMs = 250): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = performance.now();
    const id = setInterval(() => setElapsed(performance.now() - started), stepMs);
    return () => clearInterval(id);
  }, [stepMs]);

  return elapsed;
}