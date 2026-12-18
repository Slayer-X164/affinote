"use client";

import dynamic from "next/dynamic";
import { surround, game, loading } from "./gameClasses";

export default dynamic(() => import("./ChristmasGame"), {
  ssr: false,
  loading: () => (
    <div className={surround}>
      <div className={game}>
        <div className={loading} role="status">
          <i /> Lighting the lanterns…
        </div>
      </div>
    </div>
  ),
});
