'use client';

import { useState } from 'react';

type VoucherFormData = {
  name: string;
  id: string;
  flightNumber: string;
  date: string;
  aircraft: string;
};

export type GeneratedVoucher = {
  seats: string[];
  aircraft: string;
  flightNumber: string;
  date: string;
};

type VoucherFormProps = {
  onGenerated?: (voucher: GeneratedVoucher) => void;
};

export default function VoucherForm({ onGenerated }: VoucherFormProps) {
  const [formData, setFormData] = useState<VoucherFormData>({
    name: '',
    id: '',
    flightNumber: '',
    date: '',
    aircraft: 'ATR',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seats, setSeats] = useState<string[] | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSeats(null);
  };

  const generateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSeats(null);

    try {
      // 1. Check if vouchers already exist
      const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          flightNumber: formData.flightNumber,
          date: formData.date,
        }),
      });

      if (!checkRes.ok) {
        throw new Error('Failed to check voucher existence');
      }

      const checkData = await checkRes.json();
      if (checkData.exists) {
        setError('Vouchers have already been generated for that flight and date.');
        setLoading(false);
        return;
      }

      // 2. Generate new vouchers
      const generateRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData),
      });

      const generateData = await generateRes.json();

      if (!generateRes.ok) {
        throw new Error(generateData.message || 'Failed to generate vouchers');
      }

      if (generateData.success) {
        setSeats(generateData.seats);
        onGenerated?.({
          seats: generateData.seats,
          aircraft: formData.aircraft,
          flightNumber: formData.flightNumber,
          date: formData.date,
        });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20 relative z-10">
      <h2 className="text-3xl font-extrabold text-white mb-6 text-center drop-shadow-md">Assign Vouchers</h2>
      <form onSubmit={generateVoucher} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-white/90 mb-1">Crew Name</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-white/50 transition-all"
            placeholder="Sarah"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/90 mb-1">Crew ID</label>
            <input
              type="text"
              name="id"
              required
              value={formData.id}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-white/50 transition-all"
              placeholder="98123"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/90 mb-1">Flight Number</label>
            <input
              type="text"
              name="flightNumber"
              required
              value={formData.flightNumber}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-white/50 transition-all uppercase"
              placeholder="GA102"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/90 mb-1">Flight Date</label>
            <input
              type="date"
              name="date"
              required
              value={formData.date}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white transition-all [&::-webkit-calendar-picker-indicator]:invert"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/90 mb-1">Aircraft Type</label>
            <select
              name="aircraft"
              required
              value={formData.aircraft}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white [&>option]:text-gray-900 transition-all"
            >
              <option value="ATR">ATR</option>
              <option value="Airbus 320">Airbus 320</option>
              <option value="Boeing 737 Max">Boeing 737 Max</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-100 text-sm animate-pulse">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg transform transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            'Generate Vouchers'
          )}
        </button>
      </form>

      {seats && (
        <div className="mt-8 p-6 bg-white/5 border border-white/20 rounded-xl backdrop-blur-md">
          <h3 className="text-xl font-bold text-white text-center mb-4">Voucher Seats Assigned! 🎉</h3>
          <div className="flex justify-center gap-4">
            {seats.map((seat, index) => (
              <div key={index} className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg flex items-center justify-center border-2 border-white/30 transform hover:scale-110 transition-transform">
                <span className="text-2xl font-black text-white">{seat}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
