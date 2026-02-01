import { useEffect, useRef } from "react";

export const useAnimationFrameLoop = (cb: () => void, isEnabled: boolean) => {
  const cbRef = useRef(cb);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    cbRef.current = cb;
  }, [cb]);

  useEffect(() => {
    if (!isEnabled) return;

    function loop() {
      cbRef.current();
      animationFrameRef.current = window.requestAnimationFrame(loop);
    }

    animationFrameRef.current = window.requestAnimationFrame(loop);
    return () => {
      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isEnabled]);
};
