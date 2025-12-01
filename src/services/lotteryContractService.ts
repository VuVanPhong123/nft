// /src/services/lotteryContractService.ts
import { BlockchainService, Transaction } from './blockchainService';
import { LocalStorageService } from './localStorageService';
import { Lottery, LotteryStatus } from '@/src/types/lottery';
import { Ticket } from '@/src/types/ticket';
import { Winner } from '@/src/types/winner';
import { Operator } from '@/src/types/operator';
import { Wallet } from '@/src/types/wallet';

export class LotteryContractService {
  private blockchainService: BlockchainService;
  private static instance: LotteryContractService;

  private constructor() {
    this.blockchainService = BlockchainService.getInstance();
  }

  public static getInstance(): LotteryContractService {
    if (!LotteryContractService.instance) {
      LotteryContractService.instance = new LotteryContractService();
    }
    return LotteryContractService.instance;
  }

  // Hàm helper để cập nhật trạng thái lottery dựa trên thời gian
  private updateLotteryStatus(lottery: Lottery): Lottery {
    const currentTime = Math.floor(Date.now() / 1000);
    let newStatus = lottery.status;

    if (lottery.status === 'upcoming' && currentTime >= lottery.startTime) {
      newStatus = 'open';
    } else if (lottery.status === 'open' && currentTime > lottery.endTime) {
      newStatus = 'closed';
      // Tự động draw winner khi lottery kết thúc
      if (!lottery.prizeDistributed) {
        this.autoDrawWinner(lottery);
      }
    }

    // Chỉ cập nhật nếu trạng thái thay đổi
    if (newStatus !== lottery.status) {
      console.log(`Updating lottery ${lottery.id} status from ${lottery.status} to ${newStatus}`);
      lottery.status = newStatus;
    }

    return lottery;
  }

  // Tự động draw winner khi lottery kết thúc
  // Trong /src/services/lotteryContractService.ts
  private autoDrawWinner(lottery: Lottery): void {
    if (lottery.prizeDistributed) return;

    const tickets = LocalStorageService.getItem<Ticket[]>('tickets', []);
    const lotteryTickets = tickets.filter((t: Ticket) => t.lotteryId === lottery.id);

    if (lotteryTickets.length === 0) {
      console.log(`No tickets for lottery ${lottery.id}, no winner to draw`);
      lottery.prizeDistributed = true;
      return;
    }

    // HARD CODE: Tìm vé có numbers là [1,2,3,4,5,6]
    const hardCodeWinningTicket = lotteryTickets.find(ticket =>
      ticket.numbers &&
      JSON.stringify(ticket.numbers) === JSON.stringify([1, 2, 3, 4, 5, 6])
    );

    let winningTicket: Ticket | undefined;

    if (hardCodeWinningTicket) {
      // Nếu tìm thấy vé có số [1,2,3,4,5,6], vé đó thắng
      winningTicket = hardCodeWinningTicket;
      console.log(`Hard code winning ticket found for lottery ${lottery.id}: ${winningTicket.owner}`);
    } else {
      // Nếu không có vé [1,2,3,4,5,6], dùng logic cũ
      const hasWinner = Math.random() > 0.5;

      if (hasWinner) {
        // Chọn ngẫu nhiên một người thắng
        const randomIndex = Math.floor(Math.random() * lotteryTickets.length);
        winningTicket = lotteryTickets[randomIndex];
        console.log(`Random winner drawn for lottery ${lottery.id}: ${winningTicket.owner}`);
      }
    }

    if (winningTicket) {
      // Có người trúng - người đó nhận toàn bộ giải thưởng
      lottery.winner = winningTicket.owner;
      lottery.distributionType = 'winner';

      // Cập nhật trạng thái vé thắng
      winningTicket.status = 'won';
      winningTicket.winAmount = lottery.prizePool;

      // Cập nhật các vé khác thành thua
      lotteryTickets.forEach(ticket => {
        if (ticket.tokenId !== winningTicket.tokenId) {
          ticket.status = 'lost';
          ticket.winAmount = 0;
        }
      });

      // Phân phối giải thưởng cho người thắng
      this.distributePrizeToWinner(lottery, winningTicket.owner);

      // Lưu thông tin winner
      this.saveWinnerInfo(lottery, winningTicket.owner);
    } else {
      // Không có người trúng - chia đều giải thưởng cho tất cả người tham gia
      console.log(`No winner for lottery ${lottery.id}, distributing prize equally among participants`);
      lottery.distributionType = 'equal';

      // Cập nhật trạng thái tất cả vé thành thua
      lotteryTickets.forEach(ticket => {
        ticket.status = 'lost';
        ticket.winAmount = 0;
      });

      // Chia đều giải thưởng
      this.distributePrizeEqually(lottery, lotteryTickets);
    }

    lottery.prizeDistributed = true;
    LocalStorageService.setItem('tickets', tickets);
  }

