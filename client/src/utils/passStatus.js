const PASS_LABELS = { day: "Day pass", week: "Week pass", month: "Month pass" };

const endsFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function passLabel(passType) {
  return PASS_LABELS[passType] || "Pass";
}

export function formatPassEnd(date) {
  return endsFormat.format(new Date(date));
}

// Short status for the navbar, from the server's `entitlement`.
export function passStatusLabel(entitlement) {
  if (!entitlement) return "";
  if (entitlement.passType) {
    return `${passLabel(entitlement.passType)} · ends ${formatPassEnd(entitlement.passExpiresAt)}`;
  }
  const n = entitlement.freeInterviewsLeft;
  if (n > 0) return `${n} free interview${n === 1 ? "" : "s"} left`;
  return "No interviews left";
}

export function formatPassDuration(durationMs) {
  const hours = Math.round(durationMs / 3600000);
  return hours <= 24 ? `${hours} hours` : `${Math.round(hours / 24)} days`;
}
