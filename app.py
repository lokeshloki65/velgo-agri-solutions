from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import yfinance as yf  # Stock data-வை எடுக்க
import firebase_admin
from firebase_admin import credentials, auth
import random 

# --
try:
    cred = credentials.Certificate("path/to/your/serviceAccountKey.json") 
    firebase_admin.initialize_app(cred)
except ValueError:
    print("Firebase Admin SDK ஏற்கனவே initialize செய்யப்பட்டுவிட்டது அல்லது serviceAccountKey.json கோப்பையைக் கண்டுபிடிக்க முடியவில்லை.")
except FileNotFoundError:
    print("முக்கியம்: 'path/to/your/serviceAccountKey.json' என்பதை உங்கள் கோப்பின் சரியான பாதையில் மாற்றவும்.")


app = Flask(__name__, template_folder='templates', static_folder='static')
CORS(app)  

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict_stock():
    try:
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return jsonify({"error": "Authorization header இல்லை"}), 401
        
        id_token = auth_header.split(" ").pop()
        decoded_token = auth.verify_id_token(id_token)
        uid = decoded_token['uid']
        print(f"Request {uid} இடமிருந்து சரிபார்க்கப்பட்டது.")

    except Exception as e:
        print(e)
        return jsonify({"error": "(Invalid Token)"}), 401

    data = request.get_json()
    ticker_symbol = data.get("ticker")

    if not ticker_symbol:
        return jsonify({"error": "Ticker "}), 400

    try:
        stock = yf.Ticker(ticker_symbol)
        hist = stock.history(period="1d")
        if hist.empty:
            return jsonify({"error": ""}), 404
            
        current_price = hist['Close'].iloc[-1]


        prediction_change = random.uniform(-0.03, 0.03)
        predicted_price = current_price * (1 + prediction_change)
        
        return jsonify({
            "ticker": ticker_symbol,
            "current_price": round(current_price, 2),
            "predicted_price_tomorrow": round(predicted_price, 2),
            "trend": "up" if prediction_change > 0 else "down"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)