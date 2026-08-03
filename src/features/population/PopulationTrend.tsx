import { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import axios from "axios";

type WorldBankPopulationItem = {
  date: string;
  value: number | null;
};

export default function PopulationTrend() {
  const [data, setData] = useState<WorldBankPopulationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPopulationData = async () => {
      try {
        const response = await axios.get(
          "https://api.worldbank.org/v2/country/USA/indicator/SP.POP.TOTL?format=json&per_page=20"
        );

        const populationData = response.data[1]
          .filter((item: WorldBankPopulationItem) => item.value !== null)
          .sort(
            (a: WorldBankPopulationItem, b: WorldBankPopulationItem) =>
              Number(a.date) - Number(b.date)
          );

        setData(populationData);
      } catch (error) {
        console.error("Error loading population data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopulationData();
  }, []);

  if (loading) {
    return <div className="card">Loading population data...</div>;
  }

  return (
    <div className="card">
      <h2>US Population Trend</h2>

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
          title: { text: "US Population Trend - World Bank Public Data" },
          xaxis: { title: { text: "Year" } },
          yaxis: { title: { text: "Population" } },
          autosize: true,
        }}
        style={{ width: "100%", height: "420px" }}
        useResizeHandler
      />
    </div>
  );
}