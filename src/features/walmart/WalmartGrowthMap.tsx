import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import styles from "./WalmartGrowthMap.module.css";

type WalmartColumn = "0" | "1" | "date";

type StorePoint = {
  x: number;
  y: number;
  date: Date;
};

const WIDTH = 960;
const HEIGHT = 600;

const WALMART_DATA_URL =
  "https://gist.githubusercontent.com/mbostock/4330486/raw/fe47cd0f43281cae3283a5b397f8f0118262bf55/walmart.tsv";

const US_MAP_URL =
  "https://cdn.jsdelivr.net/npm/us-atlas@1/us/10m.json";

type WalmartGrowthMapProps = {
  compact?: boolean;
};

let cachedWalmartAssetsPromise: Promise<
  [d3.DSVRowArray<WalmartColumn>, unknown]
> | null = null;

function loadWalmartAssets(): Promise<
  [d3.DSVRowArray<WalmartColumn>, unknown]
> {
  if (!cachedWalmartAssetsPromise) {
    cachedWalmartAssetsPromise = Promise.all([
      d3.tsv<WalmartColumn>(WALMART_DATA_URL),
      d3.json(US_MAP_URL),
    ]).catch((error) => {
      cachedWalmartAssetsPromise = null;
      throw error;
    });
  }

  return cachedWalmartAssetsPromise;
}

