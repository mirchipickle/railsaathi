export function RailSaathiLogo({
  variant = "light",
  subtitle = "Ticket Companion",
}: {
  variant?: "light" | "dark";
  subtitle?: string;
}) {
  const titleColor = variant === "light" ? "text-[#123524]" : "text-white";
  const subColor =
    variant === "light" ? "text-[#4b5d52]" : "text-[#d9e5dd]";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123524] shadow-sm ring-1 ring-[#d97706]/40"
      >
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="9"
            y="6"
            width="22"
            height="21"
            rx="5"
            stroke="#FAF6EE"
            strokeWidth="2.4"
          />
          <rect
            x="13"
            y="10"
            width="14"
            height="7"
            rx="2"
            fill="#F59E0B"
          />
          <circle cx="14.5" cy="21.5" r="1.7" fill="#FAF6EE" />
          <circle cx="25.5" cy="21.5" r="1.7" fill="#FAF6EE" />
          <path
            d="M14 28L10 34M26 28L30 34M12 31.5H28"
            stroke="#F59E0B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`text-lg font-bold tracking-tight ${titleColor}`}>
          RailSaathi
        </div>
        <div className={`text-xs font-medium ${subColor}`}>{subtitle}</div>
      </div>
    </div>
  );
}
