import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export type WebCamRef = {
  captureFrame: () => string | null;
  video: HTMLVideoElement | null;
  isRunning: boolean;
};

export const WebCam = forwardRef<WebCamRef>((_props, ref) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video) return null;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg");
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      captureFrame,
      video: videoRef.current,
      isRunning,
    }),
    [captureFrame, isRunning],
  );

  useEffect(() => {
    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise(
            (resolve) => (videoRef.current!.onloadeddata = resolve),
          );
          setIsRunning(true);
        }
      } catch (error) {
        // setError(
        //   error instanceof Error
        //     ? error
        //     : new Error("Failed to get camera stream."),
        // );
      }
    }

    void init();

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      className="absolute inset-0 w-full h-full rotate-y-180 object-cover"
    />
  );
});
