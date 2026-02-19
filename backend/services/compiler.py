from typing import Any


def _extract_trigger_kind(text: str) -> str:
    lower = text.lower()
    if any(token in lower for token in ["tweet", "twitter", "x.com", "elon"]):
        return "twitter"
    if any(token in lower for token in ["price", "drop", "%", "pump", "rsi"]):
        return "price"
    return "time"


def _extract_action_kind(text: str) -> str:
    lower = text.lower()
    if any(token in lower for token in ["swap", "buy", "sell"]):
        return "swap"
    if any(token in lower for token in ["transfer", "send"]):
        return "transfer"
    return "alert"


def _extract_condition(text: str) -> str:
    lower = text.lower()
    if "3%" in lower or "3 %" in lower:
        return "if price move >= 3%"
    if "0.1" in lower:
        return "if amount <= 0.1 BNB"
    return "if trigger matches"


def build_stub_logic_from_prompt(prompt: str, api_key: str | None = None) -> dict[str, Any]:
    trigger_kind = _extract_trigger_kind(prompt)
    action_kind = _extract_action_kind(prompt)
    condition = _extract_condition(prompt)

    return {
        "nodes": [
            {
                "id": "trigger_1",
                "type": "trigger",
                "kind": trigger_kind,
                "label": f"Parsed {trigger_kind} trigger",
                "params": {"input": prompt},
            },
            {
                "id": "action_1",
                "type": "action",
                "kind": action_kind,
                "label": f"Parsed {action_kind} action",
                "params": {"channel": "telegram", "amountBNB": 0.02},
            },
        ],
        "edges": [{"from": "trigger_1", "to": "action_1", "condition": condition}],
        "metadata": {
            "source": "prompt",
            "correctedTerms": [],
            "safetyGuardInjected": True,
            "mockMode": True,
            "apiKeyProvided": bool(api_key),
        },
    }


def build_stub_logic_from_image(mock_input: str | None = None, api_key: str | None = None) -> dict[str, Any]:
    input_text = (mock_input or "BNB price trigger then buy 0.02 BNB").strip()
    trigger_kind = _extract_trigger_kind(input_text)
    action_kind = _extract_action_kind(input_text)

    return {
        "nodes": [
            {
                "id": "trigger_1",
                "type": "trigger",
                "kind": trigger_kind,
                "label": f"Mock sketch {trigger_kind} trigger",
            },
            {
                "id": "action_1",
                "type": "action",
                "kind": action_kind,
                "label": f"Mock sketch {action_kind} action",
            },
        ],
        "edges": [{"from": "trigger_1", "to": "action_1", "condition": _extract_condition(input_text)}],
        "metadata": {
            "source": "image",
            "correctedTerms": ["BNB Smart Chain (BEP20)"],
            "safetyGuardInjected": True,
            "mockMode": True,
            "apiKeyProvided": bool(api_key),
        },
    }


def to_mermaid(logic: dict[str, Any]) -> str:
    lines = ["flowchart TD"]
    for node in logic.get("nodes", []):
        node_id = node["id"]
        label = node.get("label", node_id).replace('"', "'")
        lines.append(f'  {node_id}["{label}"]')
    for edge in logic.get("edges", []):
        condition = edge.get("condition")
        if condition:
            lines.append(f"  {edge['from']} -->|{condition}| {edge['to']}")
        else:
            lines.append(f"  {edge['from']} --> {edge['to']}")
    return "\n".join(lines)


def to_typescript(logic: dict[str, Any]) -> str:
    return (
        "import { createAgent } from '@openclaw/sdk';\n\n"
        "const MAX_BNB = 0.1;\n"
        "function require_signature() { throw new Error('Signature required for amount > 0.1 BNB'); }\n\n"
        "export const agent = createAgent({\n"
        f"  logic: {logic},\n"
        "});\n"
    )


def compile_from_prompt(prompt: str, api_key: str | None = None) -> dict[str, Any]:
    logic = build_stub_logic_from_prompt(prompt, api_key)
    return {
        "logic": logic,
        "mermaid": to_mermaid(logic),
        "code": to_typescript(logic),
        "warnings": ["Mock mode enabled. Wire OpenAI prompt extraction for production output."],
    }


def compile_from_image(mock_input: str | None = None, api_key: str | None = None) -> dict[str, Any]:
    logic = build_stub_logic_from_image(mock_input, api_key)
    return {
        "logic": logic,
        "mermaid": to_mermaid(logic),
        "code": to_typescript(logic),
        "warnings": [
            "Mock image parser enabled. Integrate OpenAI Vision in services/parser.py for real sketch understanding."
        ],
    }
