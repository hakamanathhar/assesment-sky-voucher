'use client';

import { useState } from 'react';
import VoucherForm from '@/components/VoucherForm';
import VoucherHistory from '@/components/VoucherHistory';
import SeatLayoutReference from '@/components/SeatLayoutReference';

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastSeats, setLastSeats] = useState<string[]>([]);
  const [lastAircraft, setLastAircraft] = useState<string>('ATR');

  const handleGenerated = (seats: string[], aircraft: string) => {
    setLastSeats(seats);
    setLastAircraft(aircraft);
    setRefreshKey((k) => k + 1);
  };

  return (
    <main className="min-h-screen bg-slate-900 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/30 rounded-full mix-blend-screen filter blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[150px] animate-pulse"></div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 flex items-center justify-center px-4 sm:px-8 pt-12 pb-8">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-12 items-center">
          {/* Left Side text */}
          <div className="flex-1 text-center lg:text-left text-white space-y-6">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-blue-400 via-indigo-300 to-purple-400 drop-shadow-sm">
              Sky Vouchers
            </h1>
            <p className="text-lg md:text-xl text-blue-100/80 font-light max-w-md mx-auto lg:mx-0">
              Assign complimentary flight seats to your lucky passengers in seconds. Secure, random, and collision-free.
            </p>

            <div className="hidden lg:block pt-8 space-y-4">
              <div className="flex items-center gap-4 text-white/70">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">✨</div>
                <span>Randomized Seating</span>
              </div>
              <div className="flex items-center gap-4 text-white/70">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">🔒</div>
                <span>Collision Prevention</span>
              </div>
              <div className="flex items-center gap-4 text-white/70">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">✈️</div>
                <span>Multi-Aircraft Support</span>
              </div>
            </div>
          </div>

          {/* Right side form */}
          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur-2xl opacity-30 animate-pulse"></div>
            <VoucherForm onGenerated={handleGenerated} />
          </div>
        </div>
      </section>

      {/* Bottom Section: Seat Layout + Voucher History */}
      <section className="relative z-10 px-4 sm:px-8 pb-16 pt-4">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Seat Layout Reference */}
          <SeatLayoutReference highlightedSeats={lastSeats} refreshKey={refreshKey} />

          {/* Voucher History List */}
          <VoucherHistory refreshKey={refreshKey} />
        </div>
      </section>
    </main>
  );
}
