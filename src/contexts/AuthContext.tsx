'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { WalletService } from '../services/walletService';

interface Wallet {
  address: string;
  privateKey: string;
  balance: number;
  isOperator: boolean;
  createdAt: number;
}

interface AuthContextType {
  currentUser: Wallet | null;
  isAuthenticated: boolean;
  login: (privateKey: string) => boolean;
  register: () => Wallet;
  logout: () => void;
  updateBalance: (address: string, newBalance: number) => void;
  refreshWallets: () => void;
  refreshBalance: () => void; // Thêm hàm refreshBalance
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Wallet | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);

  // Hàm load dữ liệu
  const loadData = () => {
    try {
      const savedWallets = localStorage.getItem('wallets');
      const savedCurrentUser = localStorage.getItem('currentUser');

      if (savedWallets) {
        const parsedWallets = JSON.parse(savedWallets);
        console.log('Loading wallets from localStorage:', parsedWallets);
        setWallets(parsedWallets);
      }

      if (savedCurrentUser) {
        const parsedUser = JSON.parse(savedCurrentUser);
        console.log('Loading currentUser from localStorage:', parsedUser);
        setCurrentUser(parsedUser);
      }
    } catch (error) {
      console.error('Error loading auth data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const login = (privateKey: string): boolean => {
    console.log('Login attempt with privateKey:', privateKey);
    console.log('Available wallets:', wallets);
    
    // Kiểm tra trong state trước
    let wallet = wallets.find(w => w.privateKey === privateKey);
    
    // Nếu không tìm thấy, thử load từ localStorage
    if (!wallet) {
      console.log('Wallet not found in state, checking localStorage...');
      const savedWallets = localStorage.getItem('wallets');
      if (savedWallets) {
        const parsedWallets = JSON.parse(savedWallets);
        wallet = parsedWallets.find((w: Wallet) => w.privateKey === privateKey);
        if (wallet) {
          console.log('Found wallet in localStorage:', wallet);
          setWallets(parsedWallets); // Cập nhật state
        }
      }
    }

    if (wallet) {
      console.log('Setting current user:', wallet);
      setCurrentUser(wallet);
      localStorage.setItem('currentUser', JSON.stringify(wallet));
      return true;
    }
    
    console.log('Login failed: wallet not found');
    return false;
  };

  const register = (): Wallet => {
    const newWallet = WalletService.generateWallet();
    console.log('Registering new wallet:', newWallet);

    const updatedWallets = [...wallets, newWallet];
    setWallets(updatedWallets);
    localStorage.setItem('wallets', JSON.stringify(updatedWallets));

    setCurrentUser(newWallet);
    localStorage.setItem('currentUser', JSON.stringify(newWallet));

    return newWallet;
  };

  const logout = () => {
    console.log('Logging out');
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const updateBalance = (address: string, newBalance: number) => {
    console.log(`Updating balance for ${address}: ${newBalance}`);
    
    const updatedWallets = wallets.map(wallet => 
      wallet.address === address ? { ...wallet, balance: newBalance } : wallet
    );
    
    setWallets(updatedWallets);
    localStorage.setItem('wallets', JSON.stringify(updatedWallets));

    if (currentUser && currentUser.address === address) {
      const updatedUser = { ...currentUser, balance: newBalance };
      setCurrentUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const refreshWallets = () => {
    console.log('Refreshing wallets data');
    loadData();
  };

  // Thêm hàm refreshBalance
  const refreshBalance = () => {
    console.log('Refreshing balance data');
    loadData();
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated: !!currentUser,
      login,
      register,
      logout,
      updateBalance,
      refreshWallets,
      refreshBalance // Thêm vào context
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};