// /app/auth/register/page.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [newWallet, setNewWallet] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleCreateWallet = () => {
    const wallet = register();
    setNewWallet(wallet);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Tạo ví mới
          </h2>
        </div>

        {!newWallet ? (
          <div className="text-center">
            <p className="mb-4 text-gray-600">
              Tạo một ví mới để tham gia lottery
            </p>
            <button
              onClick={handleCreateWallet}
              className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Tạo Ví Mới
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <p className="text-yellow-800 font-bold mb-2">
                ⚠️ Lưu ý quan trọng
              </p>
              <p className="text-yellow-700 text-sm">
                Hãy lưu lại private key của bạn ở nơi an toàn. 
                Bạn sẽ cần nó để đăng nhập lại sau này.
              </p>
            </div>

            <div className="bg-gray-100 rounded-md p-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Địa chỉ ví
              </label>
              <div className="flex justify-between items-center">
                <code className="text-sm">{newWallet.address}</code>
                <button
                  onClick={() => copyToClipboard(newWallet.address)}
                  className="ml-2 text-indigo-600 hover:text-indigo-500"
                >
                  {copied ? 'Đã copy!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <label className="block text-sm font-medium text-red-700 mb-1">
                Private Key (Bí mật)
              </label>
              <div className="flex justify-between items-center">
                <code className="text-sm">{newWallet.privateKey}</code>
                <button
                  onClick={() => copyToClipboard(newWallet.privateKey)}
                  className="ml-2 text-red-600 hover:text-red-500"
                >
                  {copied ? 'Đã copy!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <label className="block text-sm font-medium text-green-700 mb-1">
                Số dư ban đầu
              </label>
              <p className="text-lg font-bold">{newWallet.balance} ETH</p>
            </div>

            <button
              onClick={handleContinue}
              className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              Tiếp tục đến Lottery
            </button>
          </div>
        )}
      </div>
    </div>
  );
}