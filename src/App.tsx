import { Card, CardContent, CardFooter } from "@/components/ui/card.tsx";
import { useFaceLandmarker } from "@/hooks/use-face-landmarker.ts";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { WebCam, type WebCamRef } from "@/components/webcam.tsx";
import { Matrix4, Euler } from "three";
import { CamOverlay } from "@/components/cam-overlay.tsx";

type Rotation = {
  yaw: number;
};

function extractRotationFromMatrix(data: number[]): Rotation {
  const matrix = new Matrix4().fromArray(data);
  const euler = new Euler().setFromRotationMatrix(matrix);

  return { yaw: euler.y };
}

export type Position = "center" | "left" | "right";

function getHeadPosition(rotation: Rotation): Position {
  if (rotation.yaw < 0.3 && rotation.yaw > -0.3) {
    return "center";
  } else if (rotation.yaw > 0.3) {
    return "left";
  } else {
    return "right";
  }
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const webcamRef = useRef<WebCamRef | null>(null);
  const { isLoaded, detectForVideo } = useFaceLandmarker();
  const [liveCheckState, setLiveCheckState] = useState<{
    center: string | null;
    left: string | null;
    right: string | null;
  }>({
    center: null,
    left: null,
    right: null,
  });
  const animationFrameRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const positionsCheckedRef = useRef({
    left: false,
    center: false,
    right: false,
  });

  useEffect(() => {
    function processFrame() {
      const webcam = webcamRef.current;
      const video = webcam?.video;
      if (!video || !webcam || !isLoaded) return;

      // We need to wait the camera to have loaded the dimensions
      // Otherwise we can't detect for video
      // TODO: need to figure out a better way to do this
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        animationFrameRef.current = window.requestAnimationFrame(processFrame);
        return;
      }

      if (lastVideoTimeRef.current !== video.currentTime) {
        lastVideoTimeRef.current = video.currentTime;
        const result = detectForVideo(video);

        const facialTranformationMatrixes =
          result?.facialTransformationMatrixes?.[0]?.data ?? [];
        if (facialTranformationMatrixes?.length) {
          const rotation = extractRotationFromMatrix(
            facialTranformationMatrixes,
          );

          const position = getHeadPosition(rotation);

          // The only way to get the positions checked is by using a ref
          // Because we are in a loop it doesn't have access to the updated state
          if (!positionsCheckedRef.current[position]) {
            setLiveCheckState((p) => {
              return {
                ...p,
                [position]: webcam.captureFrame(),
              };
            });
            positionsCheckedRef.current[position] = true;
          }
        }
      }

      animationFrameRef.current = window.requestAnimationFrame(processFrame);
    }

    animationFrameRef.current = window.requestAnimationFrame(processFrame);

    return () => {
      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isLoaded, detectForVideo]);

  // Run the image processing pipeline when the camera and mediapipe ia is ready.
  // useEffect(() => {
  //   if (
  //     // !isCameraRunning ||
  //     !isLoaded ||
  //     !canvasRef.current ||
  //     !webcamRef.current?.video
  //   )
  //     return;
  //
  //   const ctx = canvasRef.current.getContext("2d");
  //   if (!ctx) return;
  //
  //   const drawingUtils = new DrawingUtils(ctx);
  //
  //   function processFrame() {
  //     const video = webcamRef.current?.video;
  //
  //     if (!video) return;
  //
  //     const result = detectForVideo(video);
  //
  //     if (result?.faceBlendshapes?.[0]?.categories) {
  //       const categories = result.faceBlendshapes[0].categories;
  //       const getScore = (name: string) => {
  //         return (
  //           categories.find((cat) => cat.categoryName === name)?.score ?? 0
  //         );
  //       };
  //
  //       const smileRight = getScore("mouthSmileRight");
  //       const smileLeft = getScore("mouthSmileLeft");
  //
  //       const smile = (smileLeft + smileRight) / 2;
  //
  //       // He is smiling
  //       if (smile > 0.5) {
  //         const url = webcamRef.current?.captureFrame();
  //
  //         if (url) {
  //           setLiveCheckState((p) => [
  //             ...p,
  //             {
  //               capturedImage: url,
  //             },
  //           ]);
  //         }
  //       }
  //     }
  //
  //     canvasRef.current!.width = video.videoWidth;
  //     canvasRef.current!.height = video.videoHeight;
  //     if (result?.faceLandmarks) {
  //       for (const landmarks of result.faceLandmarks) {
  //         drawingUtils.drawConnectors(
  //           landmarks,
  //           FaceLandmarker.FACE_LANDMARKS_CONTOURS,
  //           { color: "white", lineWidth: 1 },
  //         );
  //       }
  //     }
  //
  //     if (video.readyState === video.HAVE_ENOUGH_DATA) {
  //       animationFrameRef.current = window.requestAnimationFrame(processFrame);
  //     }
  //   }
  //
  //   processFrame();
  //
  //   return () => {
  //     if (animationFrameRef.current) {
  //       window.cancelAnimationFrame(animationFrameRef.current);
  //     }
  //   };
  // }, [isLoaded]);

  console.log(liveCheckState);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-row w-full items-center justify-center gap-8 max-w-4xl">
        <div className="relative w-full aspect-3/4 max-w-100 overflow-hidden rounded-3xl bg-black/90">
          {/* Camera feedback */}
          <WebCam ref={webcamRef} />
          {/*<video*/}
          {/*  className="absolute inset-0 w-full h-full rotate-y-180 object-cover"*/}
          {/*  ref={videoRef}*/}
          {/*  autoPlay*/}
          {/*  playsInline*/}
          {/*/>*/}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full rotate-y-180 object-cover"
          />

          <CamOverlay
            step={
              liveCheckState.center &&
              liveCheckState.left &&
              liveCheckState.right
                ? "complete"
                : "center"
            }
          />

          {/* Loader camera */}
          {/*{!isCameraRunning && (*/}
          {/*  <div className="absolute inset-0 flex items-center justify-center">*/}
          {/*    <p>Loading camera ...</p>*/}
          {/*  </div>*/}
          {/*)}*/}
        </div>
        <div>
          <Card>
            <CardContent>
              <div className="flex flex-row gap-2 relative overflow-hidden">
                {/*{liveCheckState.map(({ capturedImage }, index) => (*/}
                {/*  <div className="h-16 w-16 border-border border rounded">*/}
                {/*    <img*/}
                {/*      src={capturedImage}*/}
                {/*      alt={`Face ${index + 1}`}*/}
                {/*      className="absolute inset-0 object-cover"*/}
                {/*    />*/}
                {/*  </div>*/}
                {/*))}*/}
              </div>
            </CardContent>
            <CardFooter>
              <Button>Download</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default App;
