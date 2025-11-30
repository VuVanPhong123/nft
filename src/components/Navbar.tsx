'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isConnected, connectWallet, disconnectWallet } = useApp();
  const { currentUser, isAuthenticated, logout } = useAuth();

  // Format address để hiển thị
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Lấy balance để hiển thị
    const displayBalance = currentUser?.balance || 0;

  return (
    <nav className="bg-white shadow-lg border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">NL</span>
            </div>
            <span className="font-bold text-xl text-gray-900">NFT Lottery</span>
          </Link>

          {/* Navigation Links - ALWAYS VISIBLE */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors">
              Home
            </Link>
            <Link href="/lotteries" className="text-gray-700 hover:text-blue-600 transition-colors">
              Lotteries
            </Link>
            <Link href="/demo" className="text-gray-700 hover:text-blue-600 transition-colors">
              Demo Panel
            </Link>
            {(isConnected || isAuthenticated) && (
              <>
                <Link href="/my-tickets" className="text-gray-700 hover:text-blue-600 transition-colors">
                  My Tickets
                </Link>
                <Link href="/operator" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Operator
                </Link>
              </>
            )}
          </div>

          {/* Wallet Connection & User Info */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              // Hiển thị cho hệ thống auth mới (ƯU TIÊN)
              <div className="flex items-center space-x-3">
                {/* Balance Display */}
                <div className="hidden sm:flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-700 text-sm font-medium">
                    {displayBalance.toFixed(4)} ETH
                  </span>
                </div>

                {/* User Info */}
                <div className="flex items-center space-x-2">
                  <div className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                    {formatAddress(currentUser?.address || '')}
                  </div>
                  {currentUser?.isOperator && (
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      Operator
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2">
                  <Link
                    href="/auth/profile"
                    className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={logout}
                    className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : isConnected ? (
              // Hiển thị cho hệ thống cũ (Fallback)
              <div className="flex items-center space-x-3">
                {/* Balance Display */}
                <div className="hidden sm:flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-700 text-sm font-medium">
                    {displayBalance.toFixed(4)} ETH
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                    {formatAddress(user?.address || '')}
                  </div>
                  {user?.isOperator && (
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      Operator
                    </span>
                  )}
                </div>
                <button
                  onClick={disconnectWallet}
                  className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              // Hiển thị khi chưa đăng nhập
              <div className="flex items-center space-x-3">
                {/* Demo Panel Link - Always visible */}
                <Link
                  href="/demo"
                  className="hidden md:block bg-purple-100 text-purple-700 px-4 py-2 rounded-lg text-sm hover:bg-purple-200 transition-colors"
                >
                  🎮 Demo Panel
                </Link>

                {/* Auth Actions */}
                <div className="flex space-x-2">
                  <Link
                    href="/auth/login"
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/register"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all"
                  >
                    Create Wallet
                  </Link>
                </div>

                {/* Legacy Wallet Connect - Optional */}
                <button
                  onClick={connectWallet}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
                >
                  Connect Wallet
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center justify-between py-2 border-t">
          <div className="flex space-x-4 overflow-x-auto">
            <Link href="/" className="text-gray-700 hover:text-blue-600 text-sm whitespace-nowrap">
              Home
            </Link>
            <Link href="/lotteries" className="text-gray-700 hover:text-blue-600 text-sm whitespace-nowrap">
              Lotteries
            </Link>
            <Link href="/demo" className="text-gray-700 hover:text-blue-600 text-sm whitespace-nowrap">
              Demo
            </Link>
            {(isConnected || isAuthenticated) && (
              <>
                <Link href="/my-tickets" className="text-gray-700 hover:text-blue-600 text-sm whitespace-nowrap">
                  My Tickets
                </Link>
                <Link href="/operator" className="text-gray-700 hover:text-blue-600 text-sm whitespace-nowrap">
                  Operator
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};