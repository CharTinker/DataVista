import { useState, type ReactNode } from "react";
import ChartModal from "../components/ChartModal/ChartModal";
import ChartTile from "../components/ChartTile/ChartTile";
import PlaylistWordsSunburst from "../features/playlistSunburst/PlaylistWordsSunburst";
import PopulationTrend from "../features/population/PopulationTrend";
import WalmartGrowthMap from "../features/walmart/WalmartGrowthMap";
import styles from "./App.module.css";

type ChartId = "population" | "walmart" | "sunburst";

type ChartEntry = {
  id: ChartId;
  eyebrow: string;
  title: string;
  renderPreview: () => ReactNode;
  renderFull: () => ReactNode;
};

const CHARTS: ChartEntry[] = [
  {
    id: "population",
    eyebrow: "Plotly",
    title: "US Population Trend",
    renderPreview: () => <PopulationTrend compact />,
    renderFull: () => <PopulationTrend />,
  },
  {
    id: "walmart",
    eyebrow: "D3 + TopoJSON",
    title: "Walmart’s Growth",
    renderPreview: () => <WalmartGrowthMap compact />,
    renderFull: () => <WalmartGrowthMap />,
  },
  {
    id: "sunburst",
    eyebrow: "D3",
    title: "Top Words in Playlist Items",
    renderPreview: () => <PlaylistWordsSunburst compact />,
    renderFull: () => <PlaylistWordsSunburst />,
  },
];

export default function App() {
  const [activeChartId, setActiveChartId] = useState<ChartId | null>(null);
  const activeChart =
    CHARTS.find((chart) => chart.id === activeChartId) ?? null;

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>Public-data visualizations</span>

        <h1>DataVista</h1>

        <p>
          An interactive React dashboard built with public datasets, Plotly,
          D3, and TopoJSON. Click any tile to open the interactive chart.
        </p>
      </header>

      <section
        className={styles.dashboard}
        aria-label="Data visualizations tile grid"
      >
        {CHARTS.map((chart) => (
          <ChartTile
            key={chart.id}
            eyebrow={chart.eyebrow}
            title={chart.title}
            onOpen={() => setActiveChartId(chart.id)}
          >
            {chart.renderPreview()}
          </ChartTile>
        ))}
      </section>

      {activeChart && (
        <ChartModal
          title={activeChart.title}
          onClose={() => setActiveChartId(null)}
        >
          {activeChart.renderFull()}
        </ChartModal>
      )}
    </main>
  );
}
