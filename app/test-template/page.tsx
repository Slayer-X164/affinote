"use client";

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

export default function TestTemplate() {
  const [selected, setSelected] = useState(0);
  const [showPicker, setShowPicker] = useState(true);
  const toggleLabel = showPicker ? "Hide template picker" : "Show template picker";
  const Template = templates[selected].Component;

  return (
    <>
      <div className="fixed right-3 top-3 z-[99999] flex max-w-[90vw] items-center gap-2">
        <select
          id="template-picker"
          hidden={!showPicker}
          aria-label="Preview template"
          className="min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-md"
          value={selected}
          onChange={(event) => setSelected(Number(event.target.value))}
        >
          {templates.map(({ name }, index) => (
            <option key={name} value={index}>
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
          onClick={() => setShowPicker((visible) => !visible)}
          className={`grid h-8 w-8 shrink-0 place-items-center cursor-pointer rounded-full border border-gray-300 bg-white text-gray-900 shadow-md transition-opacity hover:bg-gray-100 ${showPicker ? "" : "opacity-50"}`}
        >
          {showPicker ?  <FiEye /> : <FiEyeOff />}
        </button>
      </div>
      <Template />
    </>
  );
}
