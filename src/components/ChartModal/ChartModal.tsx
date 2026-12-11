import { useEffect, type ReactNode } from "react";
import styles from "./ChartModal.module.css";

type ChartModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export default function ChartModal({
  title,
  onClose,
  children,
}: ChartModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className={styles.topBar}>
          <span className={styles.topBarHint}>Press Esc or click outside to close</span>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close chart popup"
          >
            ✕ Close
          </button>
        </div>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
