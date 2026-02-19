from flask import Blueprint, jsonify, request

from services.compiler import compile_from_prompt

prompt_bp = Blueprint("prompt", __name__)


@prompt_bp.post("/api/prompt")
def prompt_compile() -> tuple:
    payload = request.get_json(silent=True) or {}
    prompt = (payload.get("prompt") or "").strip()
    api_key = (payload.get("apiKey") or "").strip() or None

    if not prompt:
        return jsonify({"error": "prompt is required"}), 400

    result = compile_from_prompt(prompt, api_key)
    return jsonify(result), 200
