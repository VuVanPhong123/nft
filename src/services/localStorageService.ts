// /src/services/localStorageService.ts
import { Wallet } from '@/src/types/wallet';
import { Lottery } from '@/src/types/lottery';
import { Ticket } from '@/src/types/ticket';
import { Winner } from '@/src/types/winner';
import { Operator } from '@/src/types/operator';
import { Transaction } from './blockchainService';

export interface AppData {
  wallets: Wallet[];
  currentUser: Wallet | null;
  lotteries: Lottery[];
  tickets: Ticket[];
  transactions: Transaction[];
  blocks: any[];
  operators: Operator[];
}

export class LocalStorageService {
  static getItem<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  static setItem(key: string, value: any) {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  static exportData(): AppData {
    return {
      wallets: this.getItem<Wallet[]>('wallets', []),
      currentUser: this.getItem<Wallet | null>('currentUser', null),
      lotteries: this.getItem<Lottery[]>('lotteries', []),
      tickets: this.getItem<Ticket[]>('tickets', []),
      transactions: this.getItem<Transaction[]>('transactions', []),
      blocks: this.getItem<any[]>('blocks', []),
      operators: this.getItem<Operator[]>('operators', [])
    };
  }

  static importData(data: AppData) {
    Object.entries(data).forEach(([key, value]) => {
      this.setItem(key, value);
    });
  }

  static resetData() {
    const keys = ['wallets', 'currentUser', 'lotteries', 'tickets', 'transactions', 'blocks', 'operators'];
    keys.forEach(key => localStorage.removeItem(key));
  }
}