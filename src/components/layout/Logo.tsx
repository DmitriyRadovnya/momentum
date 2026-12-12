import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/today" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-btn bg-primary text-lg font-bold text-white">
        M
      </span>
      <span className="text-lg font-bold tracking-tight">Momentum</span>
    </Link>
  );
}