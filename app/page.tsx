'use client';
import Link from 'next/link';
import LotteryCard from '../src/components/LotteryCard';
import { useLottery } from '../src/hooks/useLottery';

export default function HomePage() {
  const { lotteries, loading, error } = useLottery();
  
  // Hiển thị loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading lotteries...</p>
        </div>
      </div>
    );
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Lotteries</h2>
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

  const openLotteries = lotteries.filter(lottery => 
    lottery.status === 'open' || lottery.status === 'upcoming'
  ).slice(0, 6);

  const stats = {
    totalLotteries: lotteries.length,
    totalTickets: lotteries.reduce((sum, lottery) => sum + lottery.totalTickets, 0),
    totalPrizes: lotteries.reduce((sum, lottery) => sum + lottery.prizePool, 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Hero Section - Colorful */}
      <section className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
          <div className="absolute top-0 right-0 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
          <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-green-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-28">
          <div className="text-center">
            {/* Animated Logo */}
            <div className="w-32 h-32 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-yellow-500/40 animate-bounce">
              <span className="text-5xl">🎰</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-yellow-200 to-cyan-200 bg-clip-text text-transparent">
              NFT Lottery
            </h1>
            <p className="text-2xl md:text-3xl mb-8 opacity-95 max-w-3xl mx-auto leading-relaxed font-light">
              Buy unique NFT lottery tickets. 
              <span className="block text-yellow-300 font-semibold mt-2">
                Transparent, decentralized, and fair.
              </span>
            </p>
            <p className="text-lg text-cyan-200 mb-12 font-medium">
              Powered by blockchain technology
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link 
                href="/lotteries"
                className="group bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 px-10 py-5 rounded-2xl font-bold text-xl hover:from-yellow-300 hover:to-orange-400 transition-all transform hover:scale-110 shadow-2xl shadow-yellow-500/40 hover:shadow-yellow-500/60 flex items-center gap-3"
              >
                <span className="text-2xl">🎫</span>
                Explore Lotteries
                <span className="group-hover:translate-x-2 transition-transform">→</span>
              </Link>
              <Link 
                href="/operator"
                className="group border-2 border-white/40 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-white/20 backdrop-blur-sm transition-all transform hover:scale-105 flex items-center gap-3"
              >
                <span className="text-2xl">⚡</span>
                Become Operator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - Colorful */}
      <section className="py-20 bg-gradient-to-b from-white/80 to-transparent">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Active Lotteries */}
            <div className="group text-center">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl p-8 text-white shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-500 group-hover:transform group-hover:scale-105">
                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                  <span className="text-3xl">🎯</span>
                </div>
                <div className="text-5xl font-bold mb-3">{stats.totalLotteries}+</div>
                <div className="text-blue-100 font-semibold text-lg">Active Lotteries</div>
              </div>
            </div>
            
            {/* Tickets Sold */}
            <div className="group text-center">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 text-white shadow-2xl shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-500 group-hover:transform group-hover:scale-105">
                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                  <span className="text-3xl">🎫</span>
                </div>
                <div className="text-5xl font-bold mb-3">{stats.totalTickets}+</div>
                <div className="text-green-100 font-semibold text-lg">Tickets Sold</div>
              </div>
            </div>
            
            {/* Total Prizes */}
            <div className="group text-center">
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl p-8 text-white shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-500 group-hover:transform group-hover:scale-105">
                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                  <span className="text-3xl">💰</span>
                </div>
                <div className="text-5xl font-bold mb-3">{stats.totalPrizes.toFixed(1)}+ ETH</div>
                <div className="text-purple-100 font-semibold text-lg">Total Prizes</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Lotteries - Colorful */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Featured <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Lotteries</span>
            </h2>
            <p className="text-2xl text-gray-600 max-w-3xl mx-auto font-light">
              Discover the most exciting NFT lottery games with massive prize pools
            </p>
          </div>

          {openLotteries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {openLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl shadow-2xl border border-gray-200">
              <div className="w-32 h-32 bg-gradient-to-r from-gray-300 to-gray-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                <span className="text-5xl">😴</span>
              </div>
              <div className="text-3xl font-semibold text-gray-600 mb-6">
                No active lotteries at the moment
              </div>
              <Link 
                href="/operator"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Create the first lottery
                <span className="text-xl">✨</span>
              </Link>
            </div>
          )}

          <div className="text-center mt-16">
            <Link 
              href="/lotteries"
              className="inline-flex items-center gap-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-12 py-5 rounded-2xl font-bold text-xl hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-2xl shadow-green-500/30 hover:shadow-green-500/50"
            >
              🎲 View All Lotteries
              <span className="text-2xl animate-pulse">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works - Colorful */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
              How It Works
            </h2>
            <p className="text-2xl text-gray-300 max-w-3xl mx-auto font-light">
              Simple, transparent, and secure process from ticket purchase to prize distribution
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                step: "1", 
                icon: "🎫", 
                title: "Buy NFT Tickets", 
                desc: "Purchase unique NFT lottery tickets using cryptocurrency. Each ticket is a verifiable digital asset on the blockchain.",
                gradient: "from-blue-500 to-cyan-500"
              },
              { 
                step: "2", 
                icon: "🎲", 
                title: "Wait for Draw", 
                desc: "The lottery operator uses Chainlink VRF for provably fair random number generation. Completely transparent and tamper-proof.",
                gradient: "from-purple-500 to-pink-500"
              },
              { 
                step: "3", 
                icon: "💰", 
                title: "Claim Your Prize", 
                desc: "If you win, automatically receive your prize in your wallet. Fully transparent, secure, and instant payments.",
                gradient: "from-green-500 to-emerald-500"
              }
            ].map((item, index) => (
              <div key={index} className="group text-center">
                <div className={`bg-gradient-to-br ${item.gradient} rounded-3xl p-8 border border-white/20 hover:border-white/40 transition-all duration-500 hover:transform hover:scale-105 relative overflow-hidden`}>
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                  
                  <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl backdrop-blur-sm">
                    {item.icon}
                  </div>
                  <div className="text-4xl font-bold text-transparent bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-6">{item.title}</h3>
                  <p className="text-gray-200 leading-relaxed text-lg">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}