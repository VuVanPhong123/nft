'use client';

import React from 'react';
import { Card } from './ui/Card';

interface PrizePoolDisplayProps {
  currentPool: number;
  deposit: number;
  ticketSales: number;
  operatorFeePercent: number;
  className?: string;
}

export const PrizePoolDisplay: React.FC<PrizePoolDisplayProps> = ({
  currentPool,
  deposit,
  ticketSales,
  operatorFeePercent,
  className = ''
}) => {
  const operatorFee = ticketSales * (operatorFeePercent / 100);
  const netTicketSales = ticketSales - operatorFee;
  const totalPrizePool = deposit + netTicketSales;

  const sections = [
    { label: 'Base Deposit', value: deposit, color: 'bg-blue-500' },
    { label: 'Ticket Sales', value: netTicketSales, color: 'bg-green-500' },
  ];

  return (
    <Card className={`p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4">Prize Pool Breakdown</h3>
      
      {/* Visual Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">Current Prize Pool</span>
          <span className="font-semibold text-lg">{currentPool.toFixed(2)} ETH</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          {sections.map((section, index) => (
            <div
              key={section.label}
              className={`h-full ${section.color} inline-block`}
              style={{ 
                width: `${(section.value / totalPrizePool) * 100}%`,
                marginLeft: index > 0 ? '1px' : '0'
              }}
              title={`${section.label}: ${section.value} ETH`}
            />
          ))}
        </div>
      </div>

      {/* Breakdown Details */}
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Guaranteed Deposit:</span>
          <span className="font-semibold">{deposit} ETH</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Net Ticket Sales:</span>
          <span className="font-semibold">{netTicketSales.toFixed(2)} ETH</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Operator Fee ({operatorFeePercent}%):</span>
          <span className="font-semibold text-red-600">-{operatorFee.toFixed(2)} ETH</span>
        </div>
        
        <div className="border-t pt-2 flex justify-between">
          <span className="text-gray-800 font-semibold">Total Prize Pool:</span>
          <span className="text-lg font-bold text-green-600">{totalPrizePool.toFixed(2)} ETH</span>
        </div>
      </div>
    </Card>
  );
};