export default function WalmartGrowthMap({
  compact = false,
}: WalmartGrowthMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const dotsRef = useRef<
    d3.Selection<
      SVGCircleElement,
      StorePoint,
      SVGGElement,
      unknown
    > | null
  >(null);

  const [dates, setDates] = useState<Date[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * Load the Walmart locations and US map.
   * This effect runs only once.
   */
  useEffect(() => {
    let cancelled = false;

    async function createMap() {
      if (!svgRef.current) return;

      try {
        setLoading(true);
        setError("");

        const [rows, usData] = await loadWalmartAssets();

        if (cancelled || !svgRef.current) return;

        if (!usData) {
          throw new Error("The US map data could not be loaded.");
        }

        /*
         * TopoJSON contains a complex nested structure.
         * This assertion keeps the example simpler.
         */
        const us = usData as any;

        const parseDate = d3.utcParse("%m/%d/%Y");

        const projection = d3
          .geoAlbersUsa()
          .scale(1280)
          .translate([WIDTH / 2, HEIGHT / 2]);

        /*
         * Convert longitude and latitude into SVG coordinates.
         */
        const stores: StorePoint[] = rows
          .map((row) => {
            const longitude = Number(row["0"]);
            const latitude = Number(row["1"]);
            const date = parseDate(row.date);

            if (
              Number.isNaN(longitude) ||
              Number.isNaN(latitude) ||
              !date
            ) {
              return null;
            }

            const projectedCoordinates = projection([
              longitude,
              latitude,
            ]);

            if (!projectedCoordinates) {
              return null;
            }

            return {
              x: projectedCoordinates[0],
              y: projectedCoordinates[1],
              date,
            };
          })
          .filter((store): store is StorePoint => store !== null)
          .sort(
            (first, second) =>
              first.date.getTime() - second.date.getTime()
          );

        if (stores.length === 0) {
          throw new Error(
            "No valid Walmart store locations were found."
          );
        }

        /*
         * Exclude Alaska and Hawaii to create the lower-48 map.
         * State IDs 02 and 15 represent Alaska and Hawaii.
         */
        const lower48 = {
          type: "GeometryCollection",
          geometries: us.objects.states.geometries.filter(
            (state: { id: string | number }) => {
              const stateId = Number(state.id);

              return stateId !== 2 && stateId !== 15;
            }
          ),
        };

        const svg = d3.select(svgRef.current);

        /*
         * React StrictMode runs effects twice during development.
         * Removing existing children prevents duplicate maps.
         */
        svg.selectAll("*").remove();

        svg
          .attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`)
          .attr("preserveAspectRatio", "xMidYMid meet")
          .attr("role", "img")
          .attr(
            "aria-label",
            "Animated map showing Walmart store growth in the United States"
          );

        /*
         * Draw the states.
         */
        svg
          .append("path")
          .datum(
            topojson.merge(
              us,
              lower48.geometries
            )
          )
          .attr("class", styles.land)
          .attr("d", d3.geoPath());

        /*
         * Draw state borders.
         */
        svg
          .append("path")
          .datum(
            topojson.mesh(
              us,
              lower48 as any,
              (first, second) => first !== second
            )
          )
          .attr("class", styles.stateBorders)
          .attr("d", d3.geoPath());

        /*
         * Create a circle for every Walmart location.
         * All circles initially have radius zero.
         */
        dotsRef.current = svg
          .append("g")
          .attr("class", styles.locations)
          .selectAll<SVGCircleElement, StorePoint>("circle")
          .data(stores)
          .join("circle")
          .attr("cx", (store) => store.x)
          .attr("cy", (store) => store.y)
          .attr("r", 0);

        /*
         * The original Walmart location is displayed in blue.
         */
        svg
          .append("circle")
          .attr("class", styles.firstLocation)
          .attr("cx", stores[0].x)
          .attr("cy", stores[0].y)
          .attr("r", 4);

        /*
         * Create a unique sorted list of opening dates.
         */
        const uniqueDates = Array.from(
          new Map(
            stores.map((store) => [
              store.date.getTime(),
              store.date,
            ])
          ).values()
        );

        if (!cancelled) {
          setDates(uniqueDates);
          setSelectedIndex(compact ? uniqueDates.length - 1 : 0);
        }
      } catch (caughtError) {
        console.error(
          "Error creating the Walmart map:",
          caughtError
        );

        if (!cancelled) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load the Walmart growth map."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void createMap();

    return () => {
      cancelled = true;

      if (svgRef.current) {
        d3.select(svgRef.current)
          .selectAll("*")
          .interrupt();
      }

      dotsRef.current = null;
    };
  }, [compact]);

  /*
   * Update visible Walmart locations when the date changes.
   */
  useEffect(() => {
    const selectedDate = dates[selectedIndex];

    if (!selectedDate || !dotsRef.current) return;

    const selectedTimestamp = selectedDate.getTime();

    dotsRef.current
      .interrupt()
      .transition()
      .duration(150)
      .attr("r", (store) =>
        store.date.getTime() <= selectedTimestamp ? 3 : 0
      );
  }, [dates, selectedIndex]);

  /*
   * Automatically move the timeline while Play is active.
   */
  useEffect(() => {
    if (!isPlaying || dates.length === 0) return;

    const intervalId = window.setInterval(() => {
      setSelectedIndex((currentIndex) => {
        if (currentIndex >= dates.length - 1) {
          setIsPlaying(false);
          return currentIndex;
        }

        return currentIndex + 1;
      });
    }, 35);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying, dates.length]);

  const selectedDate = dates[selectedIndex];

  function togglePlayback() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    /*
     * Restart from the beginning if the animation has ended.
     */
    if (selectedIndex >= dates.length - 1) {
      setSelectedIndex(0);
    }

    setIsPlaying(true);
  }

  function handleSliderChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setIsPlaying(false);
    setSelectedIndex(Number(event.target.value));
  }

  if (compact) {
    return (
      <div className={styles.compactMap}>
        {error ? (
          <div className={styles.compactError}>{error}</div>
        ) : (
          <svg ref={svgRef} className={styles.compactSvg} />
        )}

        {loading && !error && (
          <div className={styles.loading} role="status">
            Loading map…
          </div>
        )}
      </div>
    );
  }

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>

          <h2>Walmart’s Growth</h2>

          <p>
            Expansion of Walmart locations across the United
            States over time.
          </p>
        </div>

        {selectedDate && (
          <time
            className={styles.currentDate}
            dateTime={selectedDate.toISOString()}
          >
            {d3.utcFormat("%B %Y")(selectedDate)}
          </time>
        )}
      </header>

      {error ? (
        <div className={styles.error} role="alert">
          <strong>Unable to display the map.</strong>
          <span>{error}</span>
        </div>
      ) : (
        <>
          <div className={styles.mapContainer}>
            <svg
              ref={svgRef}
              className={styles.map}
            />

            {loading && (
              <div
                className={styles.loading}
                role="status"
              >
                Loading Walmart location data…
              </div>
            )}
          </div>

          {!loading && dates.length > 0 && (
            <div className={styles.controls}>
              <button
                type="button"
                className={styles.playButton}
                onClick={togglePlayback}
              >
                {isPlaying ? "Pause" : "Play"}
              </button>

              <input
                className={styles.slider}
                type="range"
                min={0}
                max={dates.length - 1}
                value={selectedIndex}
                onChange={handleSliderChange}
                aria-label="Walmart growth date"
              />

              <span className={styles.yearRange}>
                {d3.utcFormat("%Y")(dates[0])}
                {" – "}
                {d3.utcFormat("%Y")(
                  dates[selectedIndex]
                )}
              </span>
            </div>
          )}
        </>
      )}

      <footer className={styles.footer}>
        Historical Walmart location data through 2006
      </footer>
    </article>
  );
}