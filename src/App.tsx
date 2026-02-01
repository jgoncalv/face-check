import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { useFaceLandmarker } from "@/hooks/use-face-landmarker.ts";
import { useRef } from "react";
import { WebCam, type WebCamRef } from "@/components/webcam.tsx";
import { CamOverlay } from "@/components/cam-overlay.tsx";
import { Check, Circle } from "lucide-react";
import { useAnimationFrameLoop } from "@/hooks/use-animation-frame.ts";
import { usePositionCaptured } from "@/hooks/use-position-captured.ts";
import { DownloadBtn } from "@/components/download-btn.tsx";
import {
  extractRotationFromMatrix,
  getHeadPosition,
} from "@/utils/rotations.ts";
import { getFaceExpressions } from "@/utils/expressions.ts";

function App() {
  const webcamRef = useRef<WebCamRef | null>(null);
  const { isLoaded, detectForVideo } = useFaceLandmarker();
  const { positionCaptured, capture, positionsCheckedRef, step, progress } =
    usePositionCaptured();
  const lastVideoTimeRef = useRef<number>(-1);

  useAnimationFrameLoop(() => {
    const webcam = webcamRef.current;
    const video = webcam?.video;
    if (!video || !webcam || !isLoaded || !webcam.isRunning) return;

    if (lastVideoTimeRef.current !== video.currentTime) {
      lastVideoTimeRef.current = video.currentTime;
      const result = detectForVideo(video);

      const facialTranformationMatrixes =
        result?.facialTransformationMatrixes?.[0]?.data ?? [];
      const categories = result?.faceBlendshapes?.[0]?.categories ?? [];

      // Adding this one to try
      if (categories?.length) {
        const expressions = getFaceExpressions(categories);

        if (expressions.isSmiling) {
          if (!positionsCheckedRef.current.smile) {
            const imageUrl = webcam.captureFrame();
            if (imageUrl) {
              capture("smile", imageUrl);
            }
          }
        }
      }

      // This one is to check the head rotation around Y axis
      if (facialTranformationMatrixes?.length) {
        const rotation = extractRotationFromMatrix(facialTranformationMatrixes);
        const position = getHeadPosition(rotation);

        // The only way to get the positions checked is by using a ref
        // Because we are in a loop it doesn't have access to the updated state
        if (!positionsCheckedRef.current[position]) {
          const imageUrl = webcam.captureFrame();
          if (imageUrl) {
            capture(position, imageUrl);
          }
        }
      }
    }
  }, isLoaded);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-row w-full items-center justify-center gap-8 max-w-4xl">
        <div className="relative w-full aspect-3/4 max-w-100 overflow-hidden rounded-3xl bg-black/90">
          {/* Camera  */}
          <WebCam ref={webcamRef} />

          {/* Overlay */}
          <CamOverlay step={step} progress={progress} />
        </div>
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">Progression</CardTitle>
            <CardDescription>
              {step === "complete"
                ? "We captured all images !"
                : "Turn your head slowly left to right to capture images."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center gap-6">
              {Object.entries(positionCaptured).map(([position, imageUrl]) => (
                <div className={"flex flex-col items-center gap-2"}>
                  <div
                    className="relative size-14  border-border border rounded flex items-center justify-center overflow-hidden"
                    key={position}
                  >
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={position}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      {imageUrl ? (
                        <Check className="h-5 w-5 text-green-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-center">{position}</div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <DownloadBtn
              isDisabled={step !== "complete"}
              imagesUrl={Object.values(positionCaptured).map(
                (imageUrl) => imageUrl ?? "",
              )}
            />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default App;
