import PopulationTrend from "../features/population/PopulationTrend";
import WalmartGrowthMap from "../features/walmart/WalmartGrowthMap";
import styles from "./App.module.css";

export default function App() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>Public-data visualizations</span>

        <h1>DataVista</h1>

        <p>
          An interactive React dashboard built with public datasets, Plotly,
          D3, and TopoJSON.
        </p>
      </header>

      <section className={styles.dashboard} aria-label="Data visualizations">
        <PopulationTrend />
        <WalmartGrowthMap />
      </section>
    </main>
  );
}