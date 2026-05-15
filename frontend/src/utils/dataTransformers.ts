export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6, // Penting untuk koin murah seperti RENDER atau XRP
  }).format(price);
};

export const getStatusColor = (isPassed: boolean): string => {
  return isPassed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400';
};