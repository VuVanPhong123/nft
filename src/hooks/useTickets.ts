// src/hooks/useTickets.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { Ticket } from '@/src/types/ticket'; // Import từ types

export const useTickets = (lotteryId?: string) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const loadTickets = useCallback(async () => {
    if (!currentUser) {
      setTickets([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const storedTickets = localStorage.getItem('tickets');
      const allTickets: Ticket[] = storedTickets ? JSON.parse(storedTickets) : [];
      
      let userTickets = allTickets.filter(ticket => ticket.owner === currentUser.address);
      
      if (lotteryId) {
        userTickets = userTickets.filter(ticket => ticket.lotteryId === lotteryId);
      }
      
      setTickets(userTickets);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser, lotteryId]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  return {
    tickets,
    loading,
    error,
    refresh: loadTickets
  };
};