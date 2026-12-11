import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import {
  PLAYLIST_WORDS_DATA,
  type PlaylistWordGroup,
  type PlaylistWordLeaf,
} from "./playlistWordsData";
import styles from "./PlaylistWordsSunburst.module.css";

type TreeNode = PlaylistWordGroup | PlaylistWordLeaf;

type PolarCoords = {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
};

type SunburstNode = d3.HierarchyRectangularNode<TreeNode> & {
  current: PolarCoords;
  target?: PolarCoords;
};

type NodeSummary = {
  name: string;
  depth: number;
  value: number;
  tracks: number;
  shareOfTotal: number;
  sampleItem?: string;
  topWords: Array<{
    name: string;
    value: number;
    tracks: number;
    sampleItem: string;
  }>;
  pathNames: string[];
};

const SIZE = 720;
const RADIUS = SIZE / 8;

const CATEGORY_COLORS: Record<string, string> = {
  "Night Drive": "#7c3aed",
  "Indie & Folk": "#0d9488",
  "Pop & Dance": "#e11d48",
  "Lo-Fi & Chill": "#0284c7",
  "Hip-Hop & R&B": "#d97706",
  "Alt & Rock": "#16a34a",
};

function isLeafData(node: TreeNode): node is PlaylistWordLeaf {
  return !("children" in node);
}

function getTopCategoryName(node: d3.HierarchyNode<TreeNode>): string {
  let cursor: d3.HierarchyNode<TreeNode> | null = node;
  while (cursor && cursor.depth > 1) {
    cursor = cursor.parent;
  }
  return cursor?.data.name ?? node.data.name;
}

function getNodeColor(node: d3.HierarchyNode<TreeNode>): string {
  if (node.depth === 0) return "#f8fafc";
  const baseHex = CATEGORY_COLORS[getTopCategoryName(node)] ?? "#7c3aed";
  const base = d3.hsl(baseHex);
  if (node.depth === 1) {
    return base.formatHex();
  }
  if (node.depth === 2) {
    return d3.hsl(base.h, Math.max(0.35, base.s * 0.85), Math.min(0.62, base.l + 0.12)).formatHex();
  }
  return d3.hsl(base.h, Math.max(0.28, base.s * 0.72), Math.min(0.76, base.l + 0.24)).formatHex();
}

function arcVisible(coords: PolarCoords): boolean {
  return coords.y1 <= 4 && coords.y0 >= 1 && coords.x1 > coords.x0;
}

function labelVisible(coords: PolarCoords): boolean {
  return (
    coords.y1 <= 4 &&
    coords.y0 >= 1 &&
    (coords.y1 - coords.y0) * (coords.x1 - coords.x0) > 0.045
  );
}

function labelTransform(coords: PolarCoords): string {
  const x = (((coords.x0 + coords.x1) / 2) * 180) / Math.PI;
  const y = ((coords.y0 + coords.y1) / 2) * RADIUS;
  return `rotate(${x - 90}) translate(${y},0) rotate(${x < 180 ? 0 : 180})`;
}

function summarizeNode(
  node: d3.HierarchyRectangularNode<TreeNode>,
  totalValue: number
): NodeSummary {
  const leaves = node.leaves();
  const tracks = leaves.reduce(
    (sum, leaf) => sum + (isLeafData(leaf.data) ? leaf.data.tracks : 0),
    0
  );

  const topWords = leaves
    .flatMap((leaf) =>
      isLeafData(leaf.data)
        ? [
            {
              name: leaf.data.name,
              value: leaf.value ?? leaf.data.value,
              tracks: leaf.data.tracks,
              sampleItem: leaf.data.sampleItem,
            },
          ]
        : []
    )
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const value = node.value ?? 0;

  return {
    name: node.data.name,
    depth: node.depth,
    value,
    tracks,
    shareOfTotal: totalValue > 0 ? (value / totalValue) * 100 : 0,
    sampleItem: isLeafData(node.data) ? node.data.sampleItem : undefined,
    topWords,
    pathNames: node.ancestors().reverse().map((ancestor) => ancestor.data.name),
  };
}

