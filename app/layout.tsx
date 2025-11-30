import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '../src/contexts/AppContext';
import { AuthProvider } from '../src/contexts/AuthContext'; // ← THÊM DÒNG NÀY
import { Navbar } from '../src/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NFT Lottery Platform',
  description: 'Decentralized NFT Lottery Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider> 
          <AppProvider>
            <div className="min-h-screen bg-gray-50">
              <Navbar />
              {children}
            </div>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}