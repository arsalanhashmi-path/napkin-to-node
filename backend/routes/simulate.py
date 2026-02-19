import random

from flask import Blueprint, jsonify, request

simulate_bp = Blueprint("simulate", __name__)


@simulate_bp.post("/api/simulate")
def simulate() -> tuple:
    payload = request.get_json(silent=True) or {}
    logic = payload.get("logic") or {}

    node_count = len(logic.get("nodes", [])) if isinstance(logic, dict) else 0
    logs = [
        "[YellowPad] Trigger detected...",
        "[YellowPad] Evaluating conditions...",
        f"[YellowPad] Executing plan with {node_count} node(s)...",
        "[YellowPad] Simulation complete.",
    ]

    return jsonify({"logs": logs}), 200


def _pct(values: list[float], q: float) -> float:
    if not values:
        return 0.0
    sorted_values = sorted(values)
    index = int((len(sorted_values) - 1) * q)
    return round(sorted_values[index], 2)


@simulate_bp.post("/api/simulate/race")
@simulate_bp.post("/api/simulate/monte-carlo")
def simulate_race() -> tuple:
    payload = request.get_json(silent=True) or {}
    seed = int(payload.get("seed", 42))
    path_count = int(payload.get("pathCount", payload.get("agentCount", 20)))
    steps = int(payload.get("steps", 40))
    start_value = float(payload.get("startValue", 100.0))
    drift = float(payload.get("drift", 0.0008))
    volatility = float(payload.get("volatility", 0.02))

    path_count = max(5, min(path_count, 120))
    steps = max(10, min(steps, 200))

    random.seed(seed)

    paths = []
    terminal_returns = []

    for index in range(path_count):
        values = [round(start_value, 2)]
        value = start_value

        for _ in range(steps):
            shock = random.gauss(drift, volatility)
            value = max(1.0, value * (1 + shock))
            values.append(round(value, 2))

        terminal_return_pct = round(((value - start_value) / start_value) * 100, 2)
        terminal_returns.append(terminal_return_pct)
        paths.append({"id": f"path_{index + 1}", "name": f"Agent {index + 1}", "values": values, "terminalReturnPct": terminal_return_pct})

    paths.sort(key=lambda item: item["terminalReturnPct"], reverse=True)

    mean_return = round(sum(terminal_returns) / len(terminal_returns), 2)
    median_return = _pct(terminal_returns, 0.5)
    p05 = _pct(terminal_returns, 0.05)
    p95 = _pct(terminal_returns, 0.95)

    median_idx = 0
    smallest_delta = float("inf")
    for idx, path in enumerate(paths):
        delta = abs(path["terminalReturnPct"] - median_return)
        if delta < smallest_delta:
            smallest_delta = delta
            median_idx = idx

    response = {
        "seed": seed,
        "model": "MonteCarlo-GeometricRandomWalk",
        "pathCount": path_count,
        "steps": steps,
        "startValue": start_value,
        "drift": drift,
        "volatility": volatility,
        "paths": paths,
        "medianPathIndex": median_idx,
        "summary": {
            "meanReturnPct": mean_return,
            "p05ReturnPct": p05,
            "p50ReturnPct": median_return,
            "p95ReturnPct": p95,
            "bestReturnPct": round(max(terminal_returns), 2),
            "worstReturnPct": round(min(terminal_returns), 2),
        },
        "logs": [
            f"[YellowPad Monte Carlo] Generated {path_count} return paths over {steps} steps",
            f"[YellowPad Monte Carlo] Drift={drift}, Volatility={volatility}, StartValue={start_value}",
            f"[YellowPad Monte Carlo] Median terminal return: {median_return}%",
        ],
    }

    return jsonify(response), 200
