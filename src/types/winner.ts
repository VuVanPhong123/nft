export interface Winner {
  lotteryId: string;
  winnerAddress: string;
  prize: number;
  claimed: boolean;
}