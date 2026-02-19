import os

from flask import Blueprint, jsonify, request

telegram_webhook_bp = Blueprint("telegram_webhook", __name__)


@telegram_webhook_bp.post("/api/webhooks/telegram")
def telegram_webhook() -> tuple:
    secret = os.getenv("TELEGRAM_WEBHOOK_SECRET", "")
    header_secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token", "")

    if secret and header_secret != secret:
        return jsonify({"error": "invalid webhook secret"}), 401

    payload = request.get_json(silent=True) or {}
    return jsonify({"ok": True, "received": bool(payload)}), 200
