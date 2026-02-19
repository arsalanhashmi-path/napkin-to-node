from flask import Blueprint, jsonify

gas_bp = Blueprint("gas", __name__)


@gas_bp.post("/api/gas")
def gas_estimate() -> tuple:
    return jsonify({
        "estimates": {
            "bsc": "$0.03",
            "opbnb": "$0.01",
            "eth": "$4.50",
        },
        "message": "Est. Cost: $0.03 (BSC) vs $4.50 (ETH)",
    }), 200
