// app/my-tickets/page.tsx - CHỈ SỬA PHẦN CÓ LỖI
'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { useTickets } from '../../src/hooks/useTickets';
import { useAuth } from '../../src/contexts/AuthContext';
import { useLotteryContract } from '../../src/hooks/useLotteryContract';
import { Lottery } from '../../src/types/lottery';
import { LocalStorageService } from '../../src/services/localStorageService';
import { Ticket } from '../../src/types/ticket';

export default function MyTicketsPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'past' | 'winning'>('active');
  const [lotteries, setLotteries] = useState<Lottery[]>([]);
  const { tickets, loading, error, refresh } = useTickets();
  const { currentUser } = useAuth();
  const { claimPrize, loading: claimLoading } = useLotteryContract();

  useEffect(() => {
    const allLotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    setLotteries(allLotteries);
  }, []);

  const filteredTickets = tickets.filter(ticket => {
    const lottery = lotteries.find(l => l.id === ticket.lotteryId);
    if (!lottery) return false;

    switch (activeTab) {
      case 'active':
        return !lottery.winner && lottery.status === 'open';
      case 'past':
        return lottery.winner || lottery.status === 'closed';
      case 'winning':
        // SỬA: Dùng trạng thái ticket thay vì lottery.winner
        return ticket.status === 'won' || ticket.status === 'claimed';
      default:
        return true;
    }
  });

  const getLottery = (lotteryId: string) => {
    return lotteries.find(l => l.id === lotteryId);
  };

  const handleClaimPrize = async (lotteryId: string) => {
    if (!currentUser) return;
    
    try {
      await claimPrize(lotteryId);
      alert('Prize claimed successfully!');
      refresh();
    } catch (err: any) {
      alert(`Error claiming prize: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">Loading tickets...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Tickets</h1>
          <p className="text-gray-600 mt-2">
            Manage your lottery tickets and claim prizes
          </p>
        </div>

        {/* Tab Navigation */}
        <Card className="p-6 mb-6">
          <div className="flex space-x-4">
            {[
              { key: 'active' as const, label: 'Active Tickets', count: tickets.filter(t => {
                const lottery = getLottery(t.lotteryId);
                return lottery && !lottery.winner && lottery.status === 'open';
              }).length },
              { key: 'past' as const, label: 'Past Tickets', count: tickets.filter(t => {
                const lottery = getLottery(t.lotteryId);
                return lottery && (lottery.winner || lottery.status === 'closed');
              }).length },
              { key: 'winning' as const, label: 'Winning Tickets', count: tickets.filter(t => {
                // SỬA: Đếm tickets có status 'won' hoặc 'claimed'
                return t.status === 'won' || t.status === 'claimed';
              }).length },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="p-4 mb-6 bg-red-50 border-red-200">
            <div className="text-red-700">Error: {error}</div>
          </Card>
        )}

        {/* Tickets Grid */}
        {filteredTickets.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-gray-500 text-lg mb-4">No tickets found</div>
            <p className="text-gray-400 mb-4">
              {activeTab === 'active' 
                ? "You don't have any active tickets. Purchase some to get started!"
                : activeTab === 'winning'
                ? "You don't have any winning tickets yet. Keep trying!"
                : "No tickets match the current filter."
              }
            </p>
            {activeTab === 'active' && (
              <Button variant="primary" onClick={() => window.location.href = '/lotteries'}>
                Browse Lotteries
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTickets.map((ticket) => {
              const lottery = getLottery(ticket.lotteryId);
              if (!lottery) return null;

              // SỬA: Xác định vé thắng dựa trên trạng thái ticket
              const isWinningTicket = ticket.status === 'won' || ticket.status === 'claimed';
              const canClaim = isWinningTicket && ticket.status === 'won' && !ticket.claimed;

              return (
                <Card key={ticket.tokenId} className="p-6 hover:shadow-lg transition-shadow">
                  {/* Ticket Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Ticket #{ticket.tokenId}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {lottery.name || `Lottery #${lottery.id}`}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isWinningTicket 
                        ? (ticket.status === 'claimed' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800')
                        : lottery.status === 'closed' 
                        ? 'bg-gray-100 text-gray-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {isWinningTicket 
                        ? (ticket.status === 'claimed' ? 'Prize Claimed' : 'Winner!') 
                        : lottery.status}
                    </span>
                  </div>

                  {/* Ticket Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Purchase Date:</span>
                      <span className="text-gray-900">
                        {new Date(ticket.purchaseDate * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Ticket Price:</span>
                      <span className="text-gray-900">{lottery.ticketPrice} ETH</span>
                    </div>
                    {isWinningTicket && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Prize Amount:</span>
                          <span className="text-green-600 font-semibold">
                            {ticket.winAmount || lottery.prizePool} ETH
                          </span>
                        </div>
                        {ticket.status === 'claimed' && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Claimed:</span>
                            <span className="text-blue-600 font-semibold">Yes</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => window.location.href = `/lotteries/${lottery.id}`}
                    >
                      View Lottery
                    </Button>
                    
                    {canClaim && (
                      <Button 
                        variant="primary" 
                        size="sm"
                        className="flex-1"
                        onClick={() => handleClaimPrize(lottery.id)}
                        disabled={claimLoading}
                      >
                        {claimLoading ? 'Claiming...' : 'Claim Prize'}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}