import { Button } from "@/components/ui/button.tsx";

type DownloadBtnProps = {
  isDisabled: boolean;
  imagesUrl: string[];
};

export const DownloadBtn = ({ isDisabled, imagesUrl }: DownloadBtnProps) => {
  const handleDownload = () => {
    imagesUrl.forEach((imageUrl, i) => {
      const link = document.createElement("a");
      link.href = imageUrl;
      link.download = `image-${i}.jpg`;
      link.click();
    });
  };

  return (
    <Button disabled={isDisabled} onClick={handleDownload}>
      Download
    </Button>
  );
};
