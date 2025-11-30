// /src/types/wallet.ts
export interface Wallet {
  address: string;
  balance: number;
  privateKey: string;
  mnemonic?: string;
  name?: string;
}