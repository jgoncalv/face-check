import { useCamera } from "@/hooks/use-camera.ts";
import { Card, CardContent, CardTitle } from "@/components/ui/card.tsx";
import { useFaceLandmarker } from "@/hooks/use-face-landmarker.ts";

function App() {
  const { isRunning, error, videoRef } = useCamera();
  const { faceLandmarker, error, isLoaded } = useFaceLandmarker();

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
    <div className="flex min-h-svh flex-col items-center justify-center">
      <div className="relative aspect-3/4">
        {/* Camera feedback */}
        <video
          id="webcam"
          ref={videoRef}
          style={{
            clear: "both",
            display: "block",
            transform: "rotateY(180deg)",
            "-webkit-transform": "rotateY(180deg)",
            "-moz-transform": "rotateY(180deg)",
          }}
          autoPlay
          playsInline
        />

        {/* Loader camera */}
        {!isRunning && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p>Loading camera ...</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
