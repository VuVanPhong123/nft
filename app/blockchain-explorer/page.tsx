// /app/blockchain-explorer/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { BlockchainService, Block, Transaction } from '@/src/services/blockchainService';
import Link from 'next/link';

export default function BlockchainExplorerPage() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTab, setSelectedTab] = useState<'blocks' | 'transactions'>('blocks');

  useEffect(() => {
    const blockchainService = BlockchainService.getInstance();
    setBlocks(blockchainService.getAllBlocks().reverse()); // Mới nhất lên đầu
    setTransactions(blockchainService.getAllTransactions().reverse());

    // Cập nhật real-time
    const interval = setInterval(() => {
      setBlocks(blockchainService.getAllBlocks().reverse());
      setTransactions(blockchainService.getAllTransactions().reverse());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Blockchain Explorer</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Blocks</h3>
            <p className="text-2xl font-bold text-blue-600">{blocks.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Transactions</h3>
            <p className="text-2xl font-bold text-green-600">{transactions.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Pending Transactions</h3>
            <p className="text-2xl font-bold text-yellow-600">
              {transactions.filter(tx => tx.status === 'pending').length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b">
            <nav className="flex">
              <button
                onClick={() => setSelectedTab('blocks')}
                className={`px-6 py-3 text-sm font-medium ${
                  selectedTab === 'blocks'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Blocks
              </button>
              <button
                onClick={() => setSelectedTab('transactions')}
                className={`px-6 py-3 text-sm font-medium ${
                  selectedTab === 'transactions'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Transactions
              </button>
            </nav>
          </div>

          <div className="p-6">
            {selectedTab === 'blocks' ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Latest Blocks</h2>
                {blocks.map((block) => (
                  <div key={block.number} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold">Block #{block.number}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(block.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          Hash: {formatHash(block.hash)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Transactions: {block.transactions.length}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-green-600">Confirmed</div>
                        <div className="text-xs text-gray-500">Nonce: {block.nonce}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Latest Transactions</h2>
                {transactions.map((transaction) => (
                  <div key={transaction.hash} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Link 
                            href={`/blockchain-explorer/transactions/${transaction.hash}`}
                            className="font-mono text-sm text-blue-600 hover:underline"
                          >
                            {formatHash(transaction.hash)}
                          </Link>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            transaction.status === 'confirmed' 
                              ? 'bg-green-100 text-green-800'
                              : transaction.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {transaction.status}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          From: {formatAddress(transaction.from)}
                        </div>
                        <div className="text-sm text-gray-600">
                          To: {formatAddress(transaction.to)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Value: {transaction.value} ETH
                        </div>
                        {transaction.data && (
                          <div className="text-sm text-gray-600">
                            Data: {transaction.data}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        {transaction.blockNumber && (
                          <div className="text-sm text-gray-600">
                            Block #{transaction.blockNumber}
                          </div>
                        )}
                        <div className="text-xs text-gray-500">
                          {new Date(transaction.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}