import { useCallback, useEffect, useRef, useState } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export const useFaceLandmarker = () => {
  const faceLandmarker = useRef<FaceLandmarker | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm",
        );

        faceLandmarker.current = await FaceLandmarker.createFromOptions(
          filesetResolver,
          {
            baseOptions: {
              modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
              delegate: "GPU",
            },
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: true,
            runningMode: "VIDEO",
            numFaces: 1,
          },
        );
        setIsLoaded(true);
      } catch (error) {
        setError(
          error instanceof Error
            ? error
            : new Error("Failed to load mediapipe face landmarker."),
        );
      }
    }

    void init();

    return () => {
      faceLandmarker.current?.close();
    };
  }, []);

  const detectForVideo = useCallback(
    (video: HTMLVideoElement) => {
      if (!faceLandmarker.current) return;

      return faceLandmarker.current.detectForVideo(video, performance.now());
    },
    [faceLandmarker],
  );

  return { faceLandmarker, detectForVideo, isLoaded, error };
};
