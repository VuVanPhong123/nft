// /src/components/blockchain/WalletBalance.tsx
'use client';

import { useAuth } from '@/src/contexts/AuthContext';

export const WalletBalance: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Số dư ví</h3>
      <div className="text-2xl font-bold text-green-600">
        {currentUser.balance} ETH
      </div>
      <div className="text-sm text-gray-500 mt-1">
        {currentUser.address.slice(0, 8)}...{currentUser.address.slice(-6)}
      </div>
    </div>
  );
};