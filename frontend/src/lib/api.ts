export type CompileResult = {
  logic: unknown;
  mermaid: string;
  code: string;
  warnings?: string[];
};

export type MonteCarloPath = {
  id: string;
  name: string;
  values: number[];
  terminalReturnPct: number;
};

export type MonteCarloSummary = {
  meanReturnPct: number;
  p05ReturnPct: number;
  p50ReturnPct: number;
  p95ReturnPct: number;
  bestReturnPct: number;
  worstReturnPct: number;
};

export type MonteCarloResult = {
  seed: number;
  model: string;
  pathCount: number;
  steps: number;
  startValue: number;
  drift: number;
  volatility: number;
  paths: MonteCarloPath[];
  medianPathIndex: number;
  summary: MonteCarloSummary;
  logs: string[];
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function compilePrompt(prompt: string, apiKey?: string): Promise<CompileResult> {
  const response = await fetch(`${API_BASE_URL}/api/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, apiKey: apiKey || undefined }),
  });
  if (!response.ok) {
    throw new Error("Failed to compile prompt");
  }
  return response.json();
}

export async function compileMockSketch(mockInput: string, apiKey?: string): Promise<CompileResult> {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mockInput, apiKey: apiKey || undefined }),
  });
  if (!response.ok) {
    throw new Error("Failed to compile sketch mock");
  }
  return response.json();
}

export async function simulate(logic: unknown): Promise<{ logs: string[] }> {
  const response = await fetch(`${API_BASE_URL}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ logic }),
  });
  if (!response.ok) {
    throw new Error("Failed to simulate");
  }
  return response.json();
}

export async function runMonteCarloSimulation(seed = 42, pathCount = 20, steps = 40): Promise<MonteCarloResult> {
  const response = await fetch(`${API_BASE_URL}/api/simulate/monte-carlo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seed, pathCount, steps }),
  });
  if (!response.ok) {
    throw new Error("Failed to run Monte Carlo simulation");
  }
  return response.json();
}
