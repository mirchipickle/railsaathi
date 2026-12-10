"use client";

import { useState, type ReactNode } from "react";
import {
  formatIstTimestamp,
  type AlternativeCategory,
  type AlternativeJourneyOption,
  type AvailabilityStatusType,
  type TicketColorTone,
} from "@/lib/mockRailwayData";
import {
  OFFICIAL_IRCTC_CHARTS_URL,
  OFFICIAL_IRCTC_URL,
  type AlternativePreferences,
  type ChatLanguage,
  type ChatResponseCard,
  type KnowMoreSection,
} from "@/lib/webChatEngine";

/**
 * Safely renders inline **bold** segments without using innerHTML.
 */
export function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1" />;
        }
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={lineIdx} className="break-words">
            {parts.map((part, idx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={idx} className="font-bold text-[#123524]">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return (
                  <em key={idx} className="text-xs text-[#4B5D52]">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <span key={idx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

const TONE_BADGE_STYLES: Record<TicketColorTone | "neutral", string> = {
  green: "bg-emerald-100 text-emerald-900 border-emerald-300",
  blue: "bg-sky-100 text-sky-900 border-sky-300",
  amber: "bg-amber-100 text-amber-900 border-amber-300",
  red: "bg-rose-100 text-rose-900 border-rose-300",
  neutral: "bg-slate-100 text-slate-800 border-slate-300",
};

const TONE_BORDER_STYLES: Record<TicketColorTone | "neutral", string> = {
  green: "border-emerald-300 bg-emerald-50/40",
  blue: "border-sky-300 bg-sky-50/40",
  amber: "border-amber-300 bg-amber-50/40",
  red: "border-rose-300 bg-rose-50/40",
  neutral: "border-[#123524]/15 bg-[#FAF6EE]/60",
};

const AVAILABILITY_STYLES: Record<AvailabilityStatusType, string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-900 border-emerald-300",
  RAC: "bg-sky-100 text-sky-900 border-sky-300",
  WL: "bg-amber-100 text-amber-900 border-amber-300",
  REGRET: "bg-rose-100 text-rose-900 border-rose-300",
};

const CATEGORY_LABELS: Record<AlternativeCategory, { en: string; hi: string }> = {
  same_date_direct: { en: "Direct Train", hi: "सीधी ट्रेन" },
  different_class: { en: "Other Class", hi: "अन्य श्रेणी" },
  nearby_boarding: { en: "Nearby Boarding", hi: "नजदीकी बोर्डिंग" },
  nearby_destination: { en: "Nearby Dest", hi: "नजदीकी गंतव्य" },
  alternate_date: { en: "Alt Date", hi: "वैकल्पिक तारीख" },
  connecting: { en: "Connecting", hi: "कनेक्टिंग" },
};

function KnowMoreAccordion({
  section,
  isHindi,
}: {
  section: KnowMoreSection;
  isHindi: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-2.5 rounded-xl border border-[#123524]/15 bg-white/80">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs font-bold text-[#123524] transition hover:bg-[#FAF6EE]"
      >
        <span>
          {isHindi ? "और जानें" : "Know More"}: {section.title}
        </span>
        <span aria-hidden="true" className="text-[11px] font-extrabold">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <div className="space-y-1.5 border-t border-[#123524]/10 px-3 py-2.5 text-xs leading-relaxed text-[#36493E]">
          {section.bullets.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
              />
              <div className="min-w-0 flex-1">
                <FormattedText text={item} />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CardContainer({
  tone,
  header,
  badge,
  children,
}: {
  tone: TicketColorTone | "neutral";
  header: string;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`mt-1.5 overflow-hidden rounded-xl border p-3 text-xs text-[#17231C] ${TONE_BORDER_STYLES[tone]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-2">
        <span className="font-bold text-[#123524]">{header}</span>
        {badge ? (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${TONE_BADGE_STYLES[tone]}`}
          >
            {badge}
          </span>
        ) : null}
      </div>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function PreferencesCard({
  card,
  isHindi,
  onSubmitPreferences,
}: {
  card: Extract<ChatResponseCard, { kind: "alternatives_preferences" }>;
  isHindi: boolean;
  onSubmitPreferences: (prefs: AlternativePreferences) => void;
}) {
  const [prefs, setPrefs] = useState<AlternativePreferences>(card.preferences);

  const toggleItems: Array<{
    key: keyof Pick<
      AlternativePreferences,
      | "travelDate"
      | "travelClass"
      | "nearbyBoarding"
      | "nearbyDestination"
      | "connectingTrains"
      | "budget"
      | "maxDuration"
    >;
    en: string;
    hi: string;
  }> = [
    { key: "travelDate", en: "Flexible Travel Date", hi: "वैकल्पिक यात्रा तारीख" },
    { key: "travelClass", en: "Flexible Travel Class", hi: "वैकल्पिक यात्रा श्रेणी" },
    {
      key: "nearbyBoarding",
      en: "Nearby Boarding Stations",
      hi: "नजदीकी बोर्डिंग स्टेशन",
    },
    {
      key: "nearbyDestination",
      en: "Nearby Destination Stations",
      hi: "नजदीकी गंतव्य स्टेशन",
    },
    { key: "connectingTrains", en: "Connecting Trains", hi: "कनेक्टिंग ट्रेनें" },
    { key: "budget", en: "Travel Budget Limit", hi: "यात्रा बजट सीमा" },
    {
      key: "maxDuration",
      en: "Max Journey Duration",
      hi: "अधिकतम यात्रा समय",
    },
  ];

  const toggle = (key: (typeof toggleItems)[number]["key"]) => {
    setPrefs((prev) => ({
      ...prev,
      [key]: !prev[key],
      maxBudgetInr:
        key === "budget" && !prev.budget ? prev.maxBudgetInr ?? 1800 : prev.maxBudgetInr,
      maxDurationHours:
        key === "maxDuration" && !prev.maxDuration
          ? prev.maxDurationHours ?? 18
          : prev.maxDurationHours,
    }));
  };

  return (
    <CardContainer
      tone="neutral"
      header={card.title}
      badge={`${card.booking.sourceCode} → ${card.booking.destinationCode}`}
    >
      <p className="text-xs text-[#4B5D52]">{card.subtitle}</p>

      <div className="mt-2 rounded-lg border border-[#123524]/10 bg-white px-2.5 py-2 text-[11px] text-[#36493E]">
        <strong>{isHindi ? "PNR से स्वतः प्राप्त:" : "From your PNR:"}</strong>{" "}
        {card.booking.sourceCode} → {card.booking.destinationCode} •{" "}
        {card.booking.journeyDate} • {card.booking.travelClass}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {toggleItems.map((item) => {
          const active = prefs[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              aria-pressed={active}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? "border-[#123524] bg-[#123524] text-white"
                  : "border-[#123524]/25 bg-white text-[#123524] hover:bg-[#FAF6EE]"
              }`}
            >
              {active ? "✓ " : "+ "}
              {isHindi ? item.hi : item.en}
            </button>
          );
        })}
      </div>

      {prefs.budget ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg bg-white p-2 text-[11px]">
          <span className="font-semibold text-[#123524]">
            {isHindi ? "अधिकतम किराया:" : "Max Budget:"}
          </span>
          {[1200, 1800, 2500].map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, maxBudgetInr: amount }))}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-semibold ${
                (prefs.maxBudgetInr ?? 1800) === amount
                  ? "border-[#D97706] bg-[#FEF3C7] text-[#92400E]"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              ≤ ₹{amount}
            </button>
          ))}
        </div>
      ) : null}

      {prefs.maxDuration ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-white p-2 text-[11px]">
          <span className="font-semibold text-[#123524]">
            {isHindi ? "अधिकतम समय:" : "Max Duration:"}
          </span>
          {[14, 18, 24].map((hrs) => (
            <button
              key={hrs}
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, maxDurationHours: hrs }))}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-semibold ${
                (prefs.maxDurationHours ?? 18) === hrs
                  ? "border-[#D97706] bg-[#FEF3C7] text-[#92400E]"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              ≤ {hrs}h
            </button>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => onSubmitPreferences(prefs)}
        className="mt-3 w-full cursor-pointer rounded-lg bg-[#D97706] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#B45309]"
      >
        {isHindi ? "वैकल्पिक ट्रेनें दिखाएं →" : "Show Alternative Journeys →"}
      </button>
    </CardContainer>
  );
}

function AlternativesResultsCard({
  card,
  isHindi,
}: {
  card: Extract<ChatResponseCard, { kind: "alternatives_results" }>;
  isHindi: boolean;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id]
    );
  };

  const comparedItems: AlternativeJourneyOption[] = card.alternatives.filter(
    (alt) => selectedIds.includes(alt.id)
  );

  return (
    <CardContainer
      tone="neutral"
      header={card.title}
    >
      <p className="text-[11px] text-[#4B5D52]">{card.subtitle}</p>
      <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
        {isHindi
          ? "नोट: यह नमूना सीट उपलब्धता है; लाइव उपलब्धता और पूर्ण अनुशंसाएं Phase 4 में जुड़ेंगी।"
          : "Note: Sample availability for prototype preview; live availability and full recommendations are planned for Phase 4."}
      </div>

      <div className="mt-2.5 space-y-2">
        {card.alternatives.map((alt) => {
          const isChecked = selectedIds.includes(alt.id);
          const categoryLabel = isHindi
            ? CATEGORY_LABELS[alt.category].hi
            : CATEGORY_LABELS[alt.category].en;

          return (
            <div
              key={alt.id}
              className="rounded-lg border border-[#123524]/15 bg-white p-2.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#FAF6EE] px-1.5 py-0.5 text-[10px] font-bold text-[#123524] ring-1 ring-[#123524]/15">
                      {categoryLabel}
                    </span>
                    <span className="font-bold text-[#123524]">
                      {alt.trainNumber} {isHindi ? alt.trainNameHi : alt.trainName}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#36493E]">
                    {alt.boardingStation} → {alt.destinationStation}
                  </p>
                </div>

                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${AVAILABILITY_STYLES[alt.availabilityType]}`}
                >
                  {isHindi ? alt.availabilityLabelHi : alt.availabilityLabel}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[#36493E] sm:grid-cols-4">
                <span>
                  <strong>{isHindi ? "समय:" : "Time:"}</strong> {alt.departureTime} →{" "}
                  {alt.arrivalTime}
                </span>
                <span>
                  <strong>{isHindi ? "अवधि:" : "Duration:"}</strong> {alt.duration}
                </span>
                <span>
                  <strong>{isHindi ? "श्रेणी:" : "Class:"}</strong> {alt.travelClass}
                </span>
                <span>
                  <strong>{isHindi ? "अनुमानित किराया:" : "Est. Fare:"}</strong> ₹
                  {alt.estimatedFareInr}
                </span>
              </div>

              <div className="mt-1.5 text-[11px] text-[#4B5D52]">
                <strong>{isHindi ? "कनेक्शन:" : "Connections:"}</strong>{" "}
                {alt.connections === 0
                  ? isHindi
                    ? "सीधी ट्रेन (0 बदलाव)"
                    : "Direct (0 connections)"
                  : isHindi
                    ? `${alt.connections} बदलाव • ट्रांसफर: ${alt.transferDuration ?? ""} (${alt.transferStation ?? ""})`
                    : `${alt.connections} connection • Transfer: ${alt.transferDuration ?? ""} at ${alt.transferStation ?? ""}`}
                {" • "}
                <span>{alt.journeyDate}</span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => toggleSelect(alt.id)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isChecked
                      ? "border-[#123524] bg-[#123524] text-white"
                      : "border-[#123524]/20 bg-[#FAF6EE] text-[#123524]"
                  }`}
                >
                  {isChecked
                    ? isHindi
                      ? "✓ तुलना के लिए चुना गया"
                      : "✓ Selected to Compare"
                    : isHindi
                      ? "+ तुलना में जोड़ें"
                      : "+ Compare"}
                </button>

                <a
                  href={OFFICIAL_IRCTC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-[#123524] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#1C4D35]"
                >
                  <span>{isHindi ? "IRCTC पर बुक करें ↗" : "Book on IRCTC ↗"}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {selectedIds.length >= 2 ? (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            className="w-full cursor-pointer rounded-lg border border-[#123524] bg-white px-3 py-1.5 text-xs font-bold text-[#123524] hover:bg-[#FAF6EE]"
          >
            {showCompare
              ? isHindi
                ? "तुलना तालिका छुपाएं"
                : "Hide Comparison"
              : isHindi
                ? `चुने गए ${selectedIds.length} विकल्पों की तुलना करें`
                : `Compare ${selectedIds.length} Selected Alternatives`}
          </button>

          {showCompare ? (
            <div className="mt-2 overflow-x-auto rounded-lg border border-[#123524]/20 bg-white p-2">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[#123524]">
                    <th className="py-1 pr-2">{isHindi ? "ट्रेन" : "Train"}</th>
                    <th className="py-1 pr-2">{isHindi ? "श्रेणी" : "Class"}</th>
                    <th className="py-1 pr-2">{isHindi ? "अवधि" : "Duration"}</th>
                    <th className="py-1 pr-2">{isHindi ? "किराया" : "Fare"}</th>
                    <th className="py-1">{isHindi ? "उपलब्धता" : "Availability"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparedItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-1.5 pr-2 font-semibold">
                        {item.trainNumber} ({item.boardingCode}→{item.destinationCode})
                      </td>
                      <td className="py-1.5 pr-2">{item.travelClass}</td>
                      <td className="py-1.5 pr-2">{item.duration}</td>
                      <td className="py-1.5 pr-2">₹{item.estimatedFareInr}</td>
                      <td className="py-1.5 font-semibold">
                        {isHindi ? item.availabilityLabelHi : item.availabilityLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-[#4B5D52]">
          {isHindi
            ? "सुझाव: तुलना करने के लिए 2 या अधिक विकल्पों पर '+ तुलना में जोड़ें' दबाएं।"
            : "Tip: Tap '+ Compare' on 2 or more trains to compare fare, duration, and availability side-by-side."}
        </p>
      )}
    </CardContainer>
  );
}

function ArrivalReminderCard({
  card,
  isHindi,
  onSelectMinutes,
}: {
  card: Extract<ChatResponseCard, { kind: "arrival_reminder" }>;
  isHindi: boolean;
  onSelectMinutes: (minutes: 15 | 30) => void;
}) {
  const [alarmTriggered, setAlarmTriggered] = useState(false);

  const triggerForegroundAlarmDemo = () => {
    setAlarmTriggered(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 660;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch {
      // Safe fallback if browser restricts audio playback
    }
  };

  return (
    <CardContainer
      tone="blue"
      header={card.title}
      badge={
        card.selectedMinutes
          ? `${card.selectedMinutes} min`
          : isHindi
            ? "समय चुनें"
            : "Choose Time"
      }
    >
      <div className="space-y-1.5 text-xs text-[#36493E]">
        {card.bullets.map((b, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#123524]"
            />
            <div className="min-w-0 flex-1">
              <FormattedText text={b} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {([15, 30] as const).map((mins) => {
          const active = card.selectedMinutes === mins;
          return (
            <button
              key={mins}
              type="button"
              onClick={() => onSelectMinutes(mins)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? "border-[#123524] bg-[#123524] text-white"
                  : "border-[#123524]/25 bg-white text-[#123524] hover:bg-[#FAF6EE]"
              }`}
            >
              {isHindi ? `${mins} मिनट पहले` : `${mins} minutes before`}
            </button>
          );
        })}
      </div>

      {card.selectedMinutes ? (
        <div className="mt-3 rounded-lg border border-sky-200 bg-white p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-sky-900">
              {isHindi
                ? `रिमाइंडर सेट: आगमन से ${card.selectedMinutes} मिनट पहले`
                : `Reminder set: ${card.selectedMinutes} min before ${card.booking.destinationCode}`}
            </span>
            <button
              type="button"
              onClick={triggerForegroundAlarmDemo}
              className="cursor-pointer rounded-md bg-[#D97706] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#B45309]"
            >
              {isHindi ? "अलार्म टेस्ट करें" : "Test Alarm"}
            </button>
          </div>
          {alarmTriggered ? (
            <div
              role="alert"
              className="mt-2 rounded-md border border-amber-400 bg-amber-100 px-2.5 py-2 text-[11px] font-bold text-amber-950"
            >
              {isHindi
                ? `आगमन अलार्म: ट्रेन ${card.booking.trainNumber} लगभग ${card.selectedMinutes} मिनट में ${card.booking.destinationNameHi} (${card.booking.destinationCode}) पहुंचने वाली है (खुला ब्राउज़र प्रीव्यू)।`
                : `Arrival Alarm: Train ${card.booking.trainNumber} is ${card.selectedMinutes} minutes from ${card.booking.destinationName} (${card.booking.destinationCode}) (foreground preview).`}
            </div>
          ) : null}
        </div>
      ) : null}
    </CardContainer>
  );
}

export function ChatCardRenderer({
  card,
  language,
  onSubmitPreferences,
  onSelectReminderMinutes,
  onQuickAction,
}: {
  card: ChatResponseCard;
  language: ChatLanguage;
  onSubmitPreferences: (prefs: AlternativePreferences) => void;
  onSelectReminderMinutes: (minutes: 15 | 30) => void;
  onQuickAction?: (value: string, label: string) => void;
}) {
  const isHindi = language === "hi";

  if (card.kind === "ticket_summary") {
    const { booking } = card;
    const chartText =
      booking.chartStatus === "prepared"
        ? isHindi
          ? "तैयार (Prepared)"
          : "Prepared"
        : isHindi
          ? "तैयार नहीं (Not prepared)"
          : "Not prepared";

    return (
      <CardContainer
        tone={booking.colorTone}
        header={`${booking.trainNumber} ${isHindi ? booking.trainNameHi : booking.trainName}`}
        badge={booking.currentStatus}
      >
        <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "PNR:" : "PNR:"}</span>{" "}
            <strong className="text-[#123524]">{booking.pnr}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "मार्ग:" : "Route:"}</span>{" "}
            <strong>
              {isHindi
                ? `${booking.sourceNameHi} (${booking.sourceCode}) → ${booking.destinationNameHi} (${booking.destinationCode})`
                : `${booking.sourceName} (${booking.sourceCode}) → ${booking.destinationName} (${booking.destinationCode})`}
            </strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "यात्रा:" : "Journey:"}</span>{" "}
            <strong>
              {booking.journeyDate} • {booking.departureTime} → {booking.arrivalTime}
            </strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "श्रेणी / कोटा:" : "Class / Quota:"}</span>{" "}
            <strong>
              {booking.travelClass} • {booking.bookingQuota}
            </strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "बुकिंग स्थिति:" : "Booking Status:"}</span>{" "}
            <strong>{booking.bookingStatus}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "वर्तमान स्थिति:" : "Current Status:"}</span>{" "}
            <strong className="text-[#123524]">{booking.currentStatus}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "टिकट प्रकार:" : "Ticket Type:"}</span>{" "}
            <strong>{booking.ticketType}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "चार्ट स्थिति:" : "Chart Status:"}</span>{" "}
            <strong>{chartText}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "अंतिम अपडेट:" : "Last Updated:"}</span>{" "}
            <strong>{formatIstTimestamp(booking.lastUpdatedAt)}</strong>
          </div>
          <div>
            <span className="text-[#4B5D52]">{isHindi ? "डेटा स्रोत:" : "Data Source:"}</span>{" "}
            <strong>{isHindi ? "Simulated railway data" : "Simulated railway data"}</strong>
          </div>
          {booking.coachSummary ? (
            <div className="sm:col-span-2">
              <span className="text-[#4B5D52]">
                {isHindi ? "कोच और बर्थ:" : "Coach & Berth:"}
              </span>{" "}
              <strong>
                {booking.coachSummary} • {booking.berthSummary}
              </strong>
            </div>
          ) : null}
        </div>

        {booking.passengerCount > 1 ? (
          <div className="mt-2.5 rounded-lg border border-black/10 bg-white p-2">
            <div className="mb-1.5 text-[11px] font-bold text-[#123524]">
              {isHindi
                ? `यात्री-वार स्थिति (${booking.passengerCount} यात्री)`
                : `Passenger-Level Status (${booking.passengerCount} Passengers)`}
            </div>
            <div className="space-y-1">
              {booking.passengers.map((pax, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#FAF6EE] px-2 py-1 text-[11px]"
                >
                  <span className="font-semibold text-[#17231C]">
                    {isHindi ? pax.passengerLabelHi : pax.passengerLabel}
                  </span>
                  <span className="text-[#4B5D52]">
                    {isHindi ? "बुकिंग:" : "Booked:"} {pax.bookingStatus}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE_BADGE_STYLES[pax.colorTone]}`}
                  >
                    {pax.currentStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-2.5 rounded-lg border border-black/10 bg-white/90 p-2.5">
          <div className="mb-1 text-xs font-bold text-[#123524]">
            {card.meaningTitle}
          </div>
          <div className="space-y-1 text-xs text-[#36493E]">
            {card.meaningBullets.map((b, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
                />
                <div className="min-w-0 flex-1">
                  <FormattedText text={b} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {card.chartPreview ? (
          <div className="mt-2.5 rounded-lg border border-emerald-300 bg-emerald-50/70 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-950">
                {isHindi
                  ? "रिजर्वेशन चार्ट उपलब्ध है"
                  : "Reservation Chart Available"}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                {isHindi ? "चार्ट तैयार" : "Chart Prepared"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-emerald-900">
              {(() => {
                const details = card.chartPreview.vacantBerthDetails ?? [];
                const nowCount = details.filter(
                  (d) => d.availabilityKind === "vacant_now"
                ).length;
                const laterCount = details.filter(
                  (d) => d.availabilityKind === "vacant_later"
                ).length;
                return isHindi
                  ? `चार्ट के अनुसार ${nowCount} बर्थ अभी खाली हैं और ${laterCount} बर्थ आगे के स्टेशनों से खाली होंगी (TTE से संपर्क करें)।`
                  : `${nowCount} vacant berth(s) from boarding and ${laterCount} berth(s) becoming vacant at upcoming stations — consult the TTE for occupancy.`;
              })()}
            </p>
            {onQuickAction ? (
              <button
                type="button"
                onClick={() =>
                  onQuickAction(
                    "vacant seats",
                    isHindi
                      ? "खाली और अगले स्टेशनों पर खाली होने वाली सीटें देखें"
                      : "See Vacant & Station-Wise Seats (TTE)"
                  )
                }
                className="mt-2 cursor-pointer rounded-lg bg-[#123524] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1C4D35]"
              >
                {isHindi
                  ? "चार्ट और खाली सीटें देखें (TTE) →"
                  : "View Chart & Station-Wise Vacant Seats →"}
              </button>
            ) : null}
          </div>
        ) : null}

        {card.externalLink ? (
          <div className="mt-2.5">
            <a
              href={card.externalLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#123524] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1C4D35]"
            >
              <span>{card.externalLink.label} ↗</span>
            </a>
          </div>
        ) : null}

        {card.knowMore ? (
          <KnowMoreAccordion section={card.knowMore} isHindi={isHindi} />
        ) : null}
      </CardContainer>
    );
  }

  if (card.kind === "status_explanation") {
    return (
      <CardContainer tone={card.tone} header={card.title} badge={card.badgeText}>
        <div className="space-y-1.5 text-xs text-[#36493E]">
          {card.bullets.map((b, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
              />
              <div className="min-w-0 flex-1">
                <FormattedText text={b} />
              </div>
            </div>
          ))}
        </div>
        {card.externalLink ? (
          <div className="mt-2.5">
            <a
              href={card.externalLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#123524] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1C4D35]"
            >
              <span>{card.externalLink.label} ↗</span>
            </a>
          </div>
        ) : null}
        {card.knowMore ? (
          <KnowMoreAccordion section={card.knowMore} isHindi={isHindi} />
        ) : null}
      </CardContainer>
    );
  }

  if (card.kind === "alternatives_preferences") {
    return (
      <PreferencesCard
        card={card}
        isHindi={isHindi}
        onSubmitPreferences={onSubmitPreferences}
      />
    );
  }

  if (card.kind === "alternatives_results") {
    return <AlternativesResultsCard card={card} isHindi={isHindi} />;
  }

  if (card.kind === "confirmation_chances") {
    return (
      <CardContainer
        tone="amber"
        header={card.title}
        badge={isHindi ? "कोई प्रतिशत अनुमान नहीं" : "No Forecast %"}
      >
        <div className="space-y-1.5 text-xs text-[#36493E]">
          {card.bullets.map((b, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
              />
              <div className="min-w-0 flex-1">
                <FormattedText text={b} />
              </div>
            </div>
          ))}
        </div>
        <KnowMoreAccordion section={card.knowMore} isHindi={isHindi} />
      </CardContainer>
    );
  }

  if (card.kind === "pnr_tracking_preview") {
    return (
      <CardContainer
        tone={card.booking.colorTone}
        header={card.title}
        badge={isHindi ? "स्थिति झलक" : "Status Preview"}
      >
        <div className="space-y-1.5 text-xs text-[#36493E]">
          {card.bullets.map((b, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#123524]"
              />
              <div className="min-w-0 flex-1">
                <FormattedText text={b} />
              </div>
            </div>
          ))}
        </div>
      </CardContainer>
    );
  }

  if (card.kind === "train_tracking_preview") {
    const { tracking } = card;
    return (
      <CardContainer
        tone="blue"
        header={card.title}
        badge={isHindi ? "प्रीव्यू" : "Preview"}
      >
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
          {isHindi
            ? "लाइव ट्रेन ट्रैकिंग अभी सक्रिय नहीं है — नीचे आगामी सुविधा का प्रीव्यू दिखाया गया है।"
            : "Preview only — live railway tracking is not operational yet."}
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-1.5 rounded-lg bg-white p-2.5 text-[11px] sm:grid-cols-2">
          <div>
            <strong>{isHindi ? "वर्तमान स्थिति:" : "Current Location:"}</strong>{" "}
            {isHindi ? tracking.currentLocationHi : tracking.currentLocation}
          </div>
          <div>
            <strong>{isHindi ? "पिछला स्टेशन:" : "Last Crossed:"}</strong>{" "}
            {tracking.lastCrossedStation}
          </div>
          <div>
            <strong>{isHindi ? "अगला स्टेशन:" : "Next Station:"}</strong>{" "}
            {tracking.nextStation}
          </div>
          <div>
            <strong>{isHindi ? "अनुमानित आगमन:" : "Scheduled / Est.:"}</strong>{" "}
            {tracking.scheduledArrival} / {tracking.estimatedArrival} (+
            {tracking.delayMinutes}m)
          </div>
          <div>
            <strong>{isHindi ? "प्लेटफॉर्म:" : "Platform:"}</strong>{" "}
            {tracking.platform}
          </div>
          <div>
            <strong>{isHindi ? "गंतव्य अनुमान:" : "Destination Est.:"}</strong>{" "}
            {tracking.destinationArrivalEstimate}
          </div>
        </div>

        <div className="mt-2 rounded-lg bg-white p-2">
          <div className="mb-1 text-[11px] font-bold text-[#123524]">
            {isHindi ? "आगामी स्टॉप" : "Upcoming Stops"}
          </div>
          <div className="space-y-1 text-[11px] text-[#36493E]">
            {tracking.upcomingStops.map((stop, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span>{stop.station}</span>
                <span>
                  {stop.scheduledTime} → <strong>{stop.estimatedTime}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContainer>
    );
  }

  if (card.kind === "arrival_reminder") {
    return (
      <ArrivalReminderCard
        card={card}
        isHindi={isHindi}
        onSelectMinutes={onSelectReminderMinutes}
      />
    );
  }

  if (card.kind === "reservation_chart") {
    const { chart } = card;
    const isPrepared = chart.chartStatus === "prepared";
    const vacantDetails = chart.vacantBerthDetails ?? [];
    const vacantNow = vacantDetails.filter(
      (d) => d.availabilityKind === "vacant_now"
    );
    const vacantLater = vacantDetails.filter(
      (d) => d.availabilityKind === "vacant_later"
    );

    return (
      <CardContainer
        tone={isPrepared ? "green" : "amber"}
        header={card.title}
        badge={
          isPrepared
            ? isHindi
              ? "चार्ट तैयार"
              : "Chart Prepared"
            : isHindi
              ? "चार्ट तैयार नहीं"
              : "Not Prepared"
        }
      >
        <div className="space-y-1 text-xs text-[#36493E]">
          <div>
            <strong>{isHindi ? "खंड:" : "Segment:"}</strong>{" "}
            {chart.boardingStation} → {chart.destinationStation}
          </div>
          {chart.preparedAtLabel ? (
            <div>
              <strong>{isHindi ? "तैयारी समय:" : "Prepared At:"}</strong>{" "}
              {isHindi ? chart.preparedAtLabelHi : chart.preparedAtLabel}
            </div>
          ) : null}
        </div>

        {chart.coaches.length > 0 ? (
          <div className="mt-2 space-y-1.5">
            {chart.coaches.map((c) => (
              <div
                key={c.coach}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
              >
                <span>
                  <strong>
                    {c.coach} ({c.travelClass})
                  </strong>{" "}
                  — {isHindi ? c.berthSummaryHi : c.berthSummary}
                </span>
                <span className="rounded bg-[#FAF6EE] px-2 py-0.5 font-semibold text-[#123524]">
                  {isHindi
                    ? `खाली: ${c.vacantBerths} • RAC: ${c.racBerths}`
                    : `Vacant: ${c.vacantBerths} • RAC: ${c.racBerths}`}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 rounded-lg bg-white p-2 text-[11px] text-[#4B5D52]">
            {isHindi
              ? "चार्ट अभी तैयार नहीं हुआ है। सामान्यतः चार्ट ट्रेन प्रस्थान से लगभग 4 घंटे पहले बनता है।"
              : "Chart is not yet prepared. Reservation charts are typically prepared ~4 hours before train departure."}
          </p>
        )}

        {vacantNow.length > 0 ? (
          <div className="mt-2.5 rounded-lg border border-emerald-200 bg-white p-2.5">
            <div className="mb-1.5 text-[11px] font-bold text-emerald-900">
              {isHindi
                ? "अभी खाली सीटें (बोर्डिंग से उपलब्ध)"
                : "Currently Vacant Seats (Available from Boarding)"}
            </div>
            <div className="space-y-1.5">
              {vacantNow.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-emerald-100 bg-emerald-50/50 p-2 text-[11px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-[#123524]">
                      {item.coach} / {isHindi ? "बर्थ" : "Berth"} {item.berth} (
                      {item.berthType} • {item.travelClass})
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                      {isHindi ? "अभी खाली" : "Vacant Now"}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[#36493E]">
                    <strong>{isHindi ? "खंड:" : "Segment:"}</strong>{" "}
                    {isHindi
                      ? `${item.fromStationHi} → ${item.toStationHi}`
                      : `${item.fromStation} → ${item.toStation}`}
                  </div>
                  <div className="mt-0.5 text-[#4B5D52]">
                    {isHindi ? item.tteNoteHi : item.tteNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {vacantLater.length > 0 ? (
          <div className="mt-2.5 rounded-lg border border-sky-200 bg-white p-2.5">
            <div className="mb-1.5 text-[11px] font-bold text-sky-900">
              {isHindi
                ? "आगामी स्टेशनों पर खाली होने वाली सीटें"
                : "Seats Becoming Vacant at Upcoming Stations"}
            </div>
            <div className="space-y-1.5">
              {vacantLater.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-sky-100 bg-sky-50/50 p-2 text-[11px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-[#123524]">
                      {item.coach} / {isHindi ? "बर्थ" : "Berth"} {item.berth} (
                      {item.berthType} • {item.travelClass})
                    </span>
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                      {isHindi
                        ? `${item.fromStationHi} से खाली`
                        : `Vacant from ${item.fromStation}`}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[#36493E]">
                    <strong>{isHindi ? "खाली खंड:" : "Vacant Segment:"}</strong>{" "}
                    {isHindi
                      ? `${item.fromStationHi} → ${item.toStationHi}`
                      : `${item.fromStation} → ${item.toStation}`}
                  </div>
                  <div className="mt-0.5 text-[#4B5D52]">
                    {isHindi ? item.tteNoteHi : item.tteNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {isPrepared ? (
          <div className="mt-2.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] font-medium text-amber-950">
            {isHindi
              ? "TTE सलाह: किसी भी खाली बर्थ पर बैठने या प्रतीक्षा सूची यात्री को आवंटित कराने से पहले ऑन-बोर्ड TTE से अवश्य बात करें और मिश्रित टिकट के नियम सत्यापित करें।"
              : "Consult the TTE: Always speak with the on-board Travelling Ticket Examiner (TTE) before occupying a vacant or upcoming-vacant berth and verify travel eligibility for any waitlisted passenger."}
          </div>
        ) : null}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] text-[#4B5D52]">
            {isHindi
              ? "कोई यात्री नाम प्रदर्शित नहीं • लाइव चार्ट के लिए IRCTC देखें"
              : "No passenger names shown • Live charts are not fetched"}
          </span>
          <a
            href={OFFICIAL_IRCTC_CHARTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-[#123524] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1C4D35]"
          >
            {isHindi ? "आधिकारिक IRCTC चार्ट ↗" : "Official IRCTC Charts ↗"}
          </a>
        </div>
      </CardContainer>
    );
  }

  // retrieval_error
  return (
    <CardContainer tone="red" header={card.title} badge={card.errorCode}>
      <div className="space-y-1.5 text-xs text-[#36493E]">
        {card.bullets.map((b, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600"
            />
            <div className="min-w-0 flex-1">
              <FormattedText text={b} />
            </div>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}
