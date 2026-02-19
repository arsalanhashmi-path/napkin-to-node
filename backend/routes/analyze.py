from flask import Blueprint, jsonify, request

from services.compiler import compile_from_image

analyze_bp = Blueprint("analyze", __name__)


@analyze_bp.post("/api/analyze")
def analyze() -> tuple:
    payload = request.get_json(silent=True) or {}
    mock_input = (payload.get("mockInput") or "").strip() or None
    api_key = (payload.get("apiKey") or "").strip() or None

    result = compile_from_image(mock_input, api_key)
    return jsonify(result), 200
