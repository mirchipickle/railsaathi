/**
 * Ticket Status Interpretation Helper for RailSaathi V2
 *
 * Accurately parses single and mixed passenger statuses (e.g. "4 CNF, 2 RLWL").
 * Never interprets a mixed booking as fully confirmed.
 */

export interface ParsedTicketStatus {
  cnfCount: number;
  racCount: number;
  wlCount: number;
  isMixed: boolean;
  isRecognized: boolean;
  summaryEn: string;
  summaryHi: string;
}

export function interpretTicketStatus(
  rawStatus: string,
  isHindi: boolean
): string {
  const parsed = parseTicketStatus(rawStatus);
  return isHindi ? parsed.summaryHi : parsed.summaryEn;
}

export function parseTicketStatus(rawStatus: string): ParsedTicketStatus {
  const upper = rawStatus.trim().toUpperCase();
  if (!upper) {
    return {
      cnfCount: 0,
      racCount: 0,
      wlCount: 0,
      isMixed: false,
      isRecognized: false,
      summaryEn:
        "Status is empty. Please enter a valid status (e.g. WL 14, RAC 8, CNF, or 4 CNF, 2 RLWL) or check IRCTC / NTES.",
      summaryHi:
        "स्थिति खाली है। कृपया मान्य स्थिति दर्ज करें (जैसे WL 14, RAC 8, CNF, या 4 CNF, 2 RLWL) या IRCTC / NTES पर जांचें।",
    };
  }

  let cnfCount = 0;
  let racCount = 0;
  let wlCount = 0;

  // Match patterns like "4 CNF", "2 RLWL", "1 RAC"
  const countTokenRegex = /(\d+)\s*(CNF|RAC|RLWL|PQWL|TQWL|RQWL|WL)\b/g;
  let match: RegExpExecArray | null;
  let matchedCountTokens = 0;

  while ((match = countTokenRegex.exec(upper)) !== null) {
    matchedCountTokens++;
    const count = Number(match[1]);
    const code = match[2];
    if (code === "CNF") cnfCount += count;
    else if (code === "RAC") racCount += count;
    else wlCount += count;
  }

  // Also check single-status forms like "WL 14", "RLWL 1-5", "CNF", "RAC 8"
  const hasCnf = /\bCNF\b/.test(upper);
  const hasRac = /\bRAC\b/.test(upper);
  const hasWl = /\b(RLWL|PQWL|TQWL|RQWL|WL)\b/.test(upper);

  if (matchedCountTokens === 0) {
    if (hasCnf && !hasRac && !hasWl) {
      return {
        cnfCount: 1,
        racCount: 0,
        wlCount: 0,
        isMixed: false,
        isRecognized: true,
        summaryEn:
          "CNF (Confirmed): Seat/berth is confirmed; you can board and travel normally.",
        summaryHi:
          "CNF (Confirmed): सीट कन्फर्म है, आप सामान्य रूप से यात्रा कर सकते हैं।",
      };
    }
    if (hasRac && !hasCnf && !hasWl) {
      return {
        cnfCount: 0,
        racCount: 1,
        wlCount: 0,
        isMixed: false,
        isRecognized: true,
        summaryEn:
          "RAC (Reservation Against Cancellation): You can board with a guaranteed sitting seat; it may upgrade to a full berth if others cancel.",
        summaryHi:
          "RAC (Reservation Against Cancellation): आप ट्रेन में चढ़ सकते हैं और बैठने की सीट मिलेगी; अन्य यात्रियों के रद्द करने पर पूरा बर्थ मिल सकता है।",
      };
    }
    if (hasWl && !hasCnf && !hasRac) {
      return {
        cnfCount: 0,
        racCount: 0,
        wlCount: 1,
        isMixed: false,
        isRecognized: true,
        summaryEn: `Fully Waitlisted (${rawStatus.trim()}): Under IRCTC e-ticket rules, a fully waitlisted e-ticket that remains WL after chart preparation is automatically cancelled and cannot be used for boarding. Verify final chart status on IRCTC / NTES.`,
        summaryHi: `पूरी तरह वेटिंग (${rawStatus.trim()}): IRCTC ई-टिकट नियमों के अनुसार, चार्ट तैयार होने के बाद भी पूरी तरह वेटिंग रहने वाला ई-टिकट स्वतः रद्द हो जाता है और उससे यात्रा नहीं की जा सकती। IRCTC / NTES पर अंतिम चार्ट स्थिति जांचें।`,
      };
    }
  }

  const activeBuckets =
    (cnfCount > 0 || hasCnf ? 1 : 0) +
    (racCount > 0 || hasRac ? 1 : 0) +
    (wlCount > 0 || hasWl ? 1 : 0);

  if (activeBuckets > 1 || matchedCountTokens > 1) {
    return {
      cnfCount,
      racCount,
      wlCount,
      isMixed: true,
      isRecognized: true,
      summaryEn: `Partially Confirmed Group E-Ticket (NOT fully confirmed): Confirmed: ${cnfCount}, RAC: ${racCount}, Waitlisted: ${wlCount}. Unlike fully waitlisted e-tickets, partially confirmed e-tickets are not auto-cancelled at charting, but boarding and separate berths are not guaranteed—verify final chart status and applicable IRCTC rules (contents.irctc.co.in/en/Waitlisted_E-Ticket.html).`,
      summaryHi: `आंशिक रूप से कन्फर्म ग्रुप ई-टिकट (पूरी तरह कन्फर्म नहीं): कन्फर्म: ${cnfCount}, RAC: ${racCount}, वेटिंग: ${wlCount}। पूरी तरह वेटिंग ई-टिकट के विपरीत, आंशिक कन्फर्म ई-टिकट चार्टिंग पर स्वतः रद्द नहीं होते, लेकिन बोर्डिंग या अलग बर्थ की गारंटी नहीं है—अंतिम चार्ट स्थिति और IRCTC नियम अवश्य जांचें।`,
    };
  }

  if (matchedCountTokens === 1) {
    return {
      cnfCount,
      racCount,
      wlCount,
      isMixed: false,
      isRecognized: true,
      summaryEn: `Confirmed: ${cnfCount}, RAC: ${racCount}, Waitlisted: ${wlCount}. Verify live chart status on IRCTC / NTES.`,
      summaryHi: `कन्फर्म: ${cnfCount}, RAC: ${racCount}, वेटिंग: ${wlCount}। लाइव चार्ट स्थिति IRCTC / NTES पर जांचें।`,
    };
  }

  return {
    cnfCount: 0,
    racCount: 0,
    wlCount: 0,
    isMixed: false,
    isRecognized: false,
    summaryEn: `Unrecognized or ambiguous status ("${rawStatus.trim()}"). Please clarify using standard codes (e.g. WL 14, RAC 8, CNF, or "4 CNF, 2 RLWL") or check official IRCTC / NTES guidance.`,
    summaryHi: `अस्पष्ट स्थिति ("${rawStatus.trim()}")। कृपया मानक कोड दर्ज करें (जैसे WL 14, RAC 8, CNF, या "4 CNF, 2 RLWL") या आधिकारिक IRCTC / NTES मार्गदर्शन देखें।`,
  };
}
