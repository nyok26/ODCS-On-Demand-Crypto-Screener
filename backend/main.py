import json
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from engine import fetch_and_analyze

app = FastAPI(title="Crypto Screener Local API")

# Konfigurasi CORS agar React bisa melakukan fetch tanpa diblokir browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Buka untuk semua origin karena ini di lokal
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Screener Engine is Running!"}

@app.get("/api/scan")
def scan_markets():
    symbols_to_test = []
    
    # PERBAIKAN: Gunakan absolute path agar pasti terbaca
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(BASE_DIR, "symbols.json")
    
    if os.path.exists(file_path):
        with open(file_path, "r") as file:
            data = json.load(file)
            symbols_to_test = data.get("symbols", [])
    else:
        # Fallback jika gagal
        symbols_to_test = ["BTC/USDT", "ETH/USDT", "SOL/USDT", "RENDER/USDT"] 

    results = []
    
    for sym in symbols_to_test:
        data = fetch_and_analyze(sym)
        if data:
            results.append(data)
            
    return {"status": "success", "data": results}

from engine import exchange # Kita gunakan ulang object exchange yang sama

@app.get("/api/klines")
def get_klines(symbol: str, timeframe: str = '1h', limit: int = 100):
    try:
        # Fetch data mentah OHLCV dari Binance
        bars = exchange.fetch_ohlcv(symbol, timeframe, limit=limit)
        
        # Format datanya agar langsung cocok dengan library Lightweight Charts di React
        # Lightweight Charts butuh format: { time: UNIX_TIMESTAMP, open, high, low, close }
        formatted_data = []
        for bar in bars:
            formatted_data.append({
                "time": int(bar[0] / 1000), # Ubah milidetik ke detik
                "open": bar[1],
                "high": bar[2],
                "low": bar[3],
                "close": bar[4],
                "volume": bar[5]
            })
            
        return {"status": "success", "data": formatted_data}
        
    except Exception as e:
        return {"status": "error", "message": str(e)}