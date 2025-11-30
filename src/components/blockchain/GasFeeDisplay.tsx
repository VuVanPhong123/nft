// /src/components/blockchain/GasFeeDisplay.tsx
'use client';

import { useState, useEffect } from 'react';

export const GasFeeDisplay: React.FC = () => {
  const [gasPrice, setGasPrice] = useState(0.000000001);

  useEffect(() => {
    // Giả lập biến động gas price
    const interval = setInterval(() => {
      setGasPrice(0.000000001 + Math.random() * 0.000000002);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const estimateGasFee = (gasLimit: number = 21000) => {
    return gasLimit * gasPrice;
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Phí Gas</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Gas Price:</span>
          <span className="text-sm font-medium">{gasPrice.toFixed(9)} ETH</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Phí ước tính (1 giao dịch):</span>
          <span className="text-sm font-medium">{estimateGasFee().toFixed(6)} ETH</span>
        </div>
      </div>
    </div>
  );
};