import axios from 'axios';
import type { ApiResponse, KlineResponse } from '../types';

// Konfigurasi dasar axios yang menembak ke URL lokal Python kita
const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fungsi untuk menarik data dari endpoint /api/scan
export const fetchScreenerData = async (): Promise<ApiResponse> => {
  const response = await apiClient.get<ApiResponse>('/api/scan');
  return response.data;
};

// Fungsi untuk mengambil data klines
export const fetchKlines = async (symbol: string): Promise<KlineResponse> => {
  // Ganti slash (/) dengan encodeURIComponent agar URL tidak rusak (misal BTC/USDT jadi BTC%2FUSDT)
  const encodedSymbol = encodeURIComponent(symbol);
  const response = await apiClient.get<KlineResponse>(`/api/klines?symbol=${encodedSymbol}`);
  return response.data;
};