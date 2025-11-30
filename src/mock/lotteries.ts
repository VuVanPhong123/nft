import { Lottery } from '../types/lottery';

export const lotteries: Lottery[] = [
  {
    id: "1",
    operator: "0x1234567890abcdef1234567890abcdef12345678",
    ticketPrice: 0.01,
    deposit: 1,
    feePercent: 5,
    status: "open",
    startTime: Math.floor(Date.now() / 1000) - 86400, // 1 ngày trước
    endTime: Math.floor(Date.now() / 1000) + 86400,   // 1 ngày nữa
    totalTickets: 120,
    prizePool: 2.2,
    winner: null,
    name: "Mega Jackpot",
    description: "Giải thưởng lớn nhất tuần"
  },
  {
    id: "2",
    operator: "0x1234567890abcdef1234567890abcdef12345678",
    ticketPrice: 0.02,
    deposit: 2,
    feePercent: 10,
    status: "upcoming",
    startTime: Math.floor(Date.now() / 1000) + 86400,
    endTime: Math.floor(Date.now() / 1000) + 172800,
    totalTickets: 0,
    prizePool: 2,
    winner: null,
    name: "Weekend Special"
  },
  {
    id: "3",
    operator: "0xabcdef1234567890abcdef1234567890abcdef12",
    ticketPrice: 0.05,
    deposit: 5,
    feePercent: 15,
    status: "closed",
    startTime: Math.floor(Date.now() / 1000) - 172800,
    endTime: Math.floor(Date.now() / 1000) - 86400,
    totalTickets: 200,
    prizePool: 10,
    winner: "0xwinner1234567890abcdef1234567890abcdef12",
    name: "Grand Prize"
  }
];