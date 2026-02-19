import { FormEvent, useEffect, useMemo, useState } from "react";
import { compileMockSketch, compilePrompt, runMonteCarloSimulation, simulate, type CompileResult, type MonteCarloResult } from "./lib/api";
import { MonteCarloChart } from "./components/MonteCarloChart";
import { MermaidPreview } from "./components/MermaidPreview";

type AgentStatus = "running" | "idle";

type RunningAgent = {
  id: string;
  name: string;
  mode: "prompt" | "sketch";
  status: AgentStatus;
  updatedAt: string;
};

function App() {
  const [apiKey, setApiKey] = useState("");
  const [mockSketchInput, setMockSketchInput] = useState("Circle: price drop 3% -> Square: buy 0.02 BNB -> Alert me");
  const [prompt, setPrompt] = useState("If BNB drops 3% in 1h, buy 0.02 BNB and send me an alert.");
  const [result, setResult] = useState<CompileResult | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [runningAgents, setRunningAgents] = useState<RunningAgent[]>([]);
  const [monteCarloResult, setMonteCarloResult] = useState<MonteCarloResult | null>(null);
  const [mcSeed, setMcSeed] = useState(42);
  const [mcPathCount, setMcPathCount] = useState(24);
  const [mcSteps, setMcSteps] = useState(40);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clawOpen, setClawOpen] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setClawOpen((value) => !value), 520);
    return () => clearInterval(timer);
  }, []);

  const walletOverview = useMemo(
    () => ({
      address: "0x7a2F...9B1c",
      chain: "BNB Smart Chain",
      balanceBnb: "0.284",
      estUsd: "$173.02",
      activeApprovals: 2,
    }),
    []
  );

  const crabAscii = useMemo(
    () =>
      clawOpen
        ? [
            "        __      __",
            "    ___( o)>--<(o )___",
            "   /___/|___..___|\\___\\",
            "      /_/  __  \\_\\",
            "     /_/__/  \\__\\_\\",
            "        /_/\\_\\",
          ].join("\n")
        : [
            "        __      __",
            "    ___( o)>>-<<(o )___",
            "   /___/|___..___|\\___\\",
            "      /_/  __  \\_\\",
            "     /_/__/  \\__\\_\\",
            "        /_/\\_\\",
          ].join("\n"),
    [clawOpen]
  );

  const registerAgent = (mode: "prompt" | "sketch") => {
    const agentId = `agent_${Date.now()}`;
    const agent: RunningAgent = {
      id: agentId,
      name: `YP-${mode === "prompt" ? "PROMPT" : "SKETCH"}-${runningAgents.length + 1}`,
      mode,
      status: "running",
      updatedAt: new Date().toLocaleTimeString(),
    };
    setRunningAgents((current) => [agent, ...current].slice(0, 6));
    setActiveAgentId(agentId);
  };

  const markAgentIdle = () => {
    if (!activeAgentId) {
      return;
    }
    setRunningAgents((current) =>
      current.map((agent) =>
        agent.id === activeAgentId
          ? { ...agent, status: "idle", updatedAt: new Date().toLocaleTimeString() }
          : agent
      )
    );
  };

  const onCompileSketchMock = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const output = await compileMockSketch(mockSketchInput, apiKey);
      setResult(output);
      setLogs([]);
      registerAgent("sketch");
    } catch (compileError) {
      setError(compileError instanceof Error ? compileError.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const onCompilePrompt = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const output = await compilePrompt(prompt, apiKey);
      setResult(output);
      setLogs([]);
      registerAgent("prompt");
    } catch (compileError) {
      setError(compileError instanceof Error ? compileError.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const onSimulate = async () => {
    if (!result) {
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const output = await simulate(result.logic);
      setLogs(output.logs);
      markAgentIdle();
    } catch (simulateError) {
      setError(simulateError instanceof Error ? simulateError.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const onRunMonteCarlo = async () => {
    setError(null);
    setLoading(true);
    try {
      const output = await runMonteCarloSimulation(mcSeed, mcPathCount, mcSteps);
      setMonteCarloResult(output);
      setLogs(output.logs);
    } catch (mcError) {
      setError(mcError instanceof Error ? mcError.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="panel-soft p-6">
          <div className="flex items-center justify-between gap-6 flex-wrap">
            <div className="space-y-2">
              <p className="text-bnb text-xs tracking-[0.22em] uppercase">Powered by OpenClaw · Secured by BNB Chain</p>
              <h1 className="text-4xl font-semibold tracking-tight">YellowPad Control Center</h1>
              <p className="text-zinc-400 text-sm">From Sketch to Onchain Agent in 30 Seconds.</p>
            </div>
            <div className="rounded-xl border border-bnb/25 bg-zinc-950/80 px-4 py-3">
              <pre className="text-bnb text-[11px] leading-4 select-none">{crabAscii}</pre>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <article className="panel-soft p-4 md:col-span-1">
            <p className="text-zinc-400 text-[11px] uppercase tracking-wider">Wallet</p>
            <p className="font-medium mt-1 text-sm">{walletOverview.address}</p>
            <p className="text-zinc-500 text-xs mt-1">{walletOverview.chain}</p>
          </article>
          <article className="panel-soft p-4 md:col-span-1">
            <p className="text-zinc-400 text-[11px] uppercase tracking-wider">Balance</p>
            <p className="font-medium mt-1 text-sm">{walletOverview.balanceBnb} BNB</p>
            <p className="text-bnb text-xs mt-1">~ {walletOverview.estUsd}</p>
          </article>
          <article className="panel-soft p-4 md:col-span-1">
            <p className="text-zinc-400 text-[11px] uppercase tracking-wider">Approvals</p>
            <p className="font-medium mt-1 text-sm">{walletOverview.activeApprovals}</p>
            <p className="text-zinc-500 text-xs mt-1">Policy-guarded</p>
          </article>
          <article className="panel-soft p-4 md:col-span-1">
            <p className="text-zinc-400 text-[11px] uppercase tracking-wider">Live Agents</p>
            <p className="font-medium mt-1 text-sm">{runningAgents.filter((a) => a.status === "running").length}</p>
            <p className="text-zinc-500 text-xs mt-1">{runningAgents.length} tracked</p>
          </article>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <aside className="xl:col-span-4 space-y-4">
            <section className="panel-soft p-4 space-y-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400">API Key</label>
              <input
                type="password"
                className="control-input"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="Optional in mock mode"
              />
            </section>

            <form onSubmit={onCompileSketchMock} className="panel-soft p-4 space-y-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400">Sketch-to-Node (Mock)</label>
              <textarea
                className="control-input h-24"
                value={mockSketchInput}
                onChange={(event) => setMockSketchInput(event.target.value)}
              />
              <button type="submit" disabled={loading} className="btn-secondary w-full">
                {loading ? "Compiling..." : "Compile Sketch Mock"}
              </button>
            </form>

            <form onSubmit={onCompilePrompt} className="panel-soft p-4 space-y-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400">Prompt-to-Node</label>
              <textarea
                className="control-input h-28"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
              />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Compiling..." : "Compile Prompt"}
              </button>
            </form>

            <section className="panel-soft p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Running Agents</h2>
                <span className="text-[11px] text-zinc-500">live registry</span>
              </div>
              <div className="space-y-2">
                {!runningAgents.length && <p className="text-xs text-zinc-500">No agents yet. Compile a prompt or sketch to spawn one.</p>}
                {runningAgents.map((agent) => (
                  <div key={agent.id} className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{agent.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 ${
                          agent.status === "running" ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-700/80 text-zinc-300"
                        }`}
                      >
                        {agent.status}
                      </span>
                    </div>
                    <p className="text-zinc-500 mt-1">mode: {agent.mode} · updated: {agent.updatedAt}</p>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <section className="xl:col-span-8 space-y-4">
            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <article className="panel-soft p-4">
                <h2 className="text-sm font-medium mb-2">Mermaid Graph</h2>
                <MermaidPreview chart={result?.mermaid || ""} />
              </article>
              <article className="panel-soft p-4">
                <h2 className="text-sm font-medium mb-2">Generated agent.ts</h2>
                <pre className="terminal-block">{result?.code || "No code generated yet."}</pre>
              </article>
            </div>

            <section className="panel-soft p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Simulation Console</h2>
                <div className="flex items-center gap-2">
                  <button onClick={onSimulate} disabled={!result || loading} className="btn-secondary">
                    Run Simulation
                  </button>
                  <button onClick={onRunMonteCarlo} disabled={loading} className="btn-primary">
                    Run Monte Carlo
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="text-xs text-zinc-500 space-y-1">
                  Seed
                  <input
                    type="number"
                    className="control-input"
                    value={mcSeed}
                    onChange={(event) => setMcSeed(Number(event.target.value) || 0)}
                  />
                </label>
                <label className="text-xs text-zinc-500 space-y-1">
                  Path Count
                  <input
                    type="number"
                    min={5}
                    max={120}
                    className="control-input"
                    value={mcPathCount}
                    onChange={(event) => setMcPathCount(Number(event.target.value) || 24)}
                  />
                </label>
                <label className="text-xs text-zinc-500 space-y-1">
                  Steps
                  <input
                    type="number"
                    min={10}
                    max={200}
                    className="control-input"
                    value={mcSteps}
                    onChange={(event) => setMcSteps(Number(event.target.value) || 40)}
                  />
                </label>
              </div>
              <pre className="terminal-block min-h-40">{logs.length ? logs.join("\n") : "No logs yet."}</pre>
            </section>

            {monteCarloResult && (
              <section className="panel-soft p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium">Monte Carlo Return Paths</h2>
                  <p className="text-xs text-zinc-500">model: {monteCarloResult.model}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <article className="space-y-2">
                    <h3 className="text-xs uppercase tracking-wider text-zinc-400">Summary</h3>
                    <div className="space-y-2">
                      {[
                        ["Mean Return", `${monteCarloResult.summary.meanReturnPct}%`],
                        ["P05 Return", `${monteCarloResult.summary.p05ReturnPct}%`],
                        ["P50 Return", `${monteCarloResult.summary.p50ReturnPct}%`],
                        ["P95 Return", `${monteCarloResult.summary.p95ReturnPct}%`],
                        ["Best Return", `${monteCarloResult.summary.bestReturnPct}%`],
                        ["Worst Return", `${monteCarloResult.summary.worstReturnPct}%`],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-xs">
                          <div className="flex items-center justify-between">
                            <p className="text-zinc-400">{label}</p>
                            <p className="text-bnb">{value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>

                  <article className="space-y-2">
                    <h3 className="text-xs uppercase tracking-wider text-zinc-400">Return Value Graph</h3>
                    <MonteCarloChart
                      paths={monteCarloResult.paths}
                      medianPathIndex={monteCarloResult.medianPathIndex}
                    />
                  </article>
                </div>

                <article className="space-y-2">
                  <h3 className="text-xs uppercase tracking-wider text-zinc-400">Top Terminal Returns</h3>
                  <div className="space-y-2">
                    {monteCarloResult.paths.slice(0, 5).map((path, index) => (
                      <div key={path.id} className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">#{index + 1} {path.name}</span>
                          <span className="text-bnb">{path.terminalReturnPct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              </section>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

export default App;