  // Lưu thông tin winner
  private saveWinnerInfo(lottery: Lottery, winnerAddress: string): void {
    const winners = LocalStorageService.getItem<Winner[]>('winners', []);
    const newWinner: Winner = {
      lotteryId: lottery.id,
      winnerAddress: winnerAddress,
      prize: lottery.prizePool,
      claimed: false
    };

    winners.push(newWinner);
    LocalStorageService.setItem('winners', winners);
  }

  // Phân phối giải thưởng cho người thắng
  private distributePrizeToWinner(lottery: Lottery, winnerAddress: string): void {
    const wallets = LocalStorageService.getItem<Wallet[]>('wallets', []);
    const updatedWallets = [...wallets];

    // Tìm ví của người thắng
    const winnerWalletIndex = updatedWallets.findIndex(w => w.address === winnerAddress);
    if (winnerWalletIndex !== -1) {
      updatedWallets[winnerWalletIndex].balance += lottery.prizePool;
      console.log(`Added ${lottery.prizePool} ETH to winner ${winnerAddress}`);
    }

    LocalStorageService.setItem('wallets', updatedWallets);

    // Cập nhật currentUser nếu đang là người thắng
    const currentUser = LocalStorageService.getItem<Wallet | null>('currentUser', null);
    if (currentUser && currentUser.address === winnerAddress) {
      currentUser.balance += lottery.prizePool;
      LocalStorageService.setItem('currentUser', currentUser);
    }
  }

  // Chia đều giải thưởng cho tất cả người tham gia
  private distributePrizeEqually(lottery: Lottery, tickets: Ticket[]): void {
    if (tickets.length === 0) return;

    const prizePerTicket = lottery.prizePool / tickets.length;
    const wallets = LocalStorageService.getItem<Wallet[]>('wallets', []);
    const updatedWallets = [...wallets];

    // Tạo map để theo dõi số tiền mỗi người nhận được (tránh trùng lặp nếu một người có nhiều vé)
    const userPrizes = new Map<string, number>();

    tickets.forEach(ticket => {
      const currentPrize = userPrizes.get(ticket.owner) || 0;
      userPrizes.set(ticket.owner, currentPrize + prizePerTicket);
    });

    // Cập nhật số dư cho từng người
    userPrizes.forEach((prize, userAddress) => {
      const walletIndex = updatedWallets.findIndex(w => w.address === userAddress);
      if (walletIndex !== -1) {
        updatedWallets[walletIndex].balance += prize;
        console.log(`Added ${prize} ETH to participant ${userAddress}`);
      }
    });

    LocalStorageService.setItem('wallets', updatedWallets);

    // Cập nhật currentUser nếu có tham gia
    const currentUser = LocalStorageService.getItem<Wallet | null>('currentUser', null);
    if (currentUser && userPrizes.has(currentUser.address)) {
      currentUser.balance += userPrizes.get(currentUser.address)!;
      LocalStorageService.setItem('currentUser', currentUser);
    }
  }

