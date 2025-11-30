"use client";

import Link from 'next/link';
import { Lottery } from '../types/lottery';
import CountdownTimer from './CountdownTimer';

interface LotteryCardProps {
  lottery: Lottery;
}

export default function LotteryCard({ lottery }: LotteryCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'open': 
        return { 
          gradient: 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500',
          text: '🔥 LIVE NOW', 
          badgeGradient: 'bg-gradient-to-r from-green-400 to-emerald-500',
          glow: 'shadow-lg shadow-green-500/30'
        };
      case 'upcoming': 
        return { 
          gradient: 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500',
          text: '⏰ COMING SOON', 
          badgeGradient: 'bg-gradient-to-r from-yellow-400 to-orange-500',
          glow: 'shadow-lg shadow-orange-500/30'
        };
      case 'closed': 
        return { 
          gradient: 'bg-gradient-to-r from-gray-500 via-gray-600 to-slate-600',
          text: '✅ ENDED', 
          badgeGradient: 'bg-gradient-to-r from-gray-400 to-gray-600',
          glow: 'shadow-lg shadow-gray-500/30'
        };
      default: 
        return { 
          gradient: 'bg-gradient-to-r from-gray-500 to-gray-600',
          text: 'ENDED', 
          badgeGradient: 'bg-gradient-to-r from-gray-400 to-gray-600',
          glow: 'shadow-lg shadow-gray-500/30'
        };
    }
  };

  const statusConfig = getStatusConfig(lottery.status);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className={`group bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:transform hover:scale-105 ${statusConfig.glow}`}>
      {/* Status Header với gradient đẹp */}
      <div className={`${statusConfig.gradient} p-5 text-white relative overflow-hidden`}>
        {/* Hiệu ứng ánh sáng */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        
        <div className="flex justify-between items-center relative z-10">
          <span className="text-sm font-bold tracking-wider drop-shadow-lg">{statusConfig.text}</span>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <div className={`w-3 h-3 rounded-full animate-pulse ${statusConfig.badgeGradient} shadow-inner`}></div>
            {lottery.status === 'open' ? 'Live' : lottery.status}
          </div>
        </div>
      </div>

      <div className="p-6 bg-gradient-to-br from-white to-gray-50/50">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
              {lottery.name || `Lottery #${lottery.id}`}
            </h3>
            <div className="flex items-center gap-3 text-gray-600">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-sm shadow-lg">
                👑
              </div>
              <span className="text-sm font-medium">by {lottery.operator.slice(0, 6)}...{lottery.operator.slice(-4)}</span>
            </div>
          </div>
        </div>

        {/* Prize Pool - Nổi bật */}
        <div className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-6 mb-6 text-white shadow-2xl shadow-blue-500/30">
          <div className="text-center">
            <div className="text-4xl font-bold mb-2 drop-shadow-lg">
              {lottery.prizePool} ETH
            </div>
            <div className="text-blue-100 font-semibold text-lg">💰 Prize Pool</div>
          </div>
        </div>

        {/* Countdown Timer */}
        {lottery.status !== 'closed' && (
          <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl p-5 mb-6 text-white shadow-2xl shadow-orange-500/30">
            <CountdownTimer endTime={lottery.endTime} />
          </div>
        )}

        {/* Details Grid với màu sắc */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-4 border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{lottery.ticketPrice} ETH</div>
            <div className="text-blue-700 text-sm font-semibold">Ticket Price</div>
          </div>
          <div className="text-center bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200">
            <div className="text-2xl font-bold text-green-600">{lottery.totalTickets}</div>
            <div className="text-green-700 text-sm font-semibold">Tickets Sold</div>
          </div>
          <div className="text-center bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 border border-purple-200">
            <div className="text-2xl font-bold text-purple-600">{lottery.feePercent}%</div>
            <div className="text-purple-700 text-sm font-semibold">Operator Fee</div>
          </div>
          <div className="text-center bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 border border-yellow-200">
            <div className="text-2xl font-bold text-orange-600">{lottery.deposit} ETH</div>
            <div className="text-orange-700 text-sm font-semibold">Deposit</div>
          </div>
        </div>

        {/* Time Info */}
        <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-5 mb-6 border border-gray-300">
          <div className="flex justify-between items-center text-sm">
            <div className="text-center">
              <div className="text-gray-600 font-semibold">📅 Start</div>
              <div className="text-gray-900 font-bold text-lg">{formatTime(lottery.startTime)}</div>
            </div>
            <div className="w-10 h-1 bg-gradient-to-r from-gray-400 to-gray-300 rounded-full"></div>
            <div className="text-center">
              <div className="text-gray-600 font-semibold">🎯 End</div>
              <div className="text-gray-900 font-bold text-lg">{formatTime(lottery.endTime)}</div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Link 
          href={`/lotteries/${lottery.id}`}
          className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white text-center py-4 rounded-2xl font-bold text-lg hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 block relative overflow-hidden group/btn"
        >
          {/* Hiệu ứng ánh sáng trên button */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
          <span className="relative z-10 flex items-center justify-center gap-3">
            {lottery.status === 'open' ? '🎫 Buy Tickets Now' : '👀 View Details'}
            <span className="text-xl group-hover/btn:translate-x-1 transition-transform">→</span>
          </span>
        </Link>
      </div>
    </div>
  );
}