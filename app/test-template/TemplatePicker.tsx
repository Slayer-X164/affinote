"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

const visibilityKey = "affinote:test-template:show-picker";
const selectionKey = "affinote:test-template:selected";

const templates = [
  { name: "Year Wrap", Component: dynamic(() => import("@/components/templates/year-wrap/YearWrap"), { ssr: false }) },
  { name: "A Christmas Together", Component: dynamic(() => import("@/components/templates/christmas-together/ChristmasGame"), { ssr: false }) },
  { name: "Happy Couples Day", Component: dynamic(() => import("@/components/templates/CouplesDay"), { ssr: false }) },
  { name: "Happy Girlfriend Day", Component: dynamic(() => import("@/components/templates/HappyGirlfriendDay"), { ssr: false }) },
  { name: "Five Reasons", Component: dynamic(() => import("@/components/templates/FiveReasons"), { ssr: false }) },
  { name: "Web Proposal", Component: dynamic(() => import("@/components/templates/WebProposal"), { ssr: false }) },
  { name: "Apology for Boyfriend", Component: dynamic(() => import("@/components/templates/ApologyForBf"), { ssr: false }) },
  { name: "Apology for Girlfriend", Component: dynamic(() => import("@/components/templates/ApologyForGf"), { ssr: false }) },
  { name: "Friend Appreciation", Component: dynamic(() => import("@/components/templates/AppreciationFriend"), { ssr: false }) },
  { name: "Birthday", Component: dynamic(() => import("@/components/templates/Birthday"), { ssr: false }) },
  { name: "Cute Surprise", Component: dynamic(() => import("@/components/templates/CuteSurprise"), { ssr: false }) },
  { name: "Envelope Letter", Component: dynamic(() => import("@/components/templates/EnvolopeTemplate"), { ssr: false }) },
  { name: "Gratitude", Component: dynamic(() => import("@/components/templates/Gratitude"), { ssr: false }) },
  { name: "Memory Timeline", Component: dynamic(() => import("@/components/templates/MemoryTimeline"), { ssr: false }) },
  { name: "Modern Love Website", Component: dynamic(() => import("@/components/templates/FreeTemp"), { ssr: false }) },
  { name: "Valentine 1", Component: dynamic(() => import("@/components/templates/Valentine_1"), { ssr: false }) },
];

function readSetting(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Keep previews usable when browser storage is blocked.
  }
}

function TemplatePicker() {
  const [selected, setSelected] = useState(() => readSetting(selectionKey));
  const [showPicker, setShowPicker] = useState(() => readSetting(visibilityKey) !== "false");
  const toggleLabel = showPicker ? "Hide template picker" : "Show template picker";

  function selectTemplate(name: string) {
    setSelected(name);
    saveSetting(selectionKey, name);
  }

  function togglePicker() {
    setShowPicker(!showPicker);
    saveSetting(visibilityKey, String(!showPicker));
  }

  const { name: currentName, Component: Template } =
    templates.find(({ name }) => name === selected) ?? templates[0];

  return (
    <>
      <div className="fixed right-3 top-3 z-[99999] flex max-w-[90vw] items-center gap-2">
        <select
          id="template-picker"
          hidden={!showPicker}
          aria-label="Preview template"
          className="min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-md"
          value={currentName}
          onChange={(event) => selectTemplate(event.target.value)}
        >
          {templates.map(({ name }) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-controls="template-picker"
          aria-expanded={showPicker}
          onClick={togglePicker}
          className={`grid h-8 w-8 shrink-0 place-items-center cursor-pointer rounded-full border border-gray-300 bg-white text-gray-900 shadow-md transition-opacity hover:bg-gray-100 ${showPicker ? "" : "opacity-50"}`}
        >
          {showPicker ?  <FiEye /> : <FiEyeOff />}
        </button>
      </div>
      <Template />
    </>
  );
}

export default dynamic(() => Promise.resolve(TemplatePicker), { ssr: false });
