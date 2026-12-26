import type { Templates } from "@/data/template";

export type Template = (typeof Templates)[number];
type Field = Template["fields"][number] & {
  maxLength?: number;
  options?: string[];
};

// Each entry names the first field of a section in catalog order.
const sections: Record<string, Record<string, string>> = {
  "year-wrap": {
    receiverName: "Who it’s for",
    lovePhoto: "Love growth",
    portraitPhoto: "Top person",
    mostUsedPhrase: "Your catchphrase",
    memoryPhoto: "Favourite memory",
    newYearMessage: "New Year letter",
  },
  "five-reasons": {
    receiver_name: "Who it’s for",
    reason_1_title: "Reason 1",
    reason_2_title: "Reason 2",
    reason_3_title: "Reason 3",
    reason_4_title: "Reason 4",
    reason_5_title: "Reason 5",
    ending_message: "Closing note",
  },
  "apology-for-bf-gf": {
    from_name: "The conversation",
    sorry_message: "Your apology",
    final_message: "Last message",
  },
  "memory-timeline": {
    title_1: "First memory",
    title_2: "Second memory",
    end_message: "Closing note",
  },
  "flower-surprise": {
    start_message: "On the envelope",
    end_message: "The surprise",
  },
  "girlfriend-day": { name: "Who it’s for", letter_text: "Your letter" },
  "appreciation-for-friend": {
    photo_text_1: "First memory",
    photo_text_2: "Second memory",
    photo_text_3: "Third memory",
    end_message: "Closing note",
  },
  birthday: {
    name: "Birthday greeting",
    memory_image_1: "Your photos",
    wish_1: "Birthday wishes",
  },
  "apology-for-gf": { from_name: "Your apology", end_message: "Last message" },
  "gratitude-page": {
    receiverName: "The greeting",
    image_1: "First memory",
    image_2: "Second memory",
    longMessage: "Your letter",
    galleryImage_1: "Photo gallery",
    promise_1: "Your promises",
    endingLine: "Closing note",
  },
  "envolope-letter": {
    person_name: "The greeting",
    paragraph_1: "Your letter",
    signature: "Sign-off",
  },
};

export function groupFields(template: Template) {
  const groups: { title: string; fields: Field[] }[] = [];
  for (const field of template.fields) {
    const title = sections[template.id.split("--")[0]]?.[field.name];
    if (!groups.length || title)
      groups.push({ title: title || "Your message", fields: [] });
    groups[groups.length - 1].fields.push(field);
  }
  return groups;
}

const labels: Record<string, string> = {
  receiver_name: "Recipient’s name",
  receiverName: "Recipient’s name",
  from_name: "Your name",
  sender_name: "Your name",
  senderName: "Your name",
  name: "Recipient’s name",
  person_name: "Greeting",
  left_text_1: "Their message",
  right_text_1: "Your reply",
  right_text_2: "Your next message",
  sorry_message: "Apology",
  end_message: "Closing message",
  longMessage: "Letter",
  letter_text: "Letter",
};

export function fieldError(field: Field, value: string) {
  if ("options" in field && field.options && !field.options.includes(value))
    return "Choose a valid option.";
  if (field.maxLength && value.length > field.maxLength)
    return `Use at most ${field.maxLength} characters for ${labelFor(field.name)}.`;
  if (field.type === "digits" && value && !/^[1-9]\d{0,3}$/.test(value))
    return "Enter a love percentage from 1 to 9999.";
}

export function labelFor(name: string) {
  if (labels[name]) return labels[name];
  if (/^reason_\d_title$/.test(name)) return "Title";
  if (/^reason_\d_desc$/.test(name)) return "Description";
  if (name.startsWith("photo_text_")) return "Caption";
  const words = name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
