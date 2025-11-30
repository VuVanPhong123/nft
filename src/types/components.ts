// /src/types/components.ts
export interface PrizePoolDisplayProps {
  currentPool: number;
  deposit: number;
  ticketSales: number;
  operatorFeePercent: number;
  className?: string;
}

export interface CountdownTimerProps {
  endTime: number; // timestamp in seconds
  onEnd?: () => void;
}

export interface WinnerDisplayProps {
  winnerAddress: string;
  prizeAmount: number;
  lotteryId: string;
  onShare?: () => void;
  onViewTicket?: () => void;
}