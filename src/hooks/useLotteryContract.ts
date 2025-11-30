// /src/hooks/useLotteryContract.ts
'use client';

import { useState, useCallback } from 'react';
import { LotteryContractService } from '@/src/services/lotteryContractService';
import { Lottery } from '@/src/types/lottery';
import { useAuth } from '@/src/contexts/AuthContext';

export interface TransactionStatus {
  type: 'create' | 'buy' | 'draw' | 'claim' | null;
  hash: string | null;
  status: 'pending' | 'confirmed' | 'error' | null;
  message?: string;
}

export const useLotteryContract = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transactionStatus, setTransactionStatus] = useState<TransactionStatus>({
    type: null,
    hash: null,
    status: null
  });

  const { currentUser, updateBalance } = useAuth();
  const lotteryContractService = LotteryContractService.getInstance();

  // Reset transaction status
  const resetTransactionStatus = useCallback(() => {
    setTransactionStatus({ type: null, hash: null, status: null });
  }, []);

  const createLottery = useCallback(async (
    name: string,
    ticketPrice: number,
    deposit: number,
    feePercent: number,
    startTime: number,
    endTime: number
  ) => {
    if (!currentUser) {
      throw new Error('Please login first');
    }

    setLoading(true);
    setError(null);
    setTransactionStatus({
      type: 'create',
      hash: null,
      status: 'pending',
      message: 'Creating lottery...'
    });

    try {
      // Validate inputs
      if (currentUser.balance < deposit) {
        throw new Error('Insufficient balance for deposit');
      }

      if (startTime >= endTime) {
        throw new Error('End time must be after start time');
      }

      if (ticketPrice <= 0) {
        throw new Error('Ticket price must be greater than 0');
      }

      const txHash = await lotteryContractService.createLottery(
        currentUser.address,
        name,
        ticketPrice,
        deposit,
        feePercent,
        startTime,
        endTime
      );

      // Update transaction status
      setTransactionStatus({
        type: 'create',
        hash: txHash,
        status: 'pending',
        message: 'Waiting for transaction confirmation...'
      });

      // Cập nhật số dư
      updateBalance(currentUser.address, currentUser.balance - deposit);

      // Simulate transaction confirmation (in real app, you'd listen to blockchain events)
      setTimeout(() => {
        setTransactionStatus({
          type: 'create',
          hash: txHash,
          status: 'confirmed',
          message: 'Lottery created successfully!'
        });
      }, 2000);

      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to create lottery';
      setError(errorMessage);
      setTransactionStatus({
        type: 'create',
        hash: null,
        status: 'error',
        message: errorMessage
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser, lotteryContractService, updateBalance]);

  const buyTicket = useCallback(async (lotteryId: string, numbers: number[] = []) => {
    if (!currentUser) {
      throw new Error('Please login first');
    }

    setLoading(true);
    setError(null);
    setTransactionStatus({
      type: 'buy',
      hash: null,
      status: 'pending',
      message: 'Processing ticket purchase...'
    });

    try {
      // Sử dụng service để lấy lottery thay vì localStorage trực tiếp
      const lottery = lotteryContractService.getLottery(lotteryId);
      if (!lottery) {
        throw new Error('Lottery not found');
      }

      console.log('Lottery details:', {
        id: lottery.id,
        status: lottery.status,
        startTime: lottery.startTime,
        endTime: lottery.endTime,
        currentTime: Math.floor(Date.now() / 1000),
        startTimeDate: new Date(lottery.startTime * 1000).toLocaleString(),
        endTimeDate: new Date(lottery.endTime * 1000).toLocaleString(),
        currentTimeDate: new Date().toLocaleString()
      });

      if (currentUser.balance < lottery.ticketPrice) {
        throw new Error('Insufficient balance');
      }

      if (lottery.status !== 'open') {
        throw new Error('Lottery is not open for ticket sales');
      }

      // Kiểm tra thời gian - SỬA: Đảm bảo sử dụng seconds
      const currentTime = Math.floor(Date.now() / 1000);
      console.log(`Time check: ${currentTime} < ${lottery.startTime} = ${currentTime < lottery.startTime}`);
      console.log(`Time check: ${currentTime} > ${lottery.endTime} = ${currentTime > lottery.endTime}`);

      if (currentTime < lottery.startTime) {
        throw new Error(`Lottery starts at: ${new Date(lottery.startTime * 1000).toLocaleString()}`);
      }

      if (currentTime > lottery.endTime) {
        throw new Error(`Lottery ended at: ${new Date(lottery.endTime * 1000).toLocaleString()}`);
      }

      const txHash = await lotteryContractService.buyTicket(
        currentUser.address,
        lotteryId,
        numbers
      );

      // Update transaction status
      setTransactionStatus({
        type: 'buy',
        hash: txHash,
        status: 'pending',
        message: 'Waiting for transaction confirmation...'
      });

      // Cập nhật số dư
      updateBalance(currentUser.address, currentUser.balance - lottery.ticketPrice);

      // Simulate transaction confirmation
      setTimeout(() => {
        setTransactionStatus({
          type: 'buy',
          hash: txHash,
          status: 'confirmed',
          message: 'Ticket purchased successfully!'
        });
      }, 2000);

      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to buy ticket';
      console.error('Buy ticket error:', err);
      setError(errorMessage);
      setTransactionStatus({
        type: 'buy',
        hash: null,
        status: 'error',
        message: errorMessage
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser, lotteryContractService, updateBalance]);

  const drawWinner = useCallback(async (lotteryId: string) => {
    if (!currentUser) {
      throw new Error('Please login first');
    }

    setLoading(true);
    setError(null);
    setTransactionStatus({
      type: 'draw',
      hash: null,
      status: 'pending',
      message: 'Drawing winner...'
    });

    try {
      const lottery = lotteryContractService.getLottery(lotteryId);
      if (!lottery) {
        throw new Error('Lottery not found');
      }

      if (lottery.operator !== currentUser.address) {
        throw new Error('Only operator can draw winner');
      }

      if (lottery.status === 'closed') {
        throw new Error('Winner already drawn');
      }

      const currentTime = Math.floor(Date.now() / 1000);
      if (currentTime < lottery.endTime) {
        throw new Error('End time not reached yet');
      }

      const txHash = await lotteryContractService.drawWinner(
        currentUser.address,
        lotteryId
      );

      // Update transaction status
      setTransactionStatus({
        type: 'draw',
        hash: txHash,
        status: 'pending',
        message: 'Waiting for transaction confirmation...'
      });

      // Simulate transaction confirmation
      setTimeout(() => {
        setTransactionStatus({
          type: 'draw',
          hash: txHash,
          status: 'confirmed',
          message: 'Winner drawn successfully!'
        });
      }, 2000);

      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to draw winner';
      setError(errorMessage);
      setTransactionStatus({
        type: 'draw',
        hash: null,
        status: 'error',
        message: errorMessage
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser, lotteryContractService]);

  const claimPrize = useCallback(async (lotteryId: string) => {
    if (!currentUser) {
      throw new Error('Please login first');
    }

    setLoading(true);
    setError(null);
    setTransactionStatus({
      type: 'claim',
      hash: null,
      status: 'pending',
      message: 'Processing prize claim...'
    });

    try {
      const lottery = lotteryContractService.getLottery(lotteryId);
      if (!lottery) {
        throw new Error('Lottery not found');
      }

      if (lottery.status !== 'closed') {
        throw new Error('Winner not drawn yet');
      }

      if (lottery.winner !== currentUser.address) {
        throw new Error('You are not the winner');
      }

      const txHash = await lotteryContractService.claimPrize(
        currentUser.address,
        lotteryId
      );

      // Update transaction status
      setTransactionStatus({
        type: 'claim',
        hash: txHash,
        status: 'pending',
        message: 'Waiting for transaction confirmation...'
      });

      // Cộng tiền thưởng (giả lập)
      updateBalance(currentUser.address, currentUser.balance + lottery.prizePool);

      // Simulate transaction confirmation
      setTimeout(() => {
        setTransactionStatus({
          type: 'claim',
          hash: txHash,
          status: 'confirmed',
          message: 'Prize claimed successfully!'
        });
      }, 2000);

      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to claim prize';
      setError(errorMessage);
      setTransactionStatus({
        type: 'claim',
        hash: null,
        status: 'error',
        message: errorMessage
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser, lotteryContractService, updateBalance]);

  const getLottery = useCallback(async (lotteryId: string): Promise<Lottery> => {
    console.log('Looking for lottery ID:', lotteryId);
    const allLotteries = lotteryContractService.getLotteries();
    console.log('Available lotteries:', allLotteries.map(l => l.id));

    const lottery = lotteryContractService.getLottery(lotteryId);
    console.log('Found lottery:', lottery);

    if (!lottery) {
      throw new Error(`Lottery not found: ${lotteryId}`);
    }
    return lottery;
  }, [lotteryContractService]);

  const getLotteries = useCallback(async (): Promise<Lottery[]> => {
    return lotteryContractService.getLotteries();
  }, [lotteryContractService]);

  return {
    loading,
    error,
    transactionStatus,
    resetTransactionStatus,
    createLottery,
    buyTicket,
    drawWinner,
    claimPrize,
    getLottery,
    getLotteries
  };
};