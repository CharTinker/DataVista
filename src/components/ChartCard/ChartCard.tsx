import type { ReactNode } from "react";
import styles from "./ChartCard.module.css";

type ChartCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export default function ChartCard({
  title,
  description,
  children,
}: ChartCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>

      <div className={styles.content}>{children}</div>
    </article>
  );
}