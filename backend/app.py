from flask import Flask, jsonify
from flask_cors import CORS

from routes.analyze import analyze_bp
from routes.prompt import prompt_bp
from routes.simulate import simulate_bp
from routes.gas import gas_bp
from routes.telegram_webhook import telegram_webhook_bp


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app)

    @app.get("/health")
    def health() -> tuple:
        return jsonify({"status": "ok", "service": "yellowpad-backend"}), 200

    app.register_blueprint(analyze_bp)
    app.register_blueprint(prompt_bp)
    app.register_blueprint(simulate_bp)
    app.register_blueprint(gas_bp)
    app.register_blueprint(telegram_webhook_bp)

    return app


if __name__ == "__main__":
    create_app().run(host="0.0.0.0", port=5000, debug=True)
