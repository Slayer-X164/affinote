import { labelClasses } from "./FieldGroup";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

type Props = {
  name?: string;
  label: string;
  src?: string;
  uploading: boolean;
  disabled?: boolean;
  onUpload: (file: File) => void;
};

export default function PhotoField({
  name,
  label,
  src,
  uploading,
  disabled,
  onUpload,
}: Props) {
  return (
    <label className={labelClasses}>
      {label}
      <span className="relative mt-2 flex cursor-pointer items-center justify-center gap-3 rounded-[10px] border border-dashed border-[#e998b3] bg-[#fff2f6] p-[15px] text-[#a12f57] transition-colors hover:bg-[#fce6ef] focus-within:outline-2 focus-within:outline-[#b8446b]">
        {src ? (
          <Image
            className="h-16 rounded-lg object-cover"
            src={src}
            alt=""
            width={64}
            height={64}
            unoptimized
          />
        ) : (
          <ImagePlus size={22} />
        )}
        {uploading ? "Uploading…" : src ? "Replace photo" : "Choose photo"}
        <input
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          name={name}
          type="file"
          accept="image/*"
          disabled={uploading || disabled}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
            e.target.value = "";
          }}
        />
      </span>
    </label>
  );
}
