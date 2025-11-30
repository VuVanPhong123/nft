// /src/components/blockchain/TransactionStatus.tsx
'use client';

import { useState, useEffect } from 'react';
import { BlockchainService } from '@/src/services/blockchainService';

interface TransactionStatusProps {
  transactionHash: string;
}

export const TransactionStatus: React.FC<TransactionStatusProps> = ({ transactionHash }) => {
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'failed' | 'unknown'>('unknown');
  const [blockNumber, setBlockNumber] = useState<number | undefined>();

  useEffect(() => {
    const blockchainService = BlockchainService.getInstance();
    const transaction = blockchainService.getTransaction(transactionHash);

    if (transaction) {
      setStatus(transaction.status);
      setBlockNumber(transaction.blockNumber);

      // Nếu transaction đang pending, thiết lập interval để kiểm tra lại
      if (transaction.status === 'pending') {
        const interval = setInterval(() => {
          const updatedTransaction = blockchainService.getTransaction(transactionHash);
          if (updatedTransaction && updatedTransaction.status !== 'pending') {
            setStatus(updatedTransaction.status);
            setBlockNumber(updatedTransaction.blockNumber);
            clearInterval(interval);
          }
        }, 1000);

        return () => clearInterval(interval);
      }
    }
  }, [transactionHash]);

  const getStatusColor = () => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'confirmed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'pending':
        return 'Đang xử lý...';
      case 'confirmed':
        return `Đã xác nhận (Block #${blockNumber})`;
      case 'failed':
        return 'Thất bại';
      default:
        return 'Không tìm thấy';
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
      <span className="text-sm">{getStatusText()}</span>
    </div>
  );
};