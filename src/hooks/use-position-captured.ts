import { useCallback, useMemo, useRef, useState } from "react";

export type Position = "center" | "left" | "right" | "smile";
export type Step = "center" | "left" | "right" | "smile" | "complete";
export type PositionCaptured = Record<Position, string | null>;
export type PositionChecked = Record<Position, boolean>;

export const usePositionCaptured = () => {
  const [positionCaptured, setPositionCaptured] = useState<PositionCaptured>({
    center: null,
    left: null,
    right: null,
    smile: null,
  });
  const positionsCheckedRef = useRef<PositionChecked>({
    center: false,
    left: false,
    right: false,
    smile: false,
  });

  const capture = useCallback((position: Position, imageUrl: string): void => {
    if (positionsCheckedRef.current[position]) return;

    setPositionCaptured((p) => ({ ...p, [position]: imageUrl }));
    positionsCheckedRef.current[position] = true;
  }, []);

  const progress = useMemo((): number => {
    const pos = Object.values(positionCaptured);
    const numOfCheckedPos = pos.filter(Boolean).length;

    return (numOfCheckedPos / pos.length) * 100;
  }, [positionCaptured]);

  const step = useMemo((): Step => {
    if (!positionCaptured.center) return "center";
    if (!positionCaptured.left) return "left";
    if (!positionCaptured.right) return "right";
    if (!positionCaptured.smile) return "smile";
    return "complete";
  }, [positionCaptured]);

  return {
    positionCaptured,
    positionsCheckedRef,
    capture,
    progress,
    step,
  };
};
