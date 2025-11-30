// /src/hooks/useBlockchain.ts
'use client';

import { useState, useEffect } from 'react';
import { BlockchainService, Transaction, Block } from '@/src/services/blockchainService';

export const useBlockchain = () => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const blockchainService = BlockchainService.getInstance();
    setBlocks(blockchainService.getAllBlocks());
    setTransactions(blockchainService.getAllTransactions());
    setPendingTransactions(blockchainService.getPendingTransactions());

    const interval = setInterval(() => {
      setBlocks(blockchainService.getAllBlocks());
      setTransactions(blockchainService.getAllTransactions());
      setPendingTransactions(blockchainService.getPendingTransactions());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return {
    blocks,
    transactions,
    pendingTransactions
  };
};