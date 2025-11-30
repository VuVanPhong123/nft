// /src/services/walletService.ts
export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: number;
  gas: number;
  gasPrice: number;
  nonce: number;
  data?: string;
  blockHash?: string;
  blockNumber?: number;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
}

export class WalletService {
  static generateWallet() {
    // Tạo private key dài hơn để đảm bảo tính duy nhất
    const privateKey = `pk_${Math.random().toString(36).substr(2, 20)}_${Date.now().toString(36)}`;
    
    return {
      address: `0x${Math.random().toString(16).substr(2, 40)}`,
      privateKey: privateKey,
      balance: 10,
      isOperator: false,
      createdAt: Date.now()
    };
  }

  static importWallet(privateKey: string) {
    // Tạo address từ private key để đảm bảo consistency
    const address = `0x${Buffer.from(privateKey).toString('hex').substr(0, 40).padEnd(40, '0')}`;
    
    return {
      address: address,
      privateKey,
      balance: 10,
      isOperator: privateKey.includes('operator'), // Auto-detect operator
      createdAt: Date.now()
    };
  }

  static signTransaction(transaction: Partial<Transaction>, privateKey: string) {
    return {
      ...transaction,
      hash: `0x${Math.random().toString(16).substr(2, 64)}`,
      status: 'pending' as const
    };
  }

  static validatePrivateKey(privateKey: string): boolean {
    // SỬA LẠI: Luôn trả về boolean
    return !!(privateKey && privateKey.length >= 10);
  }

  // Thêm hàm để tìm wallet bằng privateKey
  static findWalletByPrivateKey(privateKey: string): any {
    try {
      const savedWallets = localStorage.getItem('wallets');
      if (savedWallets) {
        const wallets = JSON.parse(savedWallets);
        return wallets.find((w: any) => w.privateKey === privateKey);
      }
    } catch (error) {
      console.error('Error finding wallet:', error);
    }
    return null;
  }
}