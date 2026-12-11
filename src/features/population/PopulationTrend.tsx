import { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import axios from "axios";
import ChartCard from "../../components/ChartCard/ChartCard";

type WorldBankPopulationItem = {
  date: string;
  value: number | null;
};

type PopulationTrendProps = {
  compact?: boolean;
};

let cachedPopulationPromise: Promise<WorldBankPopulationItem[]> | null = null;

function loadPopulationData(): Promise<WorldBankPopulationItem[]> {
  if (!cachedPopulationPromise) {
    cachedPopulationPromise = axios
      .get(
        "https://api.worldbank.org/v2/country/USA/indicator/SP.POP.TOTL?format=json&per_page=20"
      )
      .then((response) =>
        (response.data[1] as WorldBankPopulationItem[])
          .filter((item) => item.value !== null)
          .sort((a, b) => Number(a.date) - Number(b.date))
      )
      .catch((error) => {
        cachedPopulationPromise = null;
        throw error;
      });
  }

  return cachedPopulationPromise;
}

export default function PopulationTrend({
  compact = false,
}: PopulationTrendProps) {
  const [data, setData] = useState<WorldBankPopulationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    loadPopulationData()
      .then((populationData) => {
        if (!cancelled) {
          setData(populationData);
        }
      })
      .catch((error) => {
        console.error("Error loading population data:", error);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (compact) {
    if (loading) {
      return (
        <div
          style={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            height: "100%",
            color: "var(--color-text-muted)",
            fontSize: "0.78rem",
          }}
        >
          Loading chart…
        </div>
      );
    }

    return (
      <Plot
        data={[
          {
            x: data.map((item) => item.date),
            y: data.map((item) => item.value),
            type: "scatter",
            mode: "lines+markers",
            name: "Population",
            line: { color: "#7c3aed", width: 2.5 },
            marker: { size: 4, color: "#7c3aed" },
          },
        ]}
        layout={{
          margin: { t: 12, r: 10, b: 26, l: 38 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          xaxis: { tickfont: { size: 9 }, showgrid: false },
          yaxis: { tickfont: { size: 9 } },
          autosize: true,
        }}
        config={{ displayModeBar: false, staticPlot: true, responsive: true }}
        style={{ width: "100%", height: "100%" }}
        useResizeHandler
      />
    );
  }

  return (
    <ChartCard
      eyebrow="Plotly"
      title="US Population Trend"
      description="Historical total US population from the World Bank public dataset."
    >
      {loading ? (
        <div
          style={{
            padding: "48px 0",
            textAlign: "center",
            color: "var(--color-text-muted)",
          }}
        >
          Loading population data...
        </div>
      ) : (
        <Plot
          data={[
            {
              x: data.map((item) => item.date),
              y: data.map((item) => item.value),
              type: "scatter",
              mode: "lines+markers",
              name: "Population",
            },
          ]}
          layout={{
            margin: { t: 24, r: 24, b: 48, l: 64 },
            xaxis: { title: { text: "Year" } },
            yaxis: { title: { text: "Population" } },
            autosize: true,
          }}
          style={{ width: "100%", height: "420px" }}
          useResizeHandler
        />
      )}
    </ChartCard>
  );
}
