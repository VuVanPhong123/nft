// /app/auth/profile/page.tsx
'use client';

import { useAuth } from '@/src/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ProfilePage() {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  if (!currentUser) {
    router.push('/auth/login');
    return null;
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Wallet Profile</h1>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa chỉ ví
                </label>
                <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-md">
                  <code className="text-sm">{currentUser.address}</code>
                  <button
                    onClick={() => copyToClipboard(currentUser.address)}
                    className="ml-4 text-indigo-600 hover:text-indigo-500 text-sm"
                  >
                    {copied ? 'Đã copy!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số dư
                </label>
                <div className="text-2xl font-bold text-green-600">
                  {currentUser.balance} ETH
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loại ví
                </label>
                <div className="text-sm text-gray-900">
                  {currentUser.isOperator ? 'Operator Wallet' : 'User Wallet'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày tạo
                </label>
                <div className="text-sm text-gray-900">
                  {new Date(currentUser.createdAt).toLocaleDateString('vi-VN')}
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}