import { useState, useEffect } from 'react';
import { fetchScreenerData } from '../services/api';
import type { ScreenerData } from '../types';

export const useScreener = () => {
  const [data, setData] = useState<ScreenerData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchScreenerData();
      if (response.status === 'success') {
        setData(response.data);
      } else {
        setError('Format data dari API tidak sesuai.');
      }
    } catch (err) {
      setError('Backend Python belum menyala atau tidak dapat dihubungi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Jalankan fetch otomatis 1x saat aplikasi pertama kali dibuka
  useEffect(() => {
    loadData();
  }, []);

  return { data, isLoading, error, refetch: loadData };
};