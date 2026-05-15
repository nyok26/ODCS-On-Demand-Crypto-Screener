// Interface untuk satu baris koin
export interface ScreenerData {
  symbol: string;
  price: number;
  rsi: number;
  volume_multiplier: number;
  target_price: number; // BARU
  stop_loss: number;
  is_passed: boolean;
}

// Interface untuk keseluruhan respon dari API
export interface ApiResponse {
  status: string;
  data: ScreenerData[];
}

export interface KlineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface KlineResponse {
  status: string;
  data: KlineData[];
  message?: string;
}