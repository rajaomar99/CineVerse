import React, { useMemo } from 'react';
import { ReactComponent as ArmchairIcon } from '../../assets/armchair.svg';
import './SeatSelector.css';

const SeatSelector = ({ seats, layout, selectedSeats, onToggleSeat, maxSeats }) => {
  const aisleAfterCol = layout?.aisleAfterCol ?? [];

  const { rows, colCount } = useMemo(() => {
    if (!Array.isArray(seats) || seats.length === 0) {
      return { rows: [], colCount: 0 };
    }

    const rowsMap = new Map();
    let maxCol = 0;

    seats.forEach((seat) => {
      const rowIndex = Number.isFinite(seat?.rowIndex) ? seat.rowIndex : 0;
      const colIndex = Number.isFinite(seat?.colIndex) ? seat.colIndex : 0;
      const rowLabel = seat?.rowLabel || String.fromCharCode(65 + (rowIndex % 26));
      maxCol = Math.max(maxCol, colIndex);

      if (!rowsMap.has(rowIndex)) {
        rowsMap.set(rowIndex, { label: rowLabel, seats: {} });
      }
      rowsMap.get(rowIndex).seats[colIndex] = seat;
    });

    const sortedRows = [...rowsMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, row]) => row);

    const derivedColCount = Math.max(layout?.cols ?? maxCol + 1, 0);

    return { rows: sortedRows, colCount: derivedColCount };
  }, [seats, layout?.cols]);

  if (!rows.length) {
    return <div className="seat-selector seat-selector--empty">No seats available</div>;
  }

  const colOrder = Array.from({ length: colCount }, (_, i) => i);

  const renderSeatOrGap = (row, colIdx) => {
    const seat = row.seats[colIdx];
    if (!seat) {
      return <span key={colIdx} className="seat-selector__gap" />;
    }
    const isSelected = selectedSeats.some((s) => s.seatid === seat.seatid);
    const isDisabled = seat.Availability === 'booked';
    const canSelect = !isDisabled && (isSelected || selectedSeats.length < maxSeats);

    return (
      <button
        key={seat.seatid}
        type="button"
        className={`seat-selector__seat ${isSelected ? 'selected' : ''} ${isDisabled ? 'booked' : ''}`}
        disabled={isDisabled}
        onClick={() => canSelect && onToggleSeat(seat.seatid, seat.seatnumber)}
        title={`Row ${row.label}, Seat ${seat.seatnumber}`}
      >
        <ArmchairIcon
          className="seat-selector__icon"
          style={{
            fill: isDisabled ? '#dc2626' : isSelected ? '#3b82f6' : '#22c55e',
          }}
        />
        <span className="seat-selector__number">{seat.seatnumber}</span>
      </button>
    );
  };

  return (
    <div className="seat-selector">
      <div className="seat-selector__screen">SCREEN</div>

      <div className="seat-selector__grid">
        <div className="seat-selector__row seat-selector__row--header">
          <span className="seat-selector__row-label" />
          <div className="seat-selector__seats">
            {colOrder.flatMap((colIdx) => {
              const els = [<span key={colIdx} className="seat-selector__col-header">{colIdx + 1}</span>];
              if (aisleAfterCol.includes(colIdx)) {
                els.push(<span key={`a-${colIdx}`} className="seat-selector__aisle seat-selector__aisle--header" />);
              }
              return els;
            })}
          </div>
        </div>

        {rows.map((row) => (
          <div key={row.label} className="seat-selector__row">
            <span className="seat-selector__row-label">{row.label}</span>
            <div className="seat-selector__seats">
              {colOrder.flatMap((colIdx) => {
                const els = [renderSeatOrGap(row, colIdx)];
                if (aisleAfterCol.includes(colIdx)) {
                  els.push(<span key={`aisle-${row.label}-${colIdx}`} className="seat-selector__aisle" />);
                }
                return els;
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="seat-selector__legend">
        <span><span className="legend-dot available" /> Available</span>
        <span><span className="legend-dot selected" /> Selected</span>
        <span><span className="legend-dot booked" /> Booked</span>
      </div>
    </div>
  );
};

export default SeatSelector;
