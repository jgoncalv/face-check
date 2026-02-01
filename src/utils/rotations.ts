import { Euler, Matrix4 } from "three";

type Rotation = {
  yaw: number;
};

export function extractRotationFromMatrix(data: number[]): Rotation {
  const matrix = new Matrix4().fromArray(data);
  const euler = new Euler().setFromRotationMatrix(matrix);

  return { yaw: euler.y };
}

type Position = "center" | "left" | "right";

export function getHeadPosition(rotation: Rotation): Position {
  if (rotation.yaw < 0.3 && rotation.yaw > -0.3) {
    return "center";
  } else if (rotation.yaw > 0.3) {
    return "left";
  } else {
    return "right";
  }
}
