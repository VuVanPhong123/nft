'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { useLottery } from '../../src/hooks/useLottery';
import { useAuth } from '../../src/contexts/AuthContext';
import { LotteryStatus } from '../../src/types/lottery';
import { LocalStorageService } from '../../src/services/localStorageService';
import { Operator } from '../../src/types/operator';

const OperatorDashboard = () => {
  const { lotteries, loading, error } = useLottery();
  const { currentUser, refreshBalance } = useAuth();
  const [operators, setOperators] = useState<Operator[]>([]);
  const [currentOperator, setCurrentOperator] = useState<Operator | null>(null);

  // Load operators data từ localStorage
  useEffect(() => {
    const loadOperatorsData = () => {
      const operatorsData = LocalStorageService.getItem<Operator[]>('operators', []);
      setOperators(operatorsData);
      
      if (currentUser) {
        const operator = operatorsData.find(op => op.address === currentUser.address);
        setCurrentOperator(operator || null);
      }
    };

    loadOperatorsData();
    
    // Set up interval để refresh data mỗi 2 giây
    const interval = setInterval(() => {
      loadOperatorsData();
      refreshBalance(); // Refresh balance từ AuthContext
    }, 2000);

    return () => clearInterval(interval);
  }, [currentUser, refreshBalance]);

  // Hiển thị loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Kiểm tra nếu người dùng không phải là operator
  if (!currentUser?.isOperator) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="w-32 h-32 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔒</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Operator Access Required</h1>
          <p className="text-gray-600 mb-6">
            You need operator privileges to access this dashboard. Please switch to an operator account.
          </p>
          <Link 
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-block"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const operatorLotteries = lotteries.filter(lottery => lottery.operator === currentUser.address);

  // Tính toán thống kê từ dữ liệu thực tế
  const totalRevenue = operatorLotteries.reduce((sum, lottery) => {
    return sum + (lottery.totalTickets * lottery.ticketPrice);
  }, 0);

  // Sử dụng totalFeeEarned thực tế từ operator data
  const totalFeeEarned = currentOperator?.totalFeeEarned || 0;

  // Sử dụng balance thực tế từ currentUser
  const actualBalance = currentUser?.balance || 0;

  const stats = [
    {
      title: 'Total Lotteries',
      value: operatorLotteries.length,
      description: 'All time created',
      color: 'blue',
      icon: '📊'
    },
    {
      title: 'Total Revenue',
      value: `${totalRevenue.toFixed(2)} ETH`,
      description: 'From ticket sales',
      color: 'green',
      icon: '💰'
    },
    {
      title: 'Total Fees Earned',
      value: `${totalFeeEarned.toFixed(2)} ETH`,
      description: 'Operator commission',
      color: 'purple',
      icon: '💸'
    },
    {
      title: 'Wallet Balance',
      value: `${actualBalance.toFixed(4)} ETH`,
      description: 'Current balance',
      color: 'green',
      icon: '⚡'
    }
  ];

  const getStatusColor = (status: LotteryStatus) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      case 'upcoming':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDisplayName = (lottery: any) => {
    return lottery.name || `Lottery #${lottery.id.slice(-6)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Operator Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Manage your lottery operations and track performance
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Operator ID</p>
              <p className="text-sm font-mono text-gray-900">
                {currentUser.address.slice(0, 8)}...{currentUser.address.slice(-6)}
              </p>
              <p className="text-sm text-green-600 font-medium">
                Balance: {actualBalance.toFixed(4)} ETH
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  stat.color === 'blue' ? 'bg-blue-100' :
                  stat.color === 'green' ? 'bg-green-100' :
                  stat.color === 'purple' ? 'bg-purple-100' :
                  'bg-orange-100'
                }`}>
                  <span className="text-xl">{stat.icon}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-8 bg-white rounded-lg shadow-md border border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
              <p className="text-gray-600">Manage your lottery operations</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => {
                  refreshBalance();
                  const operatorsData = LocalStorageService.getItem<Operator[]>('operators', []);
                  setOperators(operatorsData);
                  const operator = operatorsData.find(op => op.address === currentUser.address);
                  setCurrentOperator(operator || null);
                }}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                🔄 Refresh
              </button>
              <Link href="/operator/create">
                <Button 
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Create New Lottery
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Recent Lotteries */}
        <Card className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Your Lotteries</h3>
            <div className="flex gap-2">
              <span className="text-sm text-gray-600">
                Showing {operatorLotteries.length} lotteries
              </span>
              <Link href="/lotteries">
                <Button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  View All Public
                </Button>
              </Link>
            </div>
          </div>

          {operatorLotteries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Lottery</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Tickets Sold</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Prize Pool</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {operatorLotteries.map((lottery) => (
                    <tr key={lottery.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{getDisplayName(lottery)}</p>
                          <p className="text-sm text-gray-500">
                            ID: {lottery.id.slice(-8)}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(lottery.status)}`}>
                          {lottery.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-900">{lottery.totalTickets}</td>
                      <td className="py-4 px-4 text-gray-900">{lottery.prizePool.toFixed(2)} ETH</td>
                      <td className="py-4 px-4">
                        <div className="flex space-x-2">
                          <Link href={`/operator/${lottery.id}`}>
                            <Button className="border border-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-50 transition-colors">
                              Manage
                            </Button>
                          </Link>
                          <Link href={`/lotteries/${lottery.id}`}>
                            <Button className="text-gray-600 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors">
                              View
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Lotteries Created Yet</h3>
              <p className="text-gray-500 mb-6">Start by creating your first lottery</p>
              <Link href="/operator/create">
                <Button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                  Create Your First Lottery
                </Button>
              </Link>
            </div>
          )}
        </Card>

        {/* Debug Info (chỉ hiển thị trong development) */}
        {process.env.NODE_ENV === 'development' && (
          <Card className="p-6 mt-8 bg-yellow-50 border-yellow-200">
            <h3 className="text-lg font-semibold text-yellow-800 mb-4">Debug Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>Current Operator:</strong> {currentOperator?.address}</p>
                <p><strong>Total Fee Earned:</strong> {currentOperator?.totalFeeEarned} ETH</p>
                <p><strong>Total Revenue:</strong> {currentOperator?.totalRevenue} ETH</p>
              </div>
              <div>
                <p><strong>User Balance:</strong> {currentUser?.balance} ETH</p>
                <p><strong>Operator Lotteries:</strong> {operatorLotteries.length}</p>
                <p><strong>All Operators Count:</strong> {operators.length}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OperatorDashboard;