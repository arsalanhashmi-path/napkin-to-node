import { useEffect, useMemo, useState } from "react";
import type { MonteCarloPath } from "../lib/api";

type MonteCarloChartProps = {
  paths: MonteCarloPath[];
  medianPathIndex: number;
  width?: number;
  height?: number;
};

export function MonteCarloChart({ paths, medianPathIndex, width = 760, height = 280 }: MonteCarloChartProps) {
  const [visibleStep, setVisibleStep] = useState(0);

  const chart = useMemo(() => {
    if (!paths.length) {
      return null;
    }

    const allValues = paths.flatMap((path) => path.values);
    const minY = Math.min(...allValues);
    const maxY = Math.max(...allValues);
    const yRange = Math.max(1, maxY - minY);
    const maxSteps = Math.max(...paths.map((path) => path.values.length - 1));

    const toPoints = (values: number[]) =>
      values
        .map((value, index) => {
          const x = (index / Math.max(1, maxSteps)) * (width - 20) + 10;
          const normalized = (value - minY) / yRange;
          const y = height - (normalized * (height - 20) + 10);
          return `${x},${y}`;
        });

    return {
      minY,
      maxY,
      maxSteps,
      linePoints: paths.map((path) => toPoints(path.values)),
      medianPoints: paths[medianPathIndex] ? toPoints(paths[medianPathIndex].values) : [],
    };
  }, [paths, medianPathIndex, width, height]);

  useEffect(() => {
    if (!chart) {
      setVisibleStep(0);
      return;
    }

    const durationMs = 2600;
    const start = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const step = Math.max(1, Math.floor(progress * chart.maxSteps));
      setVisibleStep(step);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [chart, paths]);

  if (!chart) {
    return <p className="text-zinc-500 text-xs">Run Monte Carlo to generate return paths.</p>;
  }

  const toVisibleLine = (points: string[]) => points.slice(0, visibleStep + 1).join(" ");
  const playheadX = (visibleStep / Math.max(1, chart.maxSteps)) * (width - 20) + 10;

  return (
    <div className="terminal-block">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <rect x="0" y="0" width={width} height={height} fill="rgba(9,9,11,0.3)" />

        {chart.linePoints.map((points, index) => (
          <polyline
            key={`path-${index}`}
            points={toVisibleLine(points)}
            fill="none"
            stroke="rgba(161,161,170,0.35)"
            strokeWidth="1.2"
          />
        ))}

        {!!chart.medianPoints.length && (
          <polyline
            points={toVisibleLine(chart.medianPoints)}
            fill="none"
            stroke="rgba(240,185,11,0.95)"
            strokeWidth="2.4"
          />
        )}

        <line x1={playheadX} y1={8} x2={playheadX} y2={height - 8} stroke="rgba(240,185,11,0.35)" strokeWidth="1" />

        <text x="12" y="16" fill="#a1a1aa" fontSize="11">
          Max {chart.maxY.toFixed(2)}
        </text>
        <text x="12" y={height - 8} fill="#a1a1aa" fontSize="11">
          Min {chart.minY.toFixed(2)}
        </text>
        <text x={width - 140} y="16" fill="#f0b90b" fontSize="11">
          Step {Math.min(visibleStep, chart.maxSteps)} / {chart.maxSteps}
        </text>
      </svg>
    </div>
  );
}
