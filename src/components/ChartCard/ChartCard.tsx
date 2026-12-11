import type { ReactNode } from "react";
import styles from "./ChartCard.module.css";

type ChartCardProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export default function ChartCard({
  eyebrow,
  title,
  description,
  children,
}: ChartCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>

      <div className={styles.content}>{children}</div>
    </article>
  );
}