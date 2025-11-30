// /src/services/blockchainService.ts
export interface Block {
  number: number;
  hash: string;
  previousHash: string;
  transactions: string[]; // Array of transaction hashes
  timestamp: number;
  nonce: number;
}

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

export class BlockchainService {
  private static instance: BlockchainService;
  private blocks: Block[] = [];
  private transactions: Transaction[] = [];
  private currentBlockNumber: number = 0;

  private constructor() {
    this.initializeGenesisBlock();
    this.loadFromLocalStorage();
  }

  public static getInstance(): BlockchainService {
    if (!BlockchainService.instance) {
      BlockchainService.instance = new BlockchainService();
    }
    return BlockchainService.instance;
  }

  private initializeGenesisBlock() {
    const genesisBlock: Block = {
      number: 0,
      hash: '0x0000000000000000000000000000000000000000000000000000000000000000',
      previousHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
      transactions: [],
      timestamp: Date.now(),
      nonce: 0
    };
    this.blocks.push(genesisBlock);
    this.currentBlockNumber = 1;
  }

  public async addTransaction(transaction: Omit<Transaction, 'hash' | 'status' | 'timestamp'>): Promise<string> {
    // Tạo transaction mới
    const newTransaction: Transaction = {
      ...transaction,
      hash: `0x${Math.random().toString(16).substr(2, 64)}`,
      status: 'pending',
      timestamp: Date.now()
    };

    this.transactions.push(newTransaction);
    this.saveToLocalStorage();

    // Giả lập xử lý transaction (sau 2 giây sẽ được đưa vào block)
    setTimeout(() => {
      this.mineBlock();
    }, 2000);

    return newTransaction.hash;
  }

  private mineBlock() {
    const pendingTransactions = this.transactions.filter(tx => tx.status === 'pending');
    
    if (pendingTransactions.length === 0) return;

    const previousBlock = this.blocks[this.blocks.length - 1];
    const newBlock: Block = {
      number: this.currentBlockNumber,
      hash: `0x${Math.random().toString(16).substr(2, 64)}`,
      previousHash: previousBlock.hash,
      transactions: pendingTransactions.map(tx => tx.hash),
      timestamp: Date.now(),
      nonce: Math.floor(Math.random() * 10000)
    };

    // Cập nhật trạng thái transaction
    pendingTransactions.forEach(tx => {
      tx.status = 'confirmed';
      tx.blockHash = newBlock.hash;
      tx.blockNumber = newBlock.number;
    });

    this.blocks.push(newBlock);
    this.currentBlockNumber++;
    this.saveToLocalStorage();
  }

  public getTransaction(hash: string): Transaction | undefined {
    return this.transactions.find(tx => tx.hash === hash);
  }

  public getBlock(blockNumber: number): Block | undefined {
    return this.blocks.find(block => block.number === blockNumber);
  }

  public getLatestBlock(): Block {
    return this.blocks[this.blocks.length - 1];
  }

  public getPendingTransactions(): Transaction[] {
    return this.transactions.filter(tx => tx.status === 'pending');
  }

  public getConfirmedTransactions(): Transaction[] {
    return this.transactions.filter(tx => tx.status === 'confirmed');
  }

  public getAllBlocks(): Block[] {
    return this.blocks;
  }

  public getAllTransactions(): Transaction[] {
    return this.transactions;
  }

  private saveToLocalStorage() {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem('blocks', JSON.stringify(this.blocks));
    localStorage.setItem('transactions', JSON.stringify(this.transactions));
    localStorage.setItem('currentBlockNumber', JSON.stringify(this.currentBlockNumber));
  }

  private loadFromLocalStorage() {
    if (typeof window === 'undefined') return;

    const savedBlocks = localStorage.getItem('blocks');
    const savedTransactions = localStorage.getItem('transactions');
    const savedBlockNumber = localStorage.getItem('currentBlockNumber');

    if (savedBlocks) {
      this.blocks = JSON.parse(savedBlocks);
    }
    if (savedTransactions) {
      this.transactions = JSON.parse(savedTransactions);
    }
    if (savedBlockNumber) {
      this.currentBlockNumber = JSON.parse(savedBlockNumber);
    }
  }
}