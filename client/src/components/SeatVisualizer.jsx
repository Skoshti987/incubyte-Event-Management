import { useMemo } from 'react';
import { Crown, Sparkles, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function SeatVisualizer({
  seatLayout,
  selectedSeats,
  onToggleSeat,
  onClearSelection,
  onAutoPick,
  ticketPrice,
  vipPrice,
  disabled = false,
}) {
  const seats = seatLayout?.seats || [];
  const effectiveVipPrice = vipPrice ?? ticketPrice;
  const hasVipTier = seats.some((s) => s.tier === 'VIP');

  const rows = useMemo(() => {
    const map = new Map();
    for (const seat of seats) {
      if (!map.has(seat.row)) map.set(seat.row, []);
      map.get(seat.row).push(seat);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.number - b.number);
    }
    return Array.from(map.entries());
  }, [seats]);

  const selectedSet = useMemo(() => new Set(selectedSeats), [selectedSeats]);

  if (!seats.length) {
    return (
      <div className="glass-surface rounded-2xl p-6 text-center text-sm text-slate-400">
        No interactive seat layout configured for this event.
      </div>
    );
  }

  return (
    <div className="glass-surface rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-bold text-white">Interactive Seating Map</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Click available seats to pick exact spots, or use quick auto-pick.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!disabled && (
            <>
              <button
                type="button"
                onClick={() => onAutoPick(2)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Best 2 Seats
              </button>
              {selectedSeats.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear ({selectedSeats.length})
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Stage / Screen Indicator */}
      <div className="mb-7 flex flex-col items-center">
        <div className="h-2.5 w-4/5 max-w-md rounded-t-full bg-gradient-to-r from-cyan-400/15 via-violet-400 to-fuchsia-400/15 shadow-[0_0_28px_rgba(139,92,246,0.55)]" />
        <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-cyan-300/80">
          Stage / Main Screen
        </span>
      </div>

      {/* Seat Rows */}
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex w-fit flex-col gap-2.5 px-2">
          {rows.map(([rowName, rowSeats]) => {
            const isVipRow = rowSeats.some((s) => s.tier === 'VIP');
            return (
              <div key={rowName} className="flex items-center gap-2 sm:gap-3">
                <span className="w-6 text-right font-mono text-xs font-semibold text-slate-400 flex items-center justify-end gap-1">
                  {isVipRow && <Crown className="h-3 w-3 text-amber-400" />}
                  {rowName}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {rowSeats.map((seat) => {
                    const isBooked = seat.status === 'booked';
                    const isSelected = selectedSet.has(seat.seatId);
                    const isVip = seat.tier === 'VIP';
                    const seatRate = isVip ? effectiveVipPrice : ticketPrice;

                    let seatClasses =
                      'border-white/10 bg-[#14192e] text-slate-200 hover:border-cyan-400/70 hover:bg-cyan-500/15';

                    if (isBooked) {
                      seatClasses =
                        'border-white/[0.04] bg-[#0a0c18] text-slate-700 cursor-not-allowed opacity-55';
                    } else if (isSelected) {
                      seatClasses =
                        'border-fuchsia-300 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/45 scale-105';
                    } else if (isVip) {
                      seatClasses =
                        'border-amber-400/50 bg-amber-500/10 text-amber-200 hover:border-amber-300 hover:bg-amber-500/25';
                    }

                    return (
                      <button
                        key={seat.seatId}
                        type="button"
                        disabled={isBooked || disabled}
                        onClick={() => onToggleSeat(seat.seatId)}
                        title={`Seat ${seat.seatId} (${seat.tier}) — ${
                          isBooked ? 'Booked' : formatCurrency(seatRate)
                        }`}
                        className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold transition-all ${seatClasses}`}
                      >
                        {seat.number}
                      </button>
                    );
                  })}
                </div>

                <span className="w-5 text-left font-mono text-xs font-semibold text-slate-500">
                  {rowName}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-white/[0.07] pt-4 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-white/15 bg-[#14192e]" />
          <span>Standard ({formatCurrency(ticketPrice)})</span>
        </div>
        {hasVipTier && (
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-amber-400/55 bg-amber-500/15" />
            <span>VIP Front ({formatCurrency(effectiveVipPrice)})</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-fuchsia-300 bg-gradient-to-br from-violet-500 to-fuchsia-600" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-white/5 bg-[#0a0c18] opacity-60" />
          <span className="text-slate-500">Booked</span>
        </div>
      </div>
    </div>
  );
}
