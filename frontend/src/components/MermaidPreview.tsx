import { useEffect, useMemo, useState } from "react";
import mermaid from "mermaid";

type MermaidPreviewProps = {
  chart: string;
};

let isInitialized = false;

function ensureMermaidInitialized() {
  if (isInitialized) {
    return;
  }
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "dark",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Courier New, monospace",
  });
  isInitialized = true;
}

export function MermaidPreview({ chart }: MermaidPreviewProps) {
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const chartId = useMemo(() => `mermaid-${Math.random().toString(36).slice(2)}`, [chart]);

  useEffect(() => {
    if (!chart?.trim()) {
      setSvg("");
      setError(null);
      return;
    }

    let cancelled = false;

    const renderChart = async () => {
      try {
        ensureMermaidInitialized();
        const result = await mermaid.render(chartId, chart);
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (renderError) {
        if (!cancelled) {
          setSvg("");
          setError(renderError instanceof Error ? renderError.message : "Failed to render Mermaid diagram");
        }
      }
    };

    renderChart();

    return () => {
      cancelled = true;
    };
  }, [chart, chartId]);

  if (!chart?.trim()) {
    return <p className="text-zinc-500 text-xs">No graph generated yet.</p>;
  }

  if (error) {
    return (
      <div className="space-y-2">
        <p className="text-red-400 text-xs">Mermaid render error: {error}</p>
        <pre className="terminal-block">{chart}</pre>
      </div>
    );
  }

  return <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />;
}
