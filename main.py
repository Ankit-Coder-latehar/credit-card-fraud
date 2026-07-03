from fastapi import FastAPI, Response
from pydantic import BaseModel
import pandas as pd
import joblib
import os

app = FastAPI()

model = joblib.load("credit_card_fraud.pkl")

class Transaction(BaseModel):
    amount: float
    transaction_hour: int
    foreign_transaction: int
    location_mismatch: int
    device_trust_score: float
    velocity_last_24h: int
    cardholder_age: int

    merchant_category_Electronics: int
    merchant_category_Food: int
    merchant_category_Grocery: int
    merchant_category_Travel: int


# Conflicting home() route removed so that index.html is served at the root URL.

@app.post("/predict")
def predict(data: Transaction):

    data_df = pd.DataFrame([{
        "amount": data.amount,
        "transaction_hour": data.transaction_hour,
        "foreign_transaction": data.foreign_transaction,
        "location_mismatch": data.location_mismatch,
        "device_trust_score": data.device_trust_score,
        "velocity_last_24h": data.velocity_last_24h,
        "cardholder_age": data.cardholder_age,
        "merchant_category_Electronics": data.merchant_category_Electronics,
        "merchant_category_Food": data.merchant_category_Food,
        "merchant_category_Grocery": data.merchant_category_Grocery,
        "merchant_category_Travel": data.merchant_category_Travel
    }])

    prediction = model.predict(data_df)[0]

    probability = model.predict_proba(data_df)[0]

    return{
         "prediction": int(prediction),
        "result": "🚨 Fraud Transaction" if prediction == 1 else "✅ Genuine Transaction",
        "fraud_probability": round(float(probability[1]) * 100, 2),
        "genuine_probability": round(float(probability[0]) * 100, 2)
    }

@app.get("/")
def serve_index():
    path = os.path.join("frontend", "index.html")
    if not os.path.exists(path):
        return Response(content="index.html not found", media_type="text/plain", status_code=404)
    with open(path, "r", encoding="utf-8") as f:
        return Response(content=f.read(), media_type="text/html")

@app.get("/style.css")
def serve_style():
    path = os.path.join("frontend", "style.css")
    if not os.path.exists(path):
        return Response(content="style.css not found", media_type="text/plain", status_code=404)
    with open(path, "r", encoding="utf-8") as f:
        return Response(content=f.read(), media_type="text/css")

@app.get("/app.js")
def serve_js():
    path = os.path.join("frontend", "app.js")
    if not os.path.exists(path):
        return Response(content="app.js not found", media_type="text/plain", status_code=404)
    with open(path, "r", encoding="utf-8") as f:
        return Response(content=f.read(), media_type="application/javascript")