'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { href: '/operator', label: 'Dashboard', icon: '📊' },
  { href: '/operator/create', label: 'Create Lottery', icon: '🎯' },
  { href: '/lotteries', label: 'Browse Lotteries', icon: '🎪' },
  { href: '/my-tickets', label: 'My Tickets', icon: '🎫' },
];

export const OperatorSidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-white shadow-lg h-screen p-4 fixed left-0 top-0 overflow-y-auto">
      {/* Logo/Brand */}
      <div className="mb-8 pt-4">
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">NL</span>
          </div>
          <span className="font-bold text-xl text-gray-800">NFT Lottery</span>
        </Link>
        <div className="mt-2">
          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            Operator Mode
          </span>
        </div>
      </div>
      
      {/* Navigation */}
      <nav>
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  pathname === item.href
                    ? 'bg-blue-100 text-blue-700 font-semibold border-r-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Help Section */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-2">Need Help?</h3>
        <p className="text-sm text-gray-600 mb-3">
          Check our documentation for operator guides and best practices.
        </p>
        <div className="space-y-2">
          <button className="block w-full text-left text-sm text-blue-600 hover:text-blue-800 py-1">
            📚 Operator Documentation
          </button>
          <button className="block w-full text-left text-sm text-blue-600 hover:text-blue-800 py-1">
            💬 Contact Support
          </button>
          <button className="block w-full text-left text-sm text-blue-600 hover:text-blue-800 py-1">
            ⚙️ Platform Settings
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-8 p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white">
        <h3 className="font-semibold mb-3">Quick Stats</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Active Lotteries</span>
            <span className="font-semibold">3</span>
          </div>
          <div className="flex justify-between">
            <span>Total Revenue</span>
            <span className="font-semibold">2.5 ETH</span>
          </div>
          <div className="flex justify-between">
            <span>Your Earnings</span>
            <span className="font-semibold">0.8 ETH</span>
          </div>
        </div>
      </div>
    </div>
  );
};