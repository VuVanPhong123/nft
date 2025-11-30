// /src/types/lottery.ts
export type LotteryStatus = 'open' | 'upcoming' | 'closed';

export interface Lottery {
  id: string;
  operator: string;
  ticketPrice: number;
  deposit: number;
  feePercent: number;
  status: LotteryStatus;
  startTime: number;
  endTime: number;
  totalTickets: number;
  prizePool: number;
  winner: string | null;
  name?: string;
  description?: string;
  prizeDistributed?: boolean; // Thêm trường này để theo dõi đã phân phối giải thưởng chưa
  distributionType?: 'winner' | 'equal'; // Thêm trường này để biết loại phân phối
}