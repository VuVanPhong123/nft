// /app/lotteries/[lotteryId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLottery } from '@/src/hooks/useLottery';
import { useLotteryContract } from '@/src/hooks/useLotteryContract';
import { useAuth } from '@/src/contexts/AuthContext';
import CountdownTimer from '@/src/components/CountdownTimer';
import { PrizePoolDisplay } from '@/src/components/PrizePoolDisplay';
import { WinnerDisplay } from '@/src/components/WinnerDisplay';
import { TransactionStatus } from '@/src/components/blockchain/TransactionStatus';

export default function LotteryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lotteryId = params.lotteryId as string;
  
  console.log('LotteryDetailPage - params:', params);
  console.log('LotteryDetailPage - lotteryId:', lotteryId);

  const { lottery, loading, error, refresh } = useLottery(lotteryId);
  const { buyTicket, loading: buying } = useLotteryContract();
  const { isAuthenticated } = useAuth();
  
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Debug thêm
  useEffect(() => {
    console.log('LotteryDetailPage mounted with lotteryId:', lotteryId);
    console.log('Current URL path:', window.location.pathname);
  }, [lotteryId]);

  const handleBuyTicket = async () => {
    if (!isAuthenticated) {
      setMessage('Please login to buy tickets');
      return;
    }

    if (selectedNumbers.length !== 6) {
      setMessage('Please select 6 numbers');
      return;
    }

    try {
      setMessage(null);
      const txHash = await buyTicket(lotteryId, selectedNumbers);
      setTransactionHash(txHash);
      setMessage('Ticket purchased successfully! Transaction pending...');
      setSelectedNumbers([]);
      // Refresh lottery data after purchase
      setTimeout(() => refresh(), 3000);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  const selectNumber = (number: number) => {
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else if (selectedNumbers.length < 6) {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  // Nếu lotteryId không tồn tại, hiển thị lỗi
  if (!lotteryId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Invalid Lottery</h1>
          <p className="text-gray-600 mb-4">Lottery ID is missing from the URL</p>
          <button 
            onClick={() => router.push('/lotteries')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Back to Lotteries
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => refresh()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mr-2"
          >
            Retry
          </button>
          <button 
            onClick={() => router.push('/lotteries')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Back to Lotteries
          </button>
        </div>
      </div>
    );
  }

  if (!lottery) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Lottery Not Found</h1>
          <p className="text-gray-600 mb-4">The lottery with ID "{lotteryId}" was not found.</p>
          <div className="mb-4 p-4 bg-yellow-50 rounded-md">
            <p className="text-sm text-yellow-800">
              Available lottery IDs: demo_lottery_1, demo_lottery_2
            </p>
          </div>
          <button 
            onClick={() => router.push('/lotteries')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Back to Lotteries
          </button>
        </div>
      </div>
    );
  }

  const isActive = lottery.status === 'open';
  const isUpcoming = lottery.status === 'upcoming';
  const isClosed = lottery.status === 'closed';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{lottery.name}</h1>
            <div className="flex items-center space-x-4 mb-6">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                isActive ? 'bg-green-100 text-green-800' :
                isUpcoming ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {lottery.status.toUpperCase()}
              </span>
              <span className="text-gray-600">by {lottery.operator.slice(0, 8)}...{lottery.operator.slice(-6)}</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Lottery Info */}
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Ticket Price:</span>
                  <span className="font-semibold">{lottery.ticketPrice} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tickets Sold:</span>
                  <span className="font-semibold">{lottery.totalTickets}</span>
                </div>
                
                {/* Prize Pool Display */}
                <PrizePoolDisplay 
                  currentPool={lottery.prizePool}
                  deposit={lottery.deposit}
                  ticketSales={lottery.totalTickets * lottery.ticketPrice}
                  operatorFeePercent={lottery.feePercent}
                />
                
                {/* Countdown Timer */}
                {isActive && (
                  <CountdownTimer 
                    endTime={lottery.endTime}
                    onEnd={() => refresh()}
                  />
                )}
                
                {/* Winner Display */}
                {isClosed && lottery.winner && (
                  <WinnerDisplay 
                    winnerAddress={lottery.winner}
                    prizeAmount={lottery.prizePool}
                    lotteryId={lottery.id}
                    onShare={() => {
                      console.log('Share winner');
                    }}
                    onViewTicket={() => {
                      console.log('View winning ticket');
                    }}
                  />
                )}
              </div>

              {/* Buy Ticket Section */}
              {isActive && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Buy Ticket</h3>
                  
                  {/* Number Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select 6 numbers (0-9):
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {Array.from({ length: 10 }, (_, i) => i).map(number => (
                        <button
                          key={number}
                          onClick={() => selectNumber(number)}
                          className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                            selectedNumbers.includes(number)
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                          }`}
                        >
                          {number}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Selected: {selectedNumbers.join(', ')}
                    </p>
                  </div>

                  <button
                    onClick={handleBuyTicket}
                    disabled={buying || selectedNumbers.length !== 6}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {buying ? 'Buying...' : `Buy Ticket for ${lottery.ticketPrice} ETH`}
                  </button>

                  {message && (
                    <div className={`p-3 rounded-md ${
                      message.includes('Error') 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {message}
                    </div>
                  )}

                  {transactionHash && (
                    <div className="p-3 bg-blue-50 rounded-md">
                      <p className="text-blue-800 text-sm">
                        Transaction: {transactionHash.slice(0, 10)}...{transactionHash.slice(-8)}
                      </p>
                      <TransactionStatus transactionHash={transactionHash} />
                    </div>
                  )}
                </div>
              )}

              {isUpcoming && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Lottery Info</h3>
                  <p className="text-gray-600">
                    This lottery will start on {new Date(lottery.startTime * 1000).toLocaleString()}
                  </p>
                </div>
              )}

              {isClosed && !lottery.winner && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Lottery Closed</h3>
                  <p className="text-gray-600">
                    Winner will be announced soon.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}