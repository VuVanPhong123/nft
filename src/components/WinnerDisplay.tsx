'use client';

import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface WinnerDisplayProps {
  winnerAddress: string;
  prizeAmount: number;
  lotteryId: string;
  onShare?: () => void;
  onViewTicket?: () => void;
}

export const WinnerDisplay: React.FC<WinnerDisplayProps> = ({
  winnerAddress,
  prizeAmount,
  lotteryId,
  onShare,
  onViewTicket
}) => {
  const shortAddress = `${winnerAddress.slice(0, 8)}...${winnerAddress.slice(-6)}`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Lottery #${lotteryId} Winner!`,
        text: `Congratulations to ${shortAddress} for winning ${prizeAmount} ETH in Lottery #${lotteryId}!`,
        url: window.location.href,
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
    onShare?.();
  };

  return (
    <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
      <div className="text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h3 className="text-xl font-semibold text-green-800 mb-2">Winner Announced!</h3>
        <p className="text-green-700 mb-4">
          Congratulations to the winner of Lottery #{lotteryId}
        </p>
        
        <div className="bg-white rounded-lg p-4 mb-4 inline-block border border-green-200">
          <div className="text-sm text-gray-600 mb-1">Winner Address</div>
          <div className="font-mono text-lg font-semibold text-gray-900">{shortAddress}</div>
        </div>
        
        <div className="text-2xl font-bold text-green-600 mb-6">
          {prizeAmount} ETH
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button
            onClick={handleShare}
            variant="primary"
            size="sm"
          >
            Share Result
          </Button>
          {onViewTicket && (
            <Button
              onClick={onViewTicket}
              variant="outline"
              size="sm"
            >
              View Winning Ticket
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};