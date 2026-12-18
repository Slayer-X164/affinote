"use client";

import dynamic from "next/dynamic";
import styles from "./game.module.css";

export default dynamic(() => import("./ChristmasGame"), {
  ssr: false,
  loading: () => (
    <div className={styles.surround}>
      <div className={styles.game}>
        <div className={styles.loading} role="status">
          <i /> Lighting the lanterns…
        </div>
      </div>
    </div>
  ),
});
