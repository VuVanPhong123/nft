'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Lottery } from '../types/lottery';
import { Ticket } from '../types/ticket';

interface AppContextType {
  user: {
    address: string;
    isOperator: boolean;
  } | null;
  isConnected: boolean;
  connectWallet: () => void;
  disconnectWallet: () => void;
  userTickets: Ticket[];
  refreshTickets: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ address: string; isOperator: boolean } | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [userTickets, setUserTickets] = useState<Ticket[]>([]);

  const connectWallet = () => {
    // Mock wallet connection
    const mockUser = {
      address: '0x742d35Cc6634C0532925a3b8Df59A0BE79C7317f',
      isOperator: true
    };
    setUser(mockUser);
    setIsConnected(true);
    
    // Load user tickets
    refreshTickets();
  };

  const disconnectWallet = () => {
    setUser(null);
    setIsConnected(false);
    setUserTickets([]);
  };

  const refreshTickets = () => {
    // Mock: Load tickets from API/local storage
    const mockTickets: Ticket[] = [
      {
        tokenId: 1,
        lotteryId: "1",
        owner: '0x742d35Cc6634C0532925a3b8Df59A0BE79C7317f',
        purchaseDate: Date.now() / 1000,
        status: 'active'
      },
      {
        tokenId: 2,
        lotteryId: "2",
        owner: '0x742d35Cc6634C0532925a3b8Df59A0BE79C7317f',
        purchaseDate: Date.now() / 1000 - 86400,
        status: 'won',
        winAmount: 2.5,
        claimed: false
      }
    ];
    setUserTickets(mockTickets);
  };

  return (
    <AppContext.Provider value={{
      user,
      isConnected,
      connectWallet,
      disconnectWallet,
      userTickets,
      refreshTickets
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};