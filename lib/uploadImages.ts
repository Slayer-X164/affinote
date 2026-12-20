import imageCompression from "browser-image-compression";
import { useEffect, useRef } from "react";

// The editor and its same-origin preview can both display this URL. Only
// save/checkout uploads it. Release the document's URLs on unmount.
export function useLocalPhotos() {
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const active = urls.current;
    return () => {
      active.forEach((url) => URL.revokeObjectURL(url));
      active.clear();
    };
  }, []);
  function preview(blob: Blob) {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  }
  async function prepare(file: File) {
    const compressed = await imageCompression(file, {
      maxSizeMB: 0.2,
      maxWidthOrHeight: 1920,
      fileType: "image/webp",
      useWebWorker: true,
    });
    if (compressed.type !== "image/webp" || compressed.size > 512 * 1024)
      throw new Error("Unable to prepare WebP");
    return preview(compressed);
  }
  return { prepare, preview };
}
