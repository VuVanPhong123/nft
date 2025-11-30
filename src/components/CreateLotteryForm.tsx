// src/components/CreateLotteryForm.tsx - CẬP NHẬT PHẦN HIỂN THỊ TRANSACTION STATUS
'use client';

import React, { useState, useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { useLotteryContract } from '../hooks/useLotteryContract';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';

export const CreateLotteryForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    ticketPrice: '0.01',
    deposit: '0.1',
    feePercent: '5',
    startTime: '',
    endTime: ''
  });
  
  const { createLottery, loading, error, transactionStatus, resetTransactionStatus } = useLotteryContract();
  const { currentUser } = useAuth();
  const router = useRouter();

  // Reset form when transaction is confirmed
  useEffect(() => {
    if (transactionStatus.status === 'confirmed') {
      setTimeout(() => {
        resetTransactionStatus();
        router.push('/operator');
      }, 2000);
    }
  }, [transactionStatus.status, resetTransactionStatus, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      alert('Please login first');
      return;
    }

    try {
      const startTimestamp = new Date(formData.startTime).getTime() / 1000;
      const endTimestamp = new Date(formData.endTime).getTime() / 1000;

      if (startTimestamp >= endTimestamp) {
        throw new Error('End time must be after start time');
      }

      await createLottery(
        formData.name,
        parseFloat(formData.ticketPrice),
        parseFloat(formData.deposit),
        parseFloat(formData.feePercent),
        startTimestamp,
        endTimestamp
      );

      // Success is handled in the useEffect above
    } catch (err: any) {
      // Error is handled by the hook
      console.error('Error creating lottery:', err);
    }
  };

  const isFormValid = formData.name && 
                     formData.ticketPrice && 
                     formData.deposit && 
                     formData.startTime && 
                     formData.endTime;

  // Hiển thị transaction status
  const renderTransactionStatus = () => {
    if (!transactionStatus.status) return null;

    const statusConfig = {
      pending: { color: 'bg-yellow-500', text: 'Processing...' },
      confirmed: { color: 'bg-green-500', text: 'Confirmed!' },
      error: { color: 'bg-red-500', text: 'Error' }
    };

    const config = statusConfig[transactionStatus.status];

    return (
      <div className={`p-4 rounded-lg mb-4 ${config.color} bg-opacity-10 border border-${config.color.replace('bg-', '')}`}>
        <div className="flex items-center">
          <div className={`w-3 h-3 rounded-full ${config.color} mr-2`}></div>
          <span className="font-medium">
            {transactionStatus.message || config.text}
          </span>
        </div>
        {transactionStatus.hash && (
          <div className="text-sm mt-1 font-mono break-all">
            TX: {transactionStatus.hash}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Create New Lottery</h2>
      
      {/* Transaction Status Display */}
      {renderTransactionStatus()}

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
          <div className="text-red-700">{error}</div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Lottery Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter lottery name"
            required
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ticket Price (ETH)
            </label>
            <input
              type="number"
              name="ticketPrice"
              value={formData.ticketPrice}
              onChange={handleChange}
              step="0.001"
              min="0.001"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Operator Deposit (ETH)
            </label>
            <input
              type="number"
              name="deposit"
              value={formData.deposit}
              onChange={handleChange}
              step="0.01"
              min="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Operator Fee Percent (%)
          </label>
          <input
            type="number"
            name="feePercent"
            value={formData.feePercent}
            onChange={handleChange}
            step="0.1"
            min="0"
            max="50"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time
            </label>
            <input
              type="datetime-local"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time
            </label>
            <input
              type="datetime-local"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Summary</h3>
          <div className="text-sm text-blue-700 space-y-1">
            <div>Ticket Price: {formData.ticketPrice} ETH</div>
            <div>Operator Deposit: {formData.deposit} ETH</div>
            <div>Operator Fee: {formData.feePercent}%</div>
            <div>Total Required: {(parseFloat(formData.deposit) || 0).toFixed(3)} ETH</div>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!isFormValid || loading || transactionStatus.status === 'pending'}
        >
          {loading || transactionStatus.status === 'pending' ? 'Creating Lottery...' : 'Create Lottery'}
        </Button>
      </form>
    </Card>
  );
};