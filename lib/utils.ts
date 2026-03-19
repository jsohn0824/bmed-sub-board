import { RequestStatus } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long"
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit"
});

export function formatDateLabel(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return `${weekdayFormatter.format(date)}, ${dateFormatter.format(date)}`;
}

export function formatTimeLabel(value: string) {
  const date = new Date(`1970-01-01T${value}`);
  return timeFormatter.format(date);
}

export function formatTimeRange(start: string, end: string) {
  return `${formatTimeLabel(start)} - ${formatTimeLabel(end)}`;
}

export function formatStatusLabel(status: RequestStatus) {
  switch (status) {
    case "open":
      return "Open";
    case "claimed":
      return "Covered";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function buildAppUrl(path = "") {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  return new URL(path, base).toString();
}

export function extractFirst(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function isGeorgiaTechEmail(email: string) {
  return email.trim().toLowerCase().endsWith("@gatech.edu");
}

export function deriveNameFromEmail(email: string) {
  const localPart = email.split("@")[0] ?? "TA";
  return localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function getMonthStartIso() {
  const now = new Date();
  const firstDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return firstDay.toISOString().slice(0, 10);
}
