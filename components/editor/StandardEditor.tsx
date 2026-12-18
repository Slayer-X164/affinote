"use client";

import { useState } from "react";
import { Heart, Images, Mail, PenLine } from "lucide-react";
import PhotoField from "./PhotoField";
import toast from "react-hot-toast";
import { uploadImages } from "@/lib/uploadImages";
import FieldGroup, { inputClasses, labelClasses } from "./FieldGroup";
import EditorLayout from "./EditorLayout";
import { groupFields, labelFor, type Template } from "./fields";

function groupIcon(fields: Template["fields"], index: number) {
  if (fields.some(({ type }) => type === "image")) return Images;
  if (index === 0) return Heart;
  return fields.some(({ type }) => type === "textarea") ? Mail : PenLine;
}

export default function StandardEditor({ template }: { template: Template }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [uploads, setUploads] = useState<Record<string, boolean>>({});

  function update(name: string, value: string) {
    setDraft((last) => ({ ...last, [name]: value }));
  }

  async function upload(name: string, file: File) {
    setUploads((last) => ({ ...last, [name]: true }));
    try {
      update(name, await uploadImages(file, "temp", name, 0));
    } catch {
      toast.error("Couldn’t upload this photo. Please try again.");
    } finally {
      setUploads((last) => ({ ...last, [name]: false }));
    }
  }

  return (
    <EditorLayout
      template={template}
      draft={draft}
      uploading={Object.values(uploads).some(Boolean)}
    >
      {groupFields(template).map(({ title, fields }, index) => (
        <FieldGroup
          key={title}
          title={title}
          open={index === 0}
          icon={groupIcon(fields, index)}
        >
          {fields.map(({ name, type, placeholder }) => {
            const input = {
              className: inputClasses,
              name,
              value: draft[name] ?? "",
              placeholder: placeholder?.replace(/^example:\s*/i, ""),
              onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
              ) => update(name, e.target.value),
            };
            if (type === "image") {
              return (
                <PhotoField
                  key={name}
                  name={name}
                  label={labelFor(name)}
                  src={draft[name]}
                  uploading={!!uploads[name]}
                  onUpload={(file) => void upload(name, file)}
                />
              );
            }
            return (
              <label className={labelClasses} key={name}>
                {labelFor(name)}
                {type === "textarea" ? (
                  <textarea {...input} rows={5} />
                ) : (
                  <input {...input} />
                )}
              </label>
            );
          })}
        </FieldGroup>
      ))}
    </EditorLayout>
  );
}
