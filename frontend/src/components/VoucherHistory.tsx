'use client';

import { useEffect, useState } from 'react';

type VoucherRecord = {
  id: number;
  crew_name: string;
  crew_id: string;
  flight_number: string;
  flight_date: string;
  aircraft_type: string;
  seats: string[];
  created_at: string;
};

export default function VoucherHistory({ refreshKey }: { refreshKey: number }) {
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVouchers = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vouchers`, {
          headers: { 'Accept': 'application/json' },
        });
        if (res.ok) {
          const data = await res.json();
          setVouchers(Array.isArray(data) ? data : data.data || []);
        }
      } catch {
        // Silently fail — backend might not be running
      } finally {
        setLoading(false);
      }
    };
    fetchVouchers();
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 text-center">📋 Generated Vouchers</h3>
        <div className="flex justify-center py-8">
          <svg className="animate-spin h-6 w-6 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-4 text-center">📋 Generated Vouchers</h3>

      {vouchers.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">🎫</div>
          <p className="text-white/40 text-sm">No vouchers generated yet.</p>
          <p className="text-white/30 text-xs mt-1">Use the form above to assign seats.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
          {vouchers.map((v) => (
            <div
              key={v.id}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold text-sm">{v.flight_number}</span>
                  <span className="text-white/30 text-xs">•</span>
                  <span className="text-white/50 text-xs">
                    {new Date(v.flight_date).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">
                  {v.aircraft_type}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-white/40 text-xs">
                  <span className="text-white/60">{v.crew_name}</span>
                  <span className="mx-1.5">·</span>
                  <span>ID: {v.crew_id}</span>
                </div>
                <div className="flex gap-1.5">
                  {v.seats.map((seat, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center justify-center w-9 h-7 rounded-md bg-gradient-to-br from-indigo-500/80 to-purple-600/80 text-white text-xs font-bold shadow-sm group-hover:shadow-indigo-500/20 transition-shadow"
                    >
                      {seat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {vouchers.length > 0 && (
        <div className="mt-3 text-center text-white/30 text-xs">
          {vouchers.length} voucher{vouchers.length !== 1 ? 's' : ''} generated
        </div>
      )}
    </div>
  );
}
