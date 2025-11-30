// /app/blockchain-explorer/transactions/[txHash]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BlockchainService, Transaction } from '@/src/services/blockchainService';
import { TransactionStatus } from '@/src/components/blockchain/TransactionStatus';
import Link from 'next/link';

export default function TransactionDetailPage() {
  const params = useParams();
  const txHash = params.txHash as string;
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const blockchainService = BlockchainService.getInstance();
    const tx = blockchainService.getTransaction(txHash);
    setTransaction(tx || null); // ← SỬA: Handle undefined case
    setLoading(false);

    // Nếu transaction đang pending, thiết lập interval để cập nhật
    if (tx && tx.status === 'pending') {
      const interval = setInterval(() => {
        const updatedTx = blockchainService.getTransaction(txHash);
        setTransaction(updatedTx || null); // ← SỬA: Handle undefined case
        if (updatedTx && updatedTx.status !== 'pending') {
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [txHash]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!transaction) {
    return <div className="min-h-screen flex items-center justify-center">Transaction not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Link 
          href="/blockchain-explorer"
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← Back to Explorer
        </Link>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Transaction Details</h1>
            
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Transaction Hash:</span>
                <code className="text-sm">{transaction.hash}</code>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Status:</span>
                <TransactionStatus transactionHash={transaction.hash} />
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">From:</span>
                <code className="text-sm">{transaction.from}</code>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">To:</span>
                <code className="text-sm">{transaction.to}</code>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Value:</span>
                <span>{transaction.value} ETH</span>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Gas Used:</span>
                <span>{transaction.gas}</span>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Gas Price:</span>
                <span>{transaction.gasPrice} ETH</span>
              </div>

              {transaction.blockNumber && (
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Block Number:</span>
                  <span className="text-blue-600">{transaction.blockNumber}</span>
                </div>
              )}

              {transaction.blockHash && (
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Block Hash:</span>
                  <code className="text-sm">{transaction.blockHash}</code>
                </div>
              )}

              {transaction.data && (
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Data:</span>
                  <code className="text-sm">{transaction.data}</code>
                </div>
              )}

              <div className="flex justify-between border-b pb-2">
                <span className="font-semibold">Timestamp:</span>
                <span>{new Date(transaction.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}