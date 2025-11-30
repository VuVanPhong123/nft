// /app/auth/login/page.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { WalletService } from '@/src/services/walletService';

export default function LoginPage() {
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!WalletService.validatePrivateKey(privateKey)) {
      setError('Private key không hợp lệ');
      return;
    }

    const success = login(privateKey);
    if (success) {
      router.push('/');
    } else {
      setError('Private key không tồn tại');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Đăng nhập vào ví
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="privateKey" className="sr-only">
              Private Key
            </label>
            <input
              id="privateKey"
              name="privateKey"
              type="password"
              required
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Nhập private key của bạn"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Đăng nhập
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => router.push('/auth/register')}
              className="text-indigo-600 hover:text-indigo-500"
            >
              Chưa có ví? Tạo ví mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}