  // Cập nhật tất cả lotteries và lưu vào localStorage
  private updateAllLotteriesStatus(): void {
    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    let updated = false;

    const updatedLotteries = lotteries.map(lottery => {
      const originalStatus = lottery.status;
      const updatedLottery = this.updateLotteryStatus(lottery);
      if (originalStatus !== updatedLottery.status) {
        updated = true;
      }
      return updatedLottery;
    });

    if (updated) {
      LocalStorageService.setItem('lotteries', updatedLotteries);
    }
  }

  public async createLottery(
    from: string,
    name: string,
    ticketPrice: number,
    deposit: number,
    feePercent: number,
    startTime: number,
    endTime: number
  ): Promise<string> {
    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);

    const currentTimeInSeconds = Math.floor(Date.now() / 1000);

    const newLottery: Lottery = {
      id: `lottery_${Date.now()}`,
      operator: from,
      ticketPrice,
      deposit,
      feePercent,
      status: startTime <= currentTimeInSeconds ? 'open' : 'upcoming',
      startTime,
      endTime,
      totalTickets: 0,
      prizePool: deposit,
      winner: null,
      name,
      description: '',
      prizeDistributed: false,
      distributionType: undefined
    };

    lotteries.push(newLottery);
    LocalStorageService.setItem('lotteries', lotteries);

    // Cập nhật thông tin operator
    this.updateOperatorStats(from, deposit, 0);

    const transaction: Omit<Transaction, 'hash' | 'status' | 'timestamp'> = {
      from,
      to: '0x0000000000000000000000000000000000000000',
      value: deposit,
      gas: 21000,
      gasPrice: 0.000000001,
      nonce: Math.floor(Math.random() * 10000),
      data: `CreateLottery: ${name}`
    };

