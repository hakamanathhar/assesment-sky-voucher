'use client';

import { useState, useEffect, useCallback } from 'react';
import type { GeneratedVoucher } from '@/components/VoucherForm';

const AIRCRAFT_LAYOUTS = {
  'ATR': { rows: 18, seats: ['A', 'C', 'D', 'F'], label: 'ATR 72' },
  'Airbus 320': { rows: 32, seats: ['A', 'B', 'C', 'D', 'E', 'F'], label: 'Airbus 320' },
  'Boeing 737 Max': { rows: 32, seats: ['A', 'B', 'C', 'D', 'E', 'F'], label: 'Boeing 737 Max' },
} as const;

type AircraftType = keyof typeof AIRCRAFT_LAYOUTS;

type SeatLayoutProps = {
  lastGenerated?: GeneratedVoucher | null;
  refreshKey?: number;
};

export default function SeatLayoutReference({ lastGenerated = null, refreshKey = 0 }: SeatLayoutProps) {
  const [selectedAircraft, setSelectedAircraft] = useState<AircraftType>('ATR');
  const [filterFlight, setFilterFlight] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [assignedSeats, setAssignedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  const layout = AIRCRAFT_LAYOUTS[selectedAircraft];
  const allSeatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

  // All filters must be filled to fetch
  const allFiltersFilled = filterFlight.trim() !== '' && filterDate !== '';

  // Check if the last-generated voucher matches current filters
  const lastGeneratedMatchesFilters =
    lastGenerated !== null &&
    allFiltersFilled &&
    filterFlight.trim().toUpperCase() === lastGenerated.flightNumber.toUpperCase() &&
    filterDate === lastGenerated.date &&
    selectedAircraft === lastGenerated.aircraft;

  // Only include highlighted seats if filters match
  const highlightedSeats = lastGeneratedMatchesFilters ? lastGenerated.seats : [];

  const fetchAssignedSeats = useCallback(async () => {
    if (!allFiltersFilled) {
      setAssignedSeats([]);
      setHasFetched(false);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('flightNumber', filterFlight.trim());
      params.set('date', filterDate);
      params.set('aircraftType', selectedAircraft);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/seats?${params.toString()}`, {
        headers: { 'Accept': 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        setAssignedSeats(data.assigned_seats || []);
        setHasFetched(true);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [filterFlight, filterDate, selectedAircraft, allFiltersFilled]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchAssignedSeats();
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchAssignedSeats, refreshKey]);

  // Only show assigned status when all filters are active
  const showAssigned = allFiltersFilled && hasFetched;
  // Combine: fetched assigned seats + highlighted (only if filters match)
  const allAssigned = showAssigned ? [...new Set([...assignedSeats, ...highlightedSeats])] : [];

  return (
    <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-4 text-center">✈️ Seat Layout Reference</h3>

      {/* Flight Filters */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div>
          <label className="block text-[11px] font-medium text-white/50 mb-1">Flight Number</label>
          <input
            type="text"
            value={filterFlight}
            onChange={(e) => setFilterFlight(e.target.value.toUpperCase())}
            placeholder="e.g. GA102"
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-white/30 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-white/50 mb-1">Flight Date</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all [&::-webkit-calendar-picker-indicator]:invert"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-white/50 mb-1">Aircraft Type</label>
          <select
            value={selectedAircraft}
            onChange={(e) => setSelectedAircraft(e.target.value as AircraftType)}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all [&>option]:text-gray-900"
          >
            {(Object.keys(AIRCRAFT_LAYOUTS) as AircraftType[]).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter status */}
      {!allFiltersFilled && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-center">
          <span className="text-white/40 text-xs">
            Fill in <span className="text-indigo-300">Flight Number</span> &amp; <span className="text-indigo-300">Flight Date</span> to view assigned seats
          </span>
        </div>
      )}

      {allFiltersFilled && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs">
            {loading ? (
              <span className="text-white/40 flex items-center gap-1.5">
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading...
              </span>
            ) : allAssigned.length > 0 ? (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                {allAssigned.length} seat{allAssigned.length !== 1 ? 's' : ''} assigned
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                No seats assigned
              </span>
            )}
          </div>
          <button
            onClick={() => { setFilterFlight(''); setFilterDate(''); setAssignedSeats([]); setHasFetched(false); }}
            className="text-white/30 hover:text-white/60 text-xs underline transition-colors"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Layout Info */}
      <div className="grid grid-cols-3 gap-3 mb-5 text-center">
        <div className="bg-white/5 rounded-lg p-3 border border-white/10">
          <div className="text-white/50 text-xs">Rows</div>
          <div className="text-white font-bold text-lg">1–{layout.rows}</div>
        </div>
        <div className="bg-white/5 rounded-lg p-3 border border-white/10">
          <div className="text-white/50 text-xs">Seats/Row</div>
          <div className="text-white font-bold text-lg">{layout.seats.join(', ')}</div>
        </div>
        <div className="bg-white/5 rounded-lg p-3 border border-white/10">
          <div className="text-white/50 text-xs">Total Seats</div>
          <div className="text-white font-bold text-lg">{layout.rows * layout.seats.length}</div>
        </div>
      </div>

      {/* Visual Seat Map */}
      <div className="max-h-80 overflow-y-auto pr-1 custom-scrollbar">
        {/* Header Row */}
        <div className="flex items-center justify-center gap-1 mb-2 sticky top-0 bg-slate-900/90 backdrop-blur-sm py-1 z-10">
          <div className="w-8 text-center text-white/30 text-xs font-mono">Row</div>
          {allSeatLetters.map((letter, i) => {
            const isValid = layout.seats.includes(letter);
            return (
              <div key={letter} className="flex items-center">
                <div className={`w-7 text-center text-xs font-bold ${isValid ? 'text-indigo-300' : 'text-white/10'}`}>
                  {letter}
                </div>
                {i === 2 && <div className="w-4" />}
              </div>
            );
          })}
        </div>

        {/* Seat Rows */}
        {Array.from({ length: layout.rows }, (_, rowIdx) => {
          const row = rowIdx + 1;
          return (
            <div key={row} className="flex items-center justify-center gap-1 mb-0.5">
              <div className="w-8 text-center text-white/40 text-xs font-mono">{row}</div>
              {allSeatLetters.map((letter, i) => {
                const isValid = layout.seats.includes(letter);
                const seatId = `${row}${letter}`;
                const isNewlyAssigned = highlightedSeats.includes(seatId);
                const isExistingAssigned = showAssigned && assignedSeats.includes(seatId) && !isNewlyAssigned;
                const isAssigned = isNewlyAssigned || isExistingAssigned;

                let seatClasses = '';
                if (!isValid) {
                  seatClasses = 'bg-transparent';
                } else if (isNewlyAssigned) {
                  seatClasses = 'bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-900 shadow-md shadow-yellow-500/30 scale-110';
                } else if (isExistingAssigned) {
                  seatClasses = 'bg-gradient-to-br from-red-500/80 to-orange-500/80 text-white shadow-sm shadow-red-500/20';
                } else {
                  seatClasses = 'bg-white/10 text-white/30 hover:bg-white/20 hover:text-white/60';
                }

                return (
                  <div key={letter} className="flex items-center">
                    <div
                      className={`w-7 h-6 rounded-sm flex items-center justify-center text-[9px] font-bold transition-all ${seatClasses}`}
                      title={isValid ? `${seatId}${isAssigned ? ' (Assigned)' : ' (Available)'}` : ''}
                    >
                      {isValid && isAssigned ? seatId : ''}
                    </div>
                    {i === 2 && <div className="w-4" />}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mt-4 justify-center text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-white/10" />
          <span className="text-white/40">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-gradient-to-br from-yellow-400 to-amber-500" />
          <span className="text-white/40">Just Assigned</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-gradient-to-br from-red-500/80 to-orange-500/80" />
          <span className="text-white/40">Previously Assigned</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-transparent border border-white/10 border-dashed" />
          <span className="text-white/40">N/A</span>
        </div>
      </div>
    </div>
  );
}
