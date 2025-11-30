// src/types/ticket.ts
export interface Ticket {
  tokenId: number;
  lotteryId: string;
  owner: string;
  purchaseDate: number;
  status: 'active' | 'won' | 'lost' | 'claimed';
  winAmount?: number;
  claimed?: boolean;
  // Thêm các trường mới để đồng bộ với hệ thống
  id?: string; // Thêm id để đồng bộ
  numbers?: number[]; // Thêm numbers nếu cần
  purchaseTime?: number; // Alias cho purchaseDate
  isClaimed?: boolean; // Alias cho claimed
}