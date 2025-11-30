// /src/hooks/useLottery.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Lottery } from '@/src/types/lottery';
import { useLotteryContract } from './useLotteryContract';

export const useLottery = (lotteryId?: string) => {
  const [lottery, setLottery] = useState<Lottery | null>(null);
  const [lotteries, setLotteries] = useState<Lottery[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getLottery, getLotteries } = useLotteryContract();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (lotteryId) {
        console.log('useLottery: loading lottery with id:', lotteryId);
        const lotteryData = await getLottery(lotteryId);
        console.log('useLottery: lotteryData loaded:', lotteryData);
        setLottery(lotteryData);
      } else {
        console.log('useLottery: loading all lotteries');
        const lotteriesData = await getLotteries();
        console.log('useLottery: lotteriesData loaded:', lotteriesData);
        setLotteries(lotteriesData);
      }
    } catch (err: any) {
      console.error('useLottery: error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [lotteryId, getLottery, getLotteries]);

  useEffect(() => {
    console.log('useLottery: useEffect running');
    loadData();
  }, [loadData]);

  const refresh = useCallback(() => {
    loadData();
  }, [loadData]);

  return {
    lottery,
    lotteries,
    loading,
    error,
    refresh
  };
};