import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import { fetchKlines } from '../services/api';

interface ChartProps {
  symbol: string;
}

export const LightweightChart = ({ symbol }: ChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Inisialisasi Chart (Hanya berjalan sekali saat komponen dimuat)
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#111827' }, // Sesuai dengan warna tailwind bg-gray-900
        textColor: '#9CA3AF', // text-gray-400
      },
      grid: {
        vertLines: { color: '#374151' }, // border-gray-700
        horzLines: { color: '#374151' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10B981', // green-500
      downColor: '#EF4444', // red-500
      borderVisible: false,
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    // Handle resize otomatis
    const handleResize = () => {
      chart.applyOptions({ width: chartContainerRef.current?.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  // Effect kedua: Fetch data setiap kali props 'symbol' berubah
  useEffect(() => {
    const loadData = async () => {
      if (!symbol || !seriesRef.current) return;
      
      setIsLoading(true);
      try {
        const response = await fetchKlines(symbol);
        if (response.status === 'success' && response.data) {
          // Transform KlineData to CandlestickData format
          const candleData = response.data.map((kline) => ({
            time: Math.floor(kline.time / 1000) as any,
            open: Number(kline.open),
            high: Number(kline.high),
            low: Number(kline.low),
            close: Number(kline.close),
          }));
          seriesRef.current.setData(candleData);
          chartRef.current?.timeScale().fitContent(); // Auto-zoom agar pas
        }
      } catch (error) {
        console.error("Gagal mengambil data chart:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [symbol]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-gray-700">
      {/* Overlay Loading */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm">
          <span className="text-blue-400 font-medium animate-pulse">Memuat Chart {symbol}...</span>
        </div>
      )}
      
      {/* Kontainer Chart */}
      <div ref={chartContainerRef} className="w-full h-[400px]" />
    </div>
  );
};