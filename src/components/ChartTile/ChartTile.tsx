import type { ReactNode } from "react";
import styles from "./ChartTile.module.css";

type ChartTileProps = {
  eyebrow: string;
  title: string;
  onOpen: () => void;
  children: ReactNode;
};

export default function ChartTile({
  eyebrow,
  title,
  onOpen,
  children,
}: ChartTileProps) {
  return (
    <button
      type="button"
      className={styles.tile}
      onClick={onOpen}
      aria-label={`Open ${title} chart popup`}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h2 className={styles.title}>{title}</h2>
        </div>

        <span className={styles.expandBadge} aria-hidden="true">
          ⤢
        </span>
      </div>

      <div className={styles.preview} aria-hidden="true">
        {children}
      </div>

      <span className={styles.hint}>Click to open</span>
    </button>
  );
}
