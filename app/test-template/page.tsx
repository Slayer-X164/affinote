"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import ApologyForBf from "@/components/templates/ApologyForBf";
import ApologyForGf from "@/components/templates/ApologyForGf";
import AppreciationFriend from "@/components/templates/AppreciationFriend";
import Birthday from "@/components/templates/Birthday";
import CuteSurprise from "@/components/templates/CuteSurprise";
import EnvelopeLetter from "@/components/templates/EnvolopeTemplate";
import FiveReasons from "@/components/templates/FiveReasons";
import HappyCouplesDay from "@/components/templates/CouplesDay";
import HappyGirlfriendDay from "@/components/templates/HappyGirlfriendDay";
import Gratitude from "@/components/templates/Gratitude";
import MemoryTimeline from "@/components/templates/MemoryTimeline";
import ModernLoveWebsite from "@/components/templates/FreeTemp";
import Valentine_1 from "@/components/templates/Valentine_1";
import WebProposal from "@/components/templates/WebProposal";

const visibilityKey = "affinote:test-template:show-picker";
const selectionKey = "affinote:test-template:selected";

const templates = [
  { name: "Happy Couples Day", Component: HappyCouplesDay },
  { name: "Happy Girlfriend Day", Component: HappyGirlfriendDay },
  { name: "Five Reasons", Component: FiveReasons },
  { name: "Web Proposal", Component: WebProposal },
  { name: "Apology for Boyfriend", Component: ApologyForBf },
  { name: "Apology for Girlfriend", Component: ApologyForGf },
  { name: "Friend Appreciation", Component: AppreciationFriend },
  { name: "Birthday", Component: Birthday },
  { name: "Cute Surprise", Component: CuteSurprise },
  { name: "Envelope Letter", Component: EnvelopeLetter },
  { name: "Gratitude", Component: Gratitude },
  { name: "Memory Timeline", Component: MemoryTimeline },
  { name: "Modern Love Website", Component: ModernLoveWebsite },
  { name: "Valentine 1", Component: Valentine_1 },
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

function TestTemplate() {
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

export default dynamic(() => Promise.resolve(TestTemplate), { ssr: false });
