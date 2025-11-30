// app/operator/[lotteryId]/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card } from '../../../src/components/ui/Card';
import { Button } from '../../../src/components/ui/Button';
import { useLotteryContract } from '../../../src/hooks/useLotteryContract';
import { useAuth } from '../../../src/contexts/AuthContext';
import { LocalStorageService } from '../../../src/services/localStorageService';
import { Lottery, LotteryStatus } from '../../../src/types/lottery';
import { Ticket } from '../../../src/types/ticket';

export default function OperatorLotteryManagement() {
  const params = useParams();
  const lotteryId = params.lotteryId as string;
  
  const [lottery, setLottery] = useState<Lottery | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const { drawWinner, loading: drawLoading } = useLotteryContract();
  const { currentUser } = useAuth();

  useEffect(() => {
    loadLotteryData();
  }, [lotteryId]);

  const loadLotteryData = () => {
    const allLotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    const foundLottery = allLotteries.find(l => l.id === lotteryId);
    setLottery(foundLottery || null);

    const allTickets = LocalStorageService.getItem<Ticket[]>('tickets', []);
    const lotteryTickets = allTickets.filter(t => t.lotteryId === lotteryId);
    setTickets(lotteryTickets);
  };

  if (!lottery) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Lottery Not Found</h1>
        <p className="text-gray-600">The lottery you're looking for doesn't exist.</p>
      </div>
    );
  }

  // Check if current user is the operator
  const isOperator = currentUser?.address === lottery.operator;
  if (!isOperator) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You are not the operator of this lottery.</p>
      </div>
    );
  }

  const revenue = tickets.length * lottery.ticketPrice;
  const operatorFee = revenue * (lottery.feePercent / 100);
  const netPrizePool = revenue - operatorFee + lottery.deposit;

  const handleDrawWinner = async () => {
    if (!currentUser) return;
    
    try {
      await drawWinner(lottery.id);
      alert('Winner drawn successfully!');
      loadLotteryData(); // Reload data
    } catch (err: any) {
      alert(`Error drawing winner: ${err.message}`);
    }
  };

  const handlePauseSelling = () => {
    // Xác định trạng thái mới dựa trên trạng thái hiện tại
    const newStatus: LotteryStatus = lottery.status === 'open' ? 'upcoming' : 'open';
    
    // Update lottery status in localStorage
    const allLotteries = LocalStorageService.getItem<Lottery[]>('lotteries', []);
    const updatedLotteries = allLotteries.map(l => 
      l.id === lottery.id ? { ...l, status: newStatus } : l
    );
    LocalStorageService.setItem('lotteries', updatedLotteries);
    
    // Cập nhật state lottery với trạng thái mới
    setLottery(prev => prev ? { 
      ...prev, 
      status: newStatus
    } : null);
    
    alert(`Ticket selling ${newStatus === 'upcoming' ? 'paused' : 'resumed'}`);
  };

  const canDrawWinner = lottery.status === 'open' && Date.now() >= lottery.endTime * 1000;
  const isPaused = lottery.status === 'upcoming';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Manage: {lottery.name || `Lottery #${lottery.id}`}
              </h1>
              <p className="text-gray-600">
                Operator Dashboard for Lottery Management
              </p>
            </div>
            <Link href="/operator">
              <Button variant="outline">
                ← Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Lottery Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{tickets.length}</div>
                <div className="text-sm text-gray-600">Tickets Sold</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{revenue} ETH</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{netPrizePool} ETH</div>
                <div className="text-sm text-gray-600">Net Prize Pool</div>
              </Card>
            </div>

            {/* Management Actions */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Management Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  variant={isPaused ? "primary" : "outline"}
                  onClick={handlePauseSelling}
                >
                  {isPaused ? 'Resume Selling' : 'Pause Selling'}
                </Button>
                
                <Button 
                  variant="primary"
                  onClick={handleDrawWinner}
                  disabled={!canDrawWinner || drawLoading}
                >
                  {drawLoading ? 'Drawing...' : 'Draw Winner'}
                </Button>
                
                <Button 
                  variant="secondary"
                  onClick={() => alert('Feature coming soon')}
                  disabled={!lottery.winner}
                >
                  Distribute Prizes
                </Button>
                
                <Button variant="outline" onClick={() => alert('Feature coming soon')}>
                  Announce Winners
                </Button>
              </div>
              {!canDrawWinner && lottery.status === 'open' && (
                <p className="text-sm text-gray-600 mt-2">
                  Can draw winner after end time: {new Date(lottery.endTime * 1000).toLocaleString()}
                </p>
              )}
            </Card>

            {/* Ticket Sales Progress */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Sales Progress</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Tickets Sold</span>
                    <span>{tickets.length} / 1000</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((tickets.length / 1000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Revenue:</span>
                    <span className="font-semibold ml-2">{revenue} ETH</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Operator Fee:</span>
                    <span className="font-semibold ml-2">{operatorFee} ETH</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Lottery Details & Actions */}
          <div className="space-y-6">
            {/* Lottery Status */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Lottery Status</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-semibold ${
                    lottery.status === 'open' ? 'text-green-600' :
                    lottery.status === 'upcoming' ? 'text-yellow-600' :
                    'text-gray-600'
                  }`}>
                    {lottery.status === 'upcoming' && Date.now() >= lottery.startTime * 1000 
                      ? 'PAUSED' 
                      : lottery.status.toUpperCase()
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ticket Price:</span>
                  <span className="font-semibold">{lottery.ticketPrice} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Operator Fee:</span>
                  <span className="font-semibold">{lottery.feePercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Your Deposit:</span>
                  <span className="font-semibold">{lottery.deposit} ETH</span>
                </div>
              </div>
            </Card>

            {/* Time Information */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Time Information</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Start:</span>
                  <span className="font-semibold">
                    {new Date(lottery.startTime * 1000).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">End:</span>
                  <span className="font-semibold">
                    {new Date(lottery.endTime * 1000).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time Left:</span>
                  <span className="font-semibold">
                    {Math.max(0, Math.floor((lottery.endTime * 1000 - Date.now()) / (1000 * 60 * 60 * 24)))} days
                  </span>
                </div>
              </div>
            </Card>

            {/* Winner Information */}
            {lottery.winner && (
              <Card className="p-6 bg-green-50 border-green-200">
                <h2 className="text-xl font-semibold text-green-800 mb-4">Winner</h2>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="text-green-700">Address:</span>
                    <div className="font-mono text-green-800 break-all">
                      {lottery.winner}
                    </div>
                  </div>
                  <div className="text-sm">
                    <span className="text-green-700">Prize:</span>
                    <span className="font-semibold text-green-800 ml-2">{netPrizePool} ETH</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}