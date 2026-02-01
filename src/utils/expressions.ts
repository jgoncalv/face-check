import type { Category } from "@mediapipe/tasks-vision";

type FaceExpressions = {
  isSmiling: boolean;
};

export function getFaceExpressions(categories: Category[]): FaceExpressions {
  const getCategory = (name: string) =>
    categories.find((c) => c.categoryName === name);

  const smileLeft = getCategory("mouthSmileLeft")?.score ?? 0;
  const smileRight = getCategory("mouthSmileRight")?.score ?? 0;

  const isSmiling = smileLeft + smileRight / 2 > 0.5;

  return {
    isSmiling,
  };
}
