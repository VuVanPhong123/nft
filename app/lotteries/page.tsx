// /app/lotteries/page.tsx
'use client';

import { useLottery } from '@/src/hooks/useLottery';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LotteriesPage() {
  const { lotteries, loading, error, refresh } = useLottery();
  const router = useRouter();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading lotteries...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => refresh()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Lotteries</h1>
          <button 
            onClick={() => refresh()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lotteries.map((lottery) => (
            <div
              key={lottery.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => router.push(`/lotteries/${lottery.id}`)}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">{lottery.name}</h2>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    lottery.status === 'open' 
                      ? 'bg-green-100 text-green-800' 
                      : lottery.status === 'upcoming' 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {lottery.status.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ticket Price:</span>
                    <span className="font-semibold">{lottery.ticketPrice} ETH</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tickets Sold:</span>
                    <span className="font-semibold">{lottery.totalTickets}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prize Pool:</span>
                    <span className="font-semibold">{lottery.prizePool} ETH</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Operator:</span>
                    <span className="text-sm text-gray-500">
                      {lottery.operator.slice(0, 6)}...{lottery.operator.slice(-4)}
                    </span>
                  </div>
                </div>

                {lottery.status === 'open' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      Ends: {new Date(lottery.endTime * 1000).toLocaleString()}
                    </div>
                  </div>
                )}

                {lottery.status === 'upcoming' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      Starts: {new Date(lottery.startTime * 1000).toLocaleString()}
                    </div>
                  </div>
                )}

                {lottery.status === 'closed' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      {lottery.winner ? `Winner: ${lottery.winner.slice(0, 6)}...${lottery.winner.slice(-4)}` : 'Winner pending'}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/lotteries/${lottery.id}`);
                    }}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {lotteries.length === 0 && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-600 mb-4">No Lotteries Available</h2>
            <p className="text-gray-500 mb-6">There are no active lotteries at the moment.</p>
            <Link 
              href="/create-lottery"
              className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700"
            >
              Create First Lottery
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}