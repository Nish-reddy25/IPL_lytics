from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from routes.api import api

load_dotenv()

app = Flask(__name__)
CORS(app)
app.register_blueprint(api, url_prefix="/api")

@app.get("/")
def home():
    return jsonify({
        "message": "IPLYtics backend is running",
        "status": "success",
        "api": "/api"
    })

@app.get("/api/health")
def health():
    from db import get_connection
    connection = None
    try:
        connection = get_connection()
        return jsonify({"status": "success", "database": "connected"})
    except Exception as exc:
        return jsonify({"status": "error", "database": "disconnected",
                        "message": str(exc)}), 500
    finally:
        if connection:
            connection.close()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
