import { useState, useEffect } from 'react';
import { useScreener } from '../hooks/useScreener';
import { screenerColumns } from '../config/columns';
import { formatPrice, getStatusColor } from '../utils/dataTransformers';
import { RefreshCw, Activity, LineChart, Filter, Play, Pause } from 'lucide-react';
import { LightweightChart } from '../components/LightweightChart';

export const ScreenerDashboard = () => {
    const { data, isLoading, error, refetch } = useScreener();

    // State UI
    const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
    const [showOnlyBuy, setShowOnlyBuy] = useState<boolean>(false);
    const [isAutoRefresh, setIsAutoRefresh] = useState<boolean>(false);

    // Auto-select koin pertama saat data dimuat (jika belum ada yang dipilih)
    useEffect(() => {
        if (data.length > 0 && !selectedSymbol) {
            setSelectedSymbol(data[0].symbol);
        }
    }, [data, selectedSymbol]);

    // Logika Auto-Refresh setiap 30 detik
    useEffect(() => {
        let intervalId: ReturnType<typeof setInterval>;
        if (isAutoRefresh) {
            intervalId = setInterval(() => {
                refetch();
            }, 30000); // 30.000 ms = 30 detik
        }
        return () => clearInterval(intervalId); // Bersihkan interval saat komponen mati atau toggle dimatikan
    }, [isAutoRefresh, refetch]);

    // Logika Filter Data
    const filteredData = (showOnlyBuy
        ? data.filter(row => row.is_passed === true)
        : data).sort((a, b) => {
            // Prioritaskan status BUY (is_passed: true)
            if (a.is_passed === b.is_passed) {
                // Jika status sama, urutkan berdasarkan Volume Anomali tertinggi
                return b.volume_multiplier - a.volume_multiplier;
            }
            return a.is_passed ? -1 : 1;
        });

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
            {/* Header Section */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Activity className="text-blue-500" />
                        Algo Screener
                    </h1>
                    <p className="text-gray-400 mt-1 text-sm">Volume-Backed Momentum System (Scalping 5m)</p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                    {/* Toggle Auto Refresh */}
                    <button
                        onClick={() => setIsAutoRefresh(!isAutoRefresh)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors border ${isAutoRefresh
                                ? 'bg-green-600/20 text-green-400 border-green-500/50 hover:bg-green-600/30'
                                : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'
                            }`}
                    >
                        {isAutoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {isAutoRefresh ? 'Auto-Scan On' : 'Auto-Scan Off'}
                    </button>

                    {/* Manual Refresh Button */}
                    <button
                        onClick={refetch}
                        disabled={isLoading || isAutoRefresh}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Scan Now
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg mb-6">
                    {error}
                </div>
            )}

            {/* Main Grid Layout (Master-Detail) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* KIRI: Tabel Data (Master) */}
                <div className="col-span-1 bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-xl flex flex-col h-[600px]">
                    <div className="p-4 border-b border-gray-700 bg-gray-900/50 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <h2 className="font-semibold text-gray-200">Market Scanner</h2>
                            <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">
                                {filteredData.length} Pairs
                            </span>
                        </div>

                        {/* Toggle Filter BUY Only */}
                        <button
                            onClick={() => setShowOnlyBuy(!showOnlyBuy)}
                            className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded transition-colors ${showOnlyBuy ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400 hover:text-white'
                                }`}
                        >
                            <Filter className="w-3 h-3" />
                            BUY Only
                        </button>
                    </div>

                    <div className="overflow-y-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-gray-800 border-b border-gray-700 shadow-sm z-10">
                                <tr>
                                    {screenerColumns.map((col) => (
                                        <th key={col.key} className="p-3 text-xs font-semibold text-gray-400 tracking-wider">
                                            {col.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700/50">
                                {isLoading && data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-500">
                                            Memuat data dari server...
                                        </td>
                                    </tr>
                                ) : filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-500">
                                            Tidak ada sinyal BUY saat ini.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((row) => {
                                        const isSelected = selectedSymbol === row.symbol;
                                        return (
                                            <tr
                                                key={row.symbol}
                                                onClick={() => setSelectedSymbol(row.symbol)}
                                                className={`transition-colors cursor-pointer ${isSelected ? 'bg-blue-900/30 border-l-4 border-blue-500' : 'hover:bg-gray-700/30 border-l-4 border-transparent'
                                                    }`}
                                            >
                                                <td className="p-3 font-medium text-white">{row.symbol}</td>
                                                <td className="p-3 text-gray-300">{formatPrice(row.price)}</td>
                                                <td className="p-3 text-gray-300">{row.rsi}</td>
                                                <td className="p-3">
                                                    <span className="font-mono text-sm">{row.volume_multiplier}x</span>
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${getStatusColor(row.is_passed)}`}>
                                                        {row.is_passed ? 'BUY' : 'WAIT'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* KANAN: Chart & Insight (Detail) */}
                <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">

                    <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-xl">
                        <div className="flex items-center gap-2 mb-4">
                            <LineChart className="text-gray-400 w-5 h-5" />
                            <h2 className="font-semibold text-xl text-white">
                                {selectedSymbol ? `${selectedSymbol} - 5m Chart` : 'Select a pair'}
                            </h2>
                        </div>

                        {selectedSymbol ? (
                            <LightweightChart symbol={selectedSymbol} />
                        ) : (
                            <div className="w-full h-[400px] flex items-center justify-center border border-dashed border-gray-600 rounded-lg text-gray-500">
                                Pilih koin di tabel
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-xl flex-1">
                        <h3 className="text-sm font-semibold text-gray-400 mb-4 border-b border-gray-700 pb-2">
                            Trading Plan (Scalping 5m): {selectedSymbol || '-'}
                        </h3>

                        {selectedSymbol && data.find(d => d.symbol === selectedSymbol) ? (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700 text-center">
                                    <p className="text-xs text-gray-400 mb-1">Target Profit (TP)</p>
                                    <p className="text-lg font-bold text-green-400">
                                        {formatPrice(data.find(d => d.symbol === selectedSymbol)!.target_price)}
                                    </p>
                                    <p className="text-[10px] text-green-500/70">Dynamic ATR x2.0</p>
                                </div>

                                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700 text-center">
                                    <p className="text-xs text-gray-400 mb-1">Stop Loss (SL)</p>
                                    <p className="text-lg font-bold text-red-400">
                                        {formatPrice(data.find(d => d.symbol === selectedSymbol)!.stop_loss)}
                                    </p>
                                    <p className="text-[10px] text-red-500/70">Dynamic ATR x1.5</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm italic">Pilih koin untuk melihat estimasi target harga.</p>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};