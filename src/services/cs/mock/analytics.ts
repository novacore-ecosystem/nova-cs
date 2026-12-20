import { seededRandom } from "@/services/mock/helpers";
import { parseDate, shiftAnchor } from "@/shared/lib/period";
import type {
  AnalyticsKpi,
  AnalyticsPoint,
  AnalyticsQuery,
  AnalyticsReport,
  Granularity,
} from "@/services/cs/cs.types";

const DAY_MS = 86_400_000;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const AGENT_NAMES = ["Dana Lee", "Leo Nguyen", "Noa Vo", "Mina Tran"];
const SOURCES = [
  "/pricing",
  "/products/oak-desk",
  "/contact",
  "/orders",
  "/wholesale",
  "/",
];

interface Period {
  start: number;
  length: number;
  unit: number;
  label: (index: number) => string;
  title: string;
}

const mondayOf = (time: number) => {
  const weekday = (new Date(time).getUTCDay() + 6) % 7;
  return time - weekday * DAY_MS;
};

const dateLabel = (time: number) => {
  const d = new Date(time);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

export function periodOf(granularity: Granularity, anchorIso: string): Period {
  const anchor = parseDate(anchorIso);
  const d = new Date(anchor);

  if (granularity === "day")
    return {
      start: anchor,
      length: 24,
      unit: 3_600_000,
      label: i => `${String(i).padStart(2, "0")}:00`,
      title: `${dateLabel(anchor)} ${d.getUTCFullYear()}`,
    };

  if (granularity === "week") {
    const start = mondayOf(anchor);
    return {
      start,
      length: 7,
      unit: DAY_MS,
      label: i => WEEKDAYS[i]!,
      title: `${dateLabel(start)} to ${dateLabel(start + 6 * DAY_MS)} ${d.getUTCFullYear()}`,
    };
  }

  if (granularity === "month") {
    const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    const length = new Date(
      Date.UTC(
        d.getUTCFullYear(),
        d.getUTCMonth() + 1,
        0),
    ).getUTCDate();
    return {
      start,
      length,
      unit: DAY_MS,
      label: i => String(i + 1),
      title: `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
    };
  }

  return {
    start: Date.UTC(d.getUTCFullYear(), 0, 1),
    length: 12,
    unit: 30 * DAY_MS,
    label: i => MONTHS[i]!,
    title: String(d.getUTCFullYear()),
  };
}

const SCALE: Record<Granularity, number> = {
  day: 3,
  week: 70,
  month: 62,
  year: 1750,
};

function pointsOf(granularity: Granularity, anchor: string): AnalyticsPoint[] {
  const period = periodOf(granularity, anchor);
  const random = seededRandom(
    (Math.floor(period.start / 1000) % 1_000_003) + granularity.length,
  );
  return Array.from(
    { length: period.length },
    (_, i) => {
      const weekday =
      granularity === "week"
        ? i
        : (new Date(period.start + i * period.unit).getUTCDay() + 6) % 7;
      const isWeekend =
      granularity !== "year" && granularity !== "day" && weekday >= 5;
      const hourCurve =
      granularity === "day"
        ? Math.max(0.05, Math.sin(((i - 6) / 16) * Math.PI))
        : 1;
      const base = SCALE[granularity] * hourCurve * (isWeekend ? 0.45 : 1);
      const conversations = Math.max(
        0,
        Math.round(base * (0.7 + random() * 0.6)));
      return {
        label: period.label(i),
        conversations,
        resolved: Math.round(conversations * (0.8 + random() * 0.15)),
        requests: Math.round(conversations * (0.25 + random() * 0.2)),
        firstResponseSec: Math.round(55 + random() * 120),
      };
    });
}

const sum = (points: AnalyticsPoint[], pick: (p: AnalyticsPoint) => number) =>
  points.reduce((total, p) => total + pick(p), 0);

function kpisOf(points: AnalyticsPoint[], previous: AnalyticsPoint[]) {
  const stat = (list: AnalyticsPoint[]) => {
    const conversations = sum(list, p => p.conversations);
    const weighted = sum(list, p => p.firstResponseSec * p.conversations);
    return {
      conversations,
      requests: sum(list, p => p.requests),
      firstResponse: conversations ? Math.round(weighted / conversations) : 0,
      resolution: conversations
        ? Math.round((sum(list, p => p.resolved) / conversations) * 100)
        : 0,
      csat: Math.round((4.1 + (conversations % 9) / 12) * 10) / 10,
    };
  };
  const now = stat(points);
  const before = stat(previous);
  const kpi = (
    key: string,
    label: string,
    unit: AnalyticsKpi["unit"],
    lowerIsBetter: boolean,
    pick: (s: typeof now) => number): AnalyticsKpi => ({
    key,
    label,
    unit,
    lowerIsBetter,
    value: pick(now),
    previous: pick(before),
  });
  return [
    kpi(
      "conversations",
      "Conversations",
      "count",
      false,
      s => s.conversations),
    kpi(
      "requests",
      "Contact requests",
      "count",
      false,
      s => s.requests),
    kpi(
      "firstResponse",
      "First response time",
      "seconds",
      true,
      s => s.firstResponse),
    kpi(
      "resolution",
      "Resolution rate",
      "percent",
      false,
      s => s.resolution),
    kpi(
      "csat",
      "Customer satisfaction",
      "score",
      false,
      s => s.csat),
  ];
}

export function buildReport(query: AnalyticsQuery): AnalyticsReport {
  const period = periodOf(query.granularity, query.anchor);
  const previousAnchor = shiftAnchor(query.granularity, query.anchor, -1);
  const points = pointsOf(query.granularity, query.anchor);
  const previous = pointsOf(query.granularity, previousAnchor);
  const conversations = sum(points, p => p.conversations);
  const requests = sum(points, p => p.requests);
  const random = seededRandom(Math.floor(period.start / 1000) % 999_983);

  const heatmap = WEEKDAYS.map((_, day) =>
    Array.from(
      { length: 9 },
      (_, block) => {
        const peak = Math.sin(((block + 0.5) / 9) * Math.PI);
        const weekend = day >= 5 ? 0.35 : 1;
        return Math.round(peak * weekend * (6 + random() * 10));
      }),
  );
  const shares = [0.34, 0.28, 0.22, 0.16];
  const agents = AGENT_NAMES.map((name, i) => ({
    name,
    handled: Math.round(conversations * shares[i]!),
    avgFirstResponseSec: Math.round(60 + random() * 110),
    csat: Math.round((4 + random()) * 10) / 10,
    resolvedRate: Math.round(80 + random() * 18),
  }));
  const sourceShares = [0.3, 0.22, 0.18, 0.14, 0.1, 0.06];

  return {
    periodLabel: period.title,
    previousLabel: periodOf(query.granularity, previousAnchor).title,
    kpis: kpisOf(points, previous),
    points,
    channels: [
      { label: "Live chat", value: conversations },
      { label: "Contact requests", value: requests },
      { label: "Email", value: Math.round(requests * 0.7) },
    ],
    heatmap,
    agents,
    sources: SOURCES.map((label, i) => ({
      label,
      count: Math.round(conversations * sourceShares[i]!),
    })),
  };
}
