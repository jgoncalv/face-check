import { useCamera } from "@/hooks/use-camera.ts";
import {
  Card,
  CardContent,
  CardFooter,
  CardTitle,
} from "@/components/ui/card.tsx";
import { useFaceLandmarker } from "@/hooks/use-face-landmarker.ts";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button.tsx";

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isRunning: isCameraRunning, error, videoRef } = useCamera();
  const {
    error: faceLandmarkerError,
    isLoaded,
    detectForVideo,
  } = useFaceLandmarker();

  function processFrame() {
    const video = videoRef.current;

    if (!video) return;

    const result = detectForVideo(video);

    console.log(result);

    if (isCameraRunning) {
      window.requestAnimationFrame(processFrame);
    }
  }
  // Run the image processing pipeline when the camera and mediapipe ia is ready.
  useEffect(() => {
    if (!isCameraRunning || !isLoaded) return;

    processFrame();
  }, [isCameraRunning, isLoaded]);

  if (error) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center">
        <Card>
          <CardTitle>Error</CardTitle>
          <CardContent>
            <p>{error.message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-row items-center justify-center gap-8">
      <div className="relative w-full aspect-3/4 max-w-100 overflow-hidden rounded-3xl bg-black/90">
        {/* Camera feedback */}
        <video
          className="absolute inset-0 w-full h-full rotate-y-180 object-cover"
          ref={videoRef}
          autoPlay
          playsInline
        />
        <canvas ref={canvasRef} className="absolute inset-0" />

        {/* Loader camera */}
        {!isCameraRunning && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p>Loading camera ...</p>
          </div>
        )}
      </div>
      <div>
        <Card>
          <CardContent>
            <div className="flex flex-row gap-2 relative overflow-hidden">
              <div className="h-16 w-16 border-border border rounded">d</div>
            </div>
          </CardContent>
          <CardFooter>
            <Button>Download</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default App;
