import { Ticket } from '../types/ticket';


export const tickets: Ticket[] = [
  {
    tokenId: 1,
    lotteryId: "1",
    owner: "0xABC...",
    purchaseDate: 1700000000,
    status: "active"
  },
  {
    tokenId: 2,
    lotteryId: "1", 
    owner: "0xABC...",
    purchaseDate: 1700003600,
    status: "active"
  },
  {
    tokenId: 3,
    lotteryId: "2",
    owner: "0xABC...",
    purchaseDate: 1700080000,
    status: "won",
    winAmount: 2.5,
    claimed: false
  }
];