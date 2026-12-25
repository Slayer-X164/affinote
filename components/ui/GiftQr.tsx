"use client";

import { Download, MessageCircle } from "lucide-react";
import { ReactQRCode, type ReactQRCodeRef } from "@lglab/react-qr-code";
import { useEffect, useRef, useState } from "react";

const size = 246;

const pink = "#cf2064";
const corner = "#851744";

const action =
  "inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-sm font-semibold disabled:cursor-wait disabled:opacity-60";

export default function GiftQr({ url }: { url: string }) {
  const qr = useRef<ReactQRCodeRef>(null);
  const [file, setFile] = useState<File>();
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    // Prepare the PNG before the user taps Share to preserve native activation.
    async function prepare() {
      if (!qr.current) return;
      try {
        const png = await qr.current.toDataURL({ size });
        const image = new Image();
        image.src = png;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Couldn’t create image canvas");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, size, size);
        context.drawImage(image, 0, 0, size, size);
        const jpeg = canvas.toDataURL("image/jpeg", 0.92);
        const bytes = Uint8Array.from(atob(jpeg.split(",")[1]), (c) => c.charCodeAt(0));
        const id = new URL(url).pathname.split("/").pop();
        if (active) setFile(new File([bytes], `Affinote-${id}.jpg`, { type: "image/jpeg" }));
      } catch {
        if (active) setMessage("Couldn’t prepare the QR image. You can still copy the link.");
      }
    }
    void prepare();
    return () => {
      active = false;
    };
  }, [url]);

  function download() {
    if (!file) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  const canShareImage = file && typeof navigator.share === "function" &&
    navigator.canShare?.({ files: [file] });

  async function shareOnWhatsApp() {
    if (!file) return;
    setMessage("");
    if (!canShareImage) {
      download();
      window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setMessage("Couldn’t share directly. Download the QR image and send it instead.");
    }
  }

  return (
    <section aria-label="Gift QR code" className="mt-2 pt-4 text-center">
      <p className="mb-3 text-sm font-semibold text-[#350611]">Scan to open your gift</p>
      <div className="mx-auto w-full max-w-[246px] overflow-hidden rounded-2xl  ">
        <ReactQRCode
          ref={qr}
          value={url}
          size={size}
          marginSize={2}
          level="M"
          background="#ffffff"
          dataModulesSettings={{ style: "pinched-square", color: pink, size: 0.80 }}
          finderPatternOuterSettings={{ style: "pinched-square", color: corner }}
          finderPatternInnerSettings={{ style: "pinched-square", color: pink }}
          imageSettings={{
            src: "/updated-logos/affinote-logo-transparent.svg",
            width: 37.5,
            height: 37.5,
            excavate: true,
          }}
          svgProps={{
            
            strokeWidth: 0.23,
            strokeLinejoin: "round",
            className: "block h-auto w-full",
            "aria-label": "QR code for the gift link",
          }}
        />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          disabled={!file}
          onClick={download}
          className={`${action} border-[#edbbcc] bg-white text-[#921a47] hover:bg-[#fff5f8]`}
        >
          <Download aria-hidden size={17} /> Download QR
        </button>
        <button
          type="button"
          disabled={!file}
          onClick={shareOnWhatsApp}
          className={`${action} border-[#128c55] bg-[#107849] text-white hover:bg-[#09633b]`}
        >
          <MessageCircle aria-hidden size={17} /> Share on WhatsApp
        </button>
      </div>
      {file && !message && (
        <p className="mt-2 text-xs text-[#684f5b]">
          {canShareImage
            ? "Choose WhatsApp in the share menu to send the QR image."
            : "The QR will download and WhatsApp will open with your gift link. Attach the image to send it too."}
        </p>
      )}
      {message && <p role="status" className="mt-2 text-sm text-[#684f5b]">{message}</p>}
    </section>
  );
}