    return await this.blockchainService.addTransaction(transaction);
  }

  // Cập nhật thống kê operator
  // SỬA LẠI HÀM updateOperatorStats
  private updateOperatorStats(operatorAddress: string, deposit: number, feeEarned: number): void {
    const operators = LocalStorageService.getItem<Operator[]>('operators', []);
    let operator = operators.find(op => op.address === operatorAddress);

    if (!operator) {
      operator = {
        address: operatorAddress,
        name: `Operator ${operatorAddress.slice(0, 6)}...`,
        totalLottery: 0,
        totalRevenue: 0,
        totalFeeEarned: 0
      };
      operators.push(operator);
    }

    // 👉 CHỈ TĂNG totalLottery KHI CÓ DEPOSIT (tạo lottery mới)
    if (deposit > 0) {
      operator.totalLottery += 1;
      operator.totalRevenue += deposit;
    }

    // 👉 LUÔN CỘNG FEE EARNED
    operator.totalFeeEarned += feeEarned;

    console.log(`💰 Operator ${operatorAddress} received fee: ${feeEarned}, total: ${operator.totalFeeEarned}`); // Debug log

    LocalStorageService.setItem('operators', operators);
  }

  public async buyTicket(
    from: string,
    lotteryId: string,
    numbers: number[] = []
  ): Promise<string> {
    // Cập nhật trạng thái của tất cả lotteries trước khi mua vé
    this.updateAllLotteriesStatus();

    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    const lottery = lotteries.find((l: Lottery) => l.id === lotteryId);

    if (!lottery) {
      throw new Error('Lottery not found');
    }

    if (lottery.status !== 'open') {
      throw new Error('Lottery is not open for ticket sales');
    }

    const currentTime = Math.floor(Date.now() / 1000);

    if (currentTime < lottery.startTime) {
      throw new Error(`Lottery has not started yet. Starts at: ${new Date(lottery.startTime * 1000).toLocaleString()}`);
    }

    if (currentTime > lottery.endTime) {
      throw new Error(`Lottery has already ended. Ended at: ${new Date(lottery.endTime * 1000).toLocaleString()}`);
    }

    // Cập nhật lottery
    lottery.totalTickets++;

    const ticketRevenue = lottery.ticketPrice;
    const operatorFee = ticketRevenue * (lottery.feePercent / 100);
    const netTicketRevenue = ticketRevenue - operatorFee;
    lottery.prizePool += netTicketRevenue;

    // Cập nhật phí cho operator
    this.updateOperatorStats(lottery.operator, 0, operatorFee);
    this.addOperatorFeeToBalance(lottery.operator, operatorFee);
    LocalStorageService.setItem('lotteries', lotteries);

    // Tạo ticket
    const tickets = LocalStorageService.getItem<Ticket[]>('tickets', []);
    const newTicket: Ticket = {
      tokenId: Date.now(),
      lotteryId,
      owner: from,
      purchaseDate: Math.floor(Date.now() / 1000),
      status: 'active',
      claimed: false,
      numbers: numbers, // Đảm bảo lưu numbers
      purchaseTime: Math.floor(Date.now() / 1000),
      isClaimed: false
    };
    tickets.push(newTicket);
    LocalStorageService.setItem('tickets', tickets);

    const transaction: Omit<Transaction, 'hash' | 'status' | 'timestamp'> = {
      from,
      to: lottery.operator,
      value: lottery.ticketPrice,
      gas: 21000,
      gasPrice: 0.000000001,
      nonce: Math.floor(Math.random() * 10000),
      data: `BuyTicket: ${lotteryId}`
    };

    return await this.blockchainService.addTransaction(transaction);
  }

  public async drawWinner(
    from: string,
    lotteryId: string
  ): Promise<string> {
    // Cập nhật trạng thái của tất cả lotteries trước khi rút thăm
    this.updateAllLotteriesStatus();

    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    const lottery = lotteries.find((l: Lottery) => l.id === lotteryId);

    if (!lottery) {
      throw new Error('Lottery not found');
    }

    if (lottery.operator !== from) {
      throw new Error('Only operator can draw winner');
    }

    if (lottery.status === 'closed') {
      throw new Error('Winner already drawn');
    }

    const currentTime = Math.floor(Date.now() / 1000);
    if (currentTime < lottery.endTime) {
      throw new Error(`End time not reached. Ends at: ${new Date(lottery.endTime * 1000).toLocaleString()}`);
    }

    // Thực hiện draw winner manual (luôn có người thắng)
    const tickets = LocalStorageService.getItem<Ticket[]>('tickets', []);
    const lotteryTickets = tickets.filter((t: Ticket) => t.lotteryId === lotteryId);

    if (lotteryTickets.length === 0) {
      throw new Error('No tickets to draw winner from');
    }

    // Chọn ngẫu nhiên một người thắng
    const randomIndex = Math.floor(Math.random() * lotteryTickets.length);
    const winningTicket = lotteryTickets[randomIndex];
    lottery.winner = winningTicket.owner;
    lottery.status = 'closed';
    lottery.distributionType = 'winner';
    lottery.prizeDistributed = true;

    // Cập nhật trạng thái vé
    winningTicket.status = 'won';
    winningTicket.winAmount = lottery.prizePool;

    lotteryTickets.forEach(ticket => {
      if (ticket.tokenId !== winningTicket.tokenId) {
        ticket.status = 'lost';
        ticket.winAmount = 0;
      }
    });

    // Phân phối giải thưởng
    this.distributePrizeToWinner(lottery, lottery.winner);
    this.saveWinnerInfo(lottery, lottery.winner);

    LocalStorageService.setItem('lotteries', lotteries);
    LocalStorageService.setItem('tickets', tickets);

    const transaction: Omit<Transaction, 'hash' | 'status' | 'timestamp'> = {
      from,
      to: '0x0000000000000000000000000000000000000000',
      value: 0,
      gas: 21000,
      gasPrice: 0.000000001,
      nonce: Math.floor(Math.random() * 10000),
      data: `DrawWinner: ${lotteryId}`
    };

    return await this.blockchainService.addTransaction(transaction);
  }

  public async claimPrize(
    from: string,
    lotteryId: string
  ): Promise<string> {
    // Cập nhật trạng thái của tất cả lotteries trước khi nhận thưởng
    this.updateAllLotteriesStatus();

    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    const lottery = lotteries.find((l: Lottery) => l.id === lotteryId);

    if (!lottery) {
      throw new Error('Lottery not found');
    }

    if (lottery.status !== 'closed') {
      throw new Error('Winner not drawn yet');
    }

    if (lottery.winner !== from) {
      throw new Error('You are not the winner');
    }

    // Cập nhật trạng thái ticket thành claimed
    const tickets = LocalStorageService.getItem<Ticket[]>('tickets', []);
    const userTickets = tickets.filter(t => t.lotteryId === lotteryId && t.owner === from);
    userTickets.forEach(ticket => {
      ticket.claimed = true;
      ticket.status = 'claimed';
      ticket.isClaimed = true;
    });

    // Cập nhật winner info
    const winners = LocalStorageService.getItem<Winner[]>('winners', []);
    const winner = winners.find(w => w.lotteryId === lotteryId && w.winnerAddress === from);
    if (winner) {
      winner.claimed = true;
    }

    LocalStorageService.setItem('tickets', tickets);
    LocalStorageService.setItem('winners', winners);

    const transaction: Omit<Transaction, 'hash' | 'status' | 'timestamp'> = {
      from: lottery.operator,
      to: from,
      value: lottery.prizePool,
      gas: 21000,
      gasPrice: 0.000000001,
      nonce: Math.floor(Math.random() * 10000),
      data: `ClaimPrize: ${lotteryId}`
    };

    return await this.blockchainService.addTransaction(transaction);
  }

  public getLottery(lotteryId: string): Lottery | undefined {
    // Cập nhật trạng thái của tất cả lotteries trước khi trả về
    this.updateAllLotteriesStatus();

    const lotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    return lotteries.find(l => l.id === lotteryId);
  }

  public getLotteries(): Lottery[] {
    // Cập nhật trạng thái của tất cả lotteries trước khi trả về
    this.updateAllLotteriesStatus();

    return LocalStorageService.getItem<Lottery[]>('lotteries', []);
  }

  // Thêm phương thức để lấy winners
  public getWinners(): Winner[] {
    return LocalStorageService.getItem<Winner[]>('winners', []);
  }

  // Thêm phương thức để lấy operators
  public getOperators(): Operator[] {
    return LocalStorageService.getItem<Operator[]>('operators', []);
  }
  // THÊM HÀM NÀY VÀO lotteryContractService.ts
  public debugOperatorStats(operatorAddress: string): void {
    const operators = LocalStorageService.getItem<Operator[]>('operators', []);
    const operator = operators.find(op => op.address === operatorAddress);

    console.log('🔍 Operator Stats Debug:');
    console.log('All operators:', operators);
    console.log('Target operator:', operator);
    console.log('Operator found:', !!operator);

    if (operator) {
      console.log('Total Fee Earned:', operator.totalFeeEarned);
      console.log('Total Lottery:', operator.totalLottery);
      console.log('Total Revenue:', operator.totalRevenue);
    }
  }
  private addOperatorFeeToBalance(operatorAddress: string, feeAmount: number): void {
    console.log(`💰 Adding operator fee ${feeAmount} ETH to ${operatorAddress}`);

    const wallets = LocalStorageService.getItem<Wallet[]>('wallets', []);
    const updatedWallets = wallets.map(wallet => {
      if (wallet.address === operatorAddress) {
        const newBalance = wallet.balance + feeAmount;
        console.log(`💰 Updated operator balance: ${wallet.balance} -> ${newBalance} ETH`);
        return { ...wallet, balance: newBalance };
      }
      return wallet;
    });

    LocalStorageService.setItem('wallets', updatedWallets);

    // Cập nhật currentUser nếu operator đang đăng nhập
    const currentUser = LocalStorageService.getItem<Wallet | null>('currentUser', null);
    if (currentUser && currentUser.address === operatorAddress) {
      currentUser.balance += feeAmount;
      LocalStorageService.setItem('currentUser', currentUser);
      console.log(`💰 Updated currentUser balance: ${currentUser.balance} ETH`);
    }
  }
}