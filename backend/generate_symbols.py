import ccxt
import json

print("Menghubungkan ke Binance untuk mengambil daftar koin...")

# Inisialisasi exchange
exchange = ccxt.binance()

try:
    # Mengambil semua data pasar yang ada di Binance
    markets = exchange.load_markets()
    
    usdt_pairs = []
    
    # Filter hanya koin yang berpasangan dengan USDT dan statusnya sedang aktif
    for symbol, market in markets.items():
        if symbol.endswith('/USDT') and market.get('active', True):
            usdt_pairs.append(symbol)
            
    # Menyimpan daftar ke dalam file symbols.json
    with open("symbols.json", "w") as file:
        json.dump({"symbols": usdt_pairs}, file, indent=4)
        
    print(f"Sukses! Berhasil menyimpan {len(usdt_pairs)} koin ke dalam symbols.json.")

except Exception as e:
    print(f"Terjadi kesalahan: {e}")