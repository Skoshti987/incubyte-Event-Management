function rowLabel(index) {
  let n = index;
  let label = '';
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

function buildSeatLayout(totalSeats, preferredCols) {
  const count = Math.max(0, Math.floor(Number(totalSeats) || 0));
  const cols = preferredCols && preferredCols >= 4 && preferredCols <= 20
    ? Math.floor(preferredCols)
    : count <= 32 ? 8 : 10;

  const rows = count === 0 ? 0 : Math.ceil(count / cols);
  const vipRowCount = rows >= 4 ? 2 : rows >= 2 ? 1 : 0;
  const seats = [];

  for (let i = 0; i < count; i += 1) {
    const r = Math.floor(i / cols);
    const c = (i % cols) + 1;
    const row = rowLabel(r);
    seats.push({
      seatId: `${row}${c}`,
      row,
      number: c,
      tier: r < vipRowCount ? 'VIP' : 'Standard',
      status: 'available',
    });
  }

  return { rows, cols, seats };
}

function appendSeatsToLayout(currentLayout, extraSeats) {
  const addCount = Math.max(0, Math.floor(Number(extraSeats) || 0));
  if (addCount === 0) return currentLayout;

  const cols = currentLayout?.cols || 10;
  const existingSeats = Array.isArray(currentLayout?.seats) ? [...currentLayout.seats] : [];
  const startIndex = existingSeats.length;
  const newTotal = startIndex + addCount;
  const rows = Math.ceil(newTotal / cols);
  const existingIds = new Set(existingSeats.map((s) => s.seatId));

  let cursor = startIndex;
  for (let i = 0; i < addCount; i += 1) {
    let seatId;
    let r;
    let c;
    let row;
    do {
      r = Math.floor(cursor / cols);
      c = (cursor % cols) + 1;
      row = rowLabel(r);
      seatId = `${row}${c}`;
      cursor += 1;
    } while (existingIds.has(seatId));

    existingIds.add(seatId);
    existingSeats.push({
      seatId,
      row,
      number: c,
      tier: 'Standard',
      status: 'available',
    });
  }

  return { rows, cols, seats: existingSeats };
}

module.exports = {
  rowLabel,
  buildSeatLayout,
  appendSeatsToLayout,
};
