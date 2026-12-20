"use client";

import { useState } from "react";
import PhotoField from "./PhotoField";
import toast from "react-hot-toast";
import { useLocalPhotos } from "@/lib/uploadImages";
import FieldGroup, { inputClasses, labelClasses } from "./FieldGroup";
import EditorLayout from "./EditorLayout";
import { groupFields, labelFor, type Template } from "./fields";

export default function StandardEditor({ template }: { template: Template }) {
  const { prepare } = useLocalPhotos();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [uploads, setUploads] = useState<Record<string, boolean>>({});

  function update(name: string, value: string) {
    setDraft((last) => ({ ...last, [name]: value }));
  }

  async function upload(name: string, file: File) {
    setUploads((last) => ({ ...last, [name]: true }));
    try {
      update(name, await prepare(file));
    } catch {
      toast.error("Couldn’t prepare this photo. Try a smaller image.");
    } finally {
      setUploads((last) => ({ ...last, [name]: false }));
    }
  }

  return (
    <EditorLayout
      restoreDraft={(data) => setDraft(data as Record<string, string>)}
      template={template}
      draft={draft}
      uploading={Object.values(uploads).some(Boolean)}
    >
      {groupFields(template).map(({ title, fields }, index) => (
        <FieldGroup key={title} title={title} open={index === 0}>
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
