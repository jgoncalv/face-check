import { Progress } from "@/components/ui/progress.tsx";
import { CircleCheck, MoveLeft, MoveRight } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import type { Step } from "@/hooks/use-position-captured.ts";

type CamOverlayProps = {
  step: Step;
  progress: number;
};

export const CamOverlay = ({ step, progress }: CamOverlayProps) => {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-between px-4 py-6",
        step === "complete" && "bg-foreground/80",
      )}
    >
      {(step === "right" || step === "left") && (
        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm animate-fade-in",
            step === "left" ? "left-4" : "right-4",
          )}
        >
          {step === "left" ? (
            <MoveLeft className="h-5 w-5 text-white animate-pulse" size="24" />
          ) : (
            <MoveRight className="h-5 w-5 text-white animate-pulse" size="24" />
          )}
        </div>
      )}
      {step !== "complete" && (
        <div className="text-left rounded-full text-white bg-white/10 px-4 py-2 backdrop-blur-sm">
          <p className="scroll-m-20 text-1xl font-semibold tracking-tight">
            {step !== "smile"
              ? `Move your head to the ${step}.`
              : "Make a big smile ! 😁"}
          </p>
        </div>
      )}
      {step === "complete" && (
        <div className="flex flex-1 w-full flex-col justify-between gap-4 animate-fade-in">
          <div className={"text-accent"}>
            <h3 className="scroll-m-20 text-2xl font-semibold tracking-tight">
              Success
            </h3>
            <p className="leading-7">All done !</p>
          </div>
          <div className={"flex items-center justify-center flex-1"}>
            <CircleCheck className="text-accent" size={200} />
          </div>
        </div>
      )}
      <Progress value={progress} className="bg-white/30 [&>div]:bg-white" />
    </div>
  );
};
