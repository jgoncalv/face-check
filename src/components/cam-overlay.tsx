type CamOverlayProps = {
  step: "center" | "left" | "right" | "complete";
};

export const CamOverlay = ({ step }: CamOverlayProps) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      {step === "complete" && <div>SUCCESS</div>}
    </div>
  );
};