function getLevelLabel(depth: number): string {
  if (depth === 0) return "Collection";
  if (depth === 1) return "Playlist";
  if (depth === 2) return "Theme";
  return "Word";
}

type PlaylistWordsSunburstProps = {
  compact?: boolean;
};

export default function PlaylistWordsSunburst({
  compact = false,
}: PlaylistWordsSunburstProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomToPathRef = useRef<((pathNames: string[]) => void) | null>(null);

  const rootHierarchy = useMemo(() => {
    const hierarchy = d3
      .hierarchy<TreeNode>(PLAYLIST_WORDS_DATA)
      .sum((node) => (isLeafData(node) ? node.value : 0))
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    return d3.partition<TreeNode>().size([2 * Math.PI, hierarchy.height + 1])(
      hierarchy
    );
  }, []);

  const totalValue = rootHierarchy.value ?? 0;

  const [focusedPath, setFocusedPath] = useState<string[]>([
    PLAYLIST_WORDS_DATA.name,
  ]);
  const [hoveredSummary, setHoveredSummary] = useState<NodeSummary | null>(
    null
  );
  const [selectedLeaf, setSelectedLeaf] = useState<NodeSummary | null>(null);

  const focusedSummary = useMemo(() => {
    let currentNode: d3.HierarchyRectangularNode<TreeNode> = rootHierarchy;
    for (let i = 1; i < focusedPath.length; i += 1) {
      const match = currentNode.children?.find(
        (child) => child.data.name === focusedPath[i]
      );
      if (!match) break;
      currentNode = match;
    }
    return summarizeNode(currentNode, totalValue);
  }, [focusedPath, rootHierarchy, totalValue]);

  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const root = rootHierarchy as SunburstNode;
    root.each((node) => {
      node.current = {
        x0: node.x0,
        x1: node.x1,
        y0: node.y0,
        y1: node.y1,
      };
    });

    const svg = d3.select(svgElement);
    svg.selectAll("*").remove();

    svg
      .attr("viewBox", `${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .attr("role", "img")
      .attr(
        "aria-label",
        "Zoomable D3 sunburst chart of top words across playlist items"
      );

    const arc = d3
      .arc<PolarCoords>()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .padAngle((d) => Math.min((d.x1 - d.x0) / 2, 0.008))
      .padRadius(RADIUS * 1.5)
      .innerRadius((d) => d.y0 * RADIUS)
      .outerRadius((d) => Math.max(d.y0 * RADIUS, d.y1 * RADIUS - 1.5));

    const container = svg.append("g");

    const descendants = root.descendants().slice(1) as SunburstNode[];

    const paths = container
      .append("g")
      .selectAll<SVGPathElement, SunburstNode>("path")
      .data(descendants)
      .join("path")
      .attr("fill", (d) => getNodeColor(d))
      .attr("fill-opacity", (d) => (arcVisible(d.current) ? 0.94 : 0))
      .attr("pointer-events", (d) => (arcVisible(d.current) ? "auto" : "none"))
      .attr("d", (d) => arc(d.current) ?? "")
      .style("cursor", "pointer")
      .on("mouseenter", (_event, d) => {
        setHoveredSummary(summarizeNode(d, totalValue));
      })
      .on("mouseleave", () => {
        setHoveredSummary(null);
      })
      .on("click", (_event, d) => {
        if (d.children && d.children.length > 0) {
          setSelectedLeaf(null);
          zoomTo(d);
        } else {
          setSelectedLeaf(summarizeNode(d, totalValue));
        }
      });

    const labels = container
      .append("g")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .style("user-select", "none")
      .selectAll<SVGTextElement, SunburstNode>("text")
      .data(descendants)
      .join("text")
      .attr("dy", "0.35em")
      .attr("class", (d) =>
        d.depth === 1 ? styles.topRingLabel : styles.innerLabel
      )
      .attr("fill-opacity", (d) => (labelVisible(d.current) ? 1 : 0))
      .attr("transform", (d) => labelTransform(d.current))
      .text((d) => d.data.name);

    const centerCircle = svg
      .append("circle")
      .datum(root)
      .attr("r", RADIUS - 2)
      .attr("class", styles.centerCircle)
      .attr("pointer-events", "all")
      .style("cursor", "pointer")
      .on("click", (_event, d) => {
        setSelectedLeaf(null);
        zoomTo(d);
      });

    const centerTitle = svg
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "-0.25em")
      .attr("class", styles.centerTitle)
      .attr("pointer-events", "none")
      .text(root.data.name);

    const centerHint = svg
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "1.2em")
      .attr("class", styles.centerHint)
      .attr("pointer-events", "none")
      .text("Click a ring to zoom");

    function updateCenterText(focusNode: SunburstNode) {
      centerTitle.text(focusNode.data.name);
      centerHint.text(
        focusNode.depth === 0 ? "Click a ring to zoom" : "Click center to zoom out"
      );
      centerCircle.datum(focusNode.parent ?? root);
    }

    function zoomTo(targetNode: SunburstNode) {
      updateCenterText(targetNode);
      setFocusedPath(
        targetNode.ancestors().reverse().map((ancestor) => ancestor.data.name)
      );

      root.each((d) => {
        d.target = {
          x0:
            Math.max(
              0,
              Math.min(1, (d.x0 - targetNode.x0) / (targetNode.x1 - targetNode.x0))
            ) *
            2 *
            Math.PI,
          x1:
            Math.max(
              0,
              Math.min(1, (d.x1 - targetNode.x0) / (targetNode.x1 - targetNode.x0))
            ) *
            2 *
            Math.PI,
          y0: Math.max(0, d.y0 - targetNode.depth),
          y1: Math.max(0, d.y1 - targetNode.depth),
        };
      });

      paths
        .interrupt()
        .transition()
        .duration(650)
        .tween("data", (d) => {
          const interpolate = d3.interpolate(d.current, d.target!);
          return (t: number) => {
            d.current = interpolate(t);
          };
        })
        .filter(function (d) {
          const el = this as SVGPathElement;
          return (
            Boolean(Number(el.getAttribute("fill-opacity"))) ||
            arcVisible(d.target!)
          );
        })
        .attr("fill-opacity", (d) => (arcVisible(d.target!) ? 0.94 : 0))
        .attr("pointer-events", (d) =>
          arcVisible(d.target!) ? "auto" : "none"
        )
        .attrTween("d", (d) => () => arc(d.current) ?? "");

      labels
        .interrupt()
        .filter(function (d) {
          const el = this as SVGTextElement;
          return (
            Boolean(Number(el.getAttribute("fill-opacity"))) ||
            labelVisible(d.target!)
          );
        })
        .transition()
        .duration(650)
        .attr("fill-opacity", (d) => (labelVisible(d.target!) ? 1 : 0))
        .attrTween("transform", (d) => () => labelTransform(d.current));
    }

    zoomToPathRef.current = (pathNames: string[]) => {
      let target: SunburstNode = root;
      for (let i = 1; i < pathNames.length; i += 1) {
        const match = target.children?.find(
          (child) => child.data.name === pathNames[i]
        ) as SunburstNode | undefined;
        if (!match) break;
        target = match;
      }
      setSelectedLeaf(null);
      zoomTo(target);
    };

    return () => {
      svg.selectAll("*").interrupt();
      zoomToPathRef.current = null;
    };
  }, [rootHierarchy, totalValue]);

  const activeSummary = hoveredSummary ?? selectedLeaf ?? focusedSummary;
  const isZoomed = focusedPath.length > 1;

  if (compact) {
    return (
      <div className={styles.compactStage}>
        <svg ref={svgRef} className={styles.compactSunburst} />
      </div>
    );
  }

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>D3</span>

          <h2>Top Words in Playlist Items</h2>

          <p>
            Zoomable sunburst of recurring words across curated playlist
            categories. Click any playlist or theme ring to zoom in, or click a
            word to inspect a sample track.
          </p>
        </div>

        <div className={styles.headerActions}>
          <span className={styles.metricBadge}>
            {totalValue.toLocaleString()} occurrences
          </span>

          {isZoomed && (
            <button
              type="button"
              className={styles.resetButton}
              onClick={() => zoomToPathRef.current?.([PLAYLIST_WORDS_DATA.name])}
            >
              Reset Zoom
            </button>
          )}
        </div>
      </header>

      <nav className={styles.breadcrumbs} aria-label="Sunburst zoom path">
        {focusedPath.map((segment, index) => {
          const isCurrent = index === focusedPath.length - 1;
          const targetPath = focusedPath.slice(0, index + 1);

          return (
            <span key={targetPath.join("/")} className={styles.crumbItem}>
              {index > 0 && <span className={styles.crumbSep}>/</span>}
              <button
                type="button"
                className={
                  isCurrent ? styles.crumbButtonCurrent : styles.crumbButton
                }
                disabled={isCurrent}
                onClick={() => zoomToPathRef.current?.(targetPath)}
              >
                {segment}
              </button>
            </span>
          );
        })}
      </nav>

      <div className={styles.body}>
        <div className={styles.chartStage}>
          <svg ref={svgRef} className={styles.sunburst} />
        </div>

        <aside className={styles.inspector} aria-live="polite">
          <div className={styles.inspectorHeader}>
            <span className={styles.levelTag}>
              {getLevelLabel(activeSummary.depth)}
            </span>
            {selectedLeaf && !hoveredSummary && (
              <button
                type="button"
                className={styles.clearSelection}
                onClick={() => setSelectedLeaf(null)}
              >
                Clear selection
              </button>
            )}
          </div>

          <h3 className={styles.inspectorTitle}>{activeSummary.name}</h3>

          <p className={styles.inspectorPath}>
            {activeSummary.pathNames.join(" → ")}
          </p>

          <dl className={styles.statsGrid}>
            <div className={styles.statBox}>
              <dt>Occurrences</dt>
              <dd>{activeSummary.value.toLocaleString()}</dd>
            </div>
            <div className={styles.statBox}>
              <dt>Playlist Share</dt>
              <dd>{activeSummary.shareOfTotal.toFixed(1)}%</dd>
            </div>
            <div className={styles.statBox}>
              <dt>Matching Tracks</dt>
              <dd>{activeSummary.tracks}</dd>
            </div>
          </dl>

          {activeSummary.sampleItem ? (
            <div className={styles.sampleCard}>
              <span className={styles.sectionLabel}>Sample Playlist Item</span>
              <p className={styles.sampleTrack}>{activeSummary.sampleItem}</p>
            </div>
          ) : (
            <div className={styles.topWordsSection}>
              <span className={styles.sectionLabel}>
                Top Words in {activeSummary.name}
              </span>
              <ul className={styles.wordList}>
                {activeSummary.topWords.map((word) => {
                  const pct =
                    activeSummary.value > 0
                      ? (word.value / activeSummary.value) * 100
                      : 0;
                  return (
                    <li key={word.name} className={styles.wordRow}>
                      <div className={styles.wordRowTop}>
                        <span className={styles.wordName}>{word.name}</span>
                        <span className={styles.wordCount}>
                          {word.value} ({word.tracks} tracks)
                        </span>
                      </div>
                      <div className={styles.wordBarTrack}>
                        <div
                          className={styles.wordBarFill}
                          style={{ width: `${Math.min(100, pct * 2.5)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <footer className={styles.footer}>
        Curated sample dataset of 49 top recurring words across 6 music
        playlists
      </footer>
    </article>
  );
}
