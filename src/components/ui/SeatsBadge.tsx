export default function SeatsBadge({ seatsLeft }: { seatsLeft: number }) {
  if (seatsLeft <= 0) {
    return (
      <span className="inline-flex items-center rounded-pill border border-red-200 bg-danger-bg px-2.5 py-0.5 text-xs font-semibold text-danger">
        Full
      </span>
    );
  }

  if (seatsLeft <= 3) {
    return (
      <span className="inline-flex items-center rounded-pill border border-amber-200 bg-warning-bg px-2.5 py-0.5 text-xs font-semibold text-warning">
        {seatsLeft === 1 ? "1 seat left" : `${seatsLeft} seats left`}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-pill border border-green-200 bg-success-bg px-2.5 py-0.5 text-xs font-semibold text-success">
      {seatsLeft} seats left
    </span>
  );
}
