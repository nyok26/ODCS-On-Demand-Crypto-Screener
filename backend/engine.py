import ccxt
import pandas as pd
import ta

exchange = ccxt.binance({'enableRateLimit': True})

# UBAH TIMEFRAME KE 5 MENIT UNTUK SCALPING
def fetch_and_analyze(symbol: str, timeframe: str = '5m', limit: int = 100):
    try:
        bars = exchange.fetch_ohlcv(symbol, timeframe, limit=limit)
        df = pd.DataFrame(bars, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume'])
        
        df['ema_20'] = ta.trend.ema_indicator(close=df['close'], window=20)
        df['rsi_14'] = ta.momentum.rsi(close=df['close'], window=14)
        df['atr'] = ta.volatility.average_true_range(high=df['high'], low=df['low'], close=df['close'], window=14)
        
        # Volume rata-rata diperpendek ke 5 candle agar lebih peka terhadap lonjakan mendadak
        df['avg_vol_5'] = df['volume'].shift(1).rolling(window=5).mean()
        df['vol_anomaly'] = df['volume'] / df['avg_vol_5']

        latest = df.iloc[-1]
        prev_close = df['close'].shift(1).iloc[-1]
        current_price = float(latest['close'])
        latest_atr = float(latest['atr'])
        
        # --- LOGIKA SCALPING BARU (LEBIH REAKTIF) ---
        condition_1 = current_price > latest['ema_20']  # Masih di jalur uptrend
        condition_2 = 50 <= latest['rsi_14'] <= 78      # Buyer mulai dominan
        condition_3 = latest['vol_anomaly'] >= 1.3      # Volume di atas rata-rata 5 candle terakhir
        condition_4 = current_price > prev_close       # Sedang terjadi kenaikan harga (bukan candle merah)

        is_passed = bool(condition_1 and condition_2 and condition_3 and condition_4)

        # ATR Risk/Reward 1:2
        stop_loss = current_price - (latest_atr * 1.5)
        take_profit = current_price + (latest_atr * 2.0)

        return {
            "symbol": symbol,
            "price": current_price,
            "rsi": round(float(latest['rsi_14']), 2) if not pd.isna(latest['rsi_14']) else 0,
            "volume_multiplier": round(float(latest['vol_anomaly']), 2) if not pd.isna(latest['vol_anomaly']) else 0,
            "target_price": round(take_profit, 6),
            "stop_loss": round(stop_loss, 6),
            "is_passed": is_passed
        }
    except Exception as e:
        return None