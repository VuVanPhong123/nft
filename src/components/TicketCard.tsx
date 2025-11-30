import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Ticket } from '../types/ticket';
import { lotteries } from '../mock/lotteries';

interface TicketCardProps {
  ticket: Ticket;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  const lottery = lotteries.find(l => l.id === ticket.lotteryId);
  
  if (!lottery) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'won': return 'bg-purple-100 text-purple-800';
      case 'lost': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Ticket #{ticket.tokenId}
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            Lottery #{ticket.lotteryId}
          </p>
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
          {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Purchase Date:</span>
          <span className="text-gray-900">
            {new Date(ticket.purchaseDate).toLocaleDateString()}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Ticket Price:</span>
          <span className="text-gray-900">{lottery.ticketPrice} ETH</span>
        </div>
        {ticket.winAmount && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Win Amount:</span>
            <span className="text-green-600 font-semibold">{ticket.winAmount} ETH</span>
          </div>
        )}
      </div>

      <div className="flex space-x-2">
        <Button variant="outline" size="sm" className="flex-1">
          View Lottery
        </Button>
        {ticket.status === 'won' && !ticket.claimed && (
          <Button variant="primary" size="sm" className="flex-1">
            Claim Prize
          </Button>
        )}
        {ticket.status === 'active' && (
          <Button variant="ghost" size="sm">
            Transfer
          </Button>
        )}
      </div>
    </Card>
  );
};