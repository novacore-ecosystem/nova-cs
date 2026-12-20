"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Button,
  ContentPanel,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAnalyticsQuery } from "@/features/support/api/support.queries";
import {
  ChannelBar,
  Heatmap,
  ResponseChart,
  VolumeChart,
} from "@/features/support/components/AnalyticsPage/charts";
import { shiftAnchor } from "@/shared/lib/period";
import type { AnalyticsKpi, Granularity } from "@/services/cs/cs.types";
import { SampleDataBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const GRANULARITIES: { id: Granularity; label: string }[] = [
  { id: "day", label: "analytics.gDay" },
  { id: "week", label: "analytics.gWeek" },
  { id: "month", label: "analytics.gMonth" },
  { id: "year", label: "analytics.gYear" },
];

const today = () => new Date().toISOString().slice(0, 10);

function formatValue(kpi: AnalyticsKpi, value: number) {
  if (kpi.unit === "seconds") {
    const m = Math.floor(value / 60);
    return m ? `${m}m ${value % 60}s` : `${value}s`;
  }
  if (kpi.unit === "percent") return `${value}%`;
  if (kpi.unit === "score") return `${value.toFixed(1)} / 5`;
  return value.toLocaleString();
}

function KpiTile({ kpi, vs }: { kpi: AnalyticsKpi; vs: string }) {
  const t = useT();
  const change = kpi.previous
    ? Math.round(((kpi.value - kpi.previous) / kpi.previous) * 100)
    : 0;
  const better = kpi.lowerIsBetter ? change < 0 : change > 0;
  const tone =
    change === 0
      ? "text-muted-foreground"
      : better
        ? "text-success"
        : "text-destructive";
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{kpi.label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">
        {formatValue(kpi, kpi.value)}
      </p>
      <p
        className={`mt-1 flex items-center gap-1 text-xs ${tone}`}
        title={t(
"analytics.was",
{
          value: formatValue(kpi, kpi.previous),
          period: vs,
        })}
      >
        {change > 0 ? <ArrowUpRight className="size-3.5" /> : null}
        {change < 0 ? <ArrowDownRight className="size-3.5" /> : null}
        {change === 0 ? t("analytics.noChange") : `${Math.abs(change)}%`}
        <span className="text-muted-foreground">
          {t("analytics.vs", { period: vs })}
        </span>
      </p>
    </div>
  );
}

export function AnalyticsPage() {
  const t = useT();
  const [granularity, setGranularity] = useState<Granularity>("week");
  const [anchor, setAnchor] = useState(today);
  const query = useAnalyticsQuery({ granularity, anchor });
  const data = query.data;
  const isCurrent = anchor === today();

  return (
    <>
      <PageHeader
        title={t("analytics.title")}
        description={t("analytics.description")}
        status={<SampleDataBadge label={t("analytics.sample")} />}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div
          className="flex rounded-md border border-border p-0.5"
          role="group"
          aria-label={t("analytics.groupBy")}
        >
          {GRANULARITIES.map(g => (
            <button
              key={g.id}
              type="button"
              aria-pressed={granularity === g.id}
              onClick={() => setGranularity(g.id)}
              className={`rounded px-3 py-1 text-sm transition-colors ${
                granularity === g.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {t(g.label)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            aria-label={t("analytics.previousPeriod")}
            onClick={() => setAnchor(a => shiftAnchor(granularity, a, -1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-40 text-center text-sm font-medium">
            {data?.periodLabel ?? "..."}
          </span>
          <Button
            size="sm"
            variant="outline"
            aria-label={t("analytics.nextPeriod")}
            disabled={isCurrent}
            onClick={() => setAnchor(a => shiftAnchor(granularity, a, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          disabled={isCurrent}
          onClick={() => setAnchor(today())}
        >
          {t("analytics.today")}
        </Button>
        <Input
          type="date"
          aria-label={t("analytics.jumpToDate")}
          className="h-9 w-40"
          max={today()}
          value={anchor}
          onChange={event =>
            event.target.value && setAnchor(event.target.value)
          }
        />
      </div>

      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}

      {data ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {data.kpis.map(k => (
              <KpiTile key={k.key} kpi={k} vs={data.previousLabel} />
            ))}
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <ContentPanel className="xl:col-span-2">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">
                  {t("analytics.conversations")}
                </h2>
                <span className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="size-2 rounded-sm bg-primary/30" />{" "}
                    {t("analytics.received")}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-2 rounded-sm bg-primary" />{" "}
                    {t("analytics.resolved")}
                  </span>
                </span>
              </div>
              <VolumeChart points={data.points} />
            </ContentPanel>
            <ContentPanel>
              <h2 className="mb-3 text-sm font-semibold">
                {t("analytics.channels")}
              </h2>
              <ChannelBar channels={data.channels} />
            </ContentPanel>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <ContentPanel className="xl:col-span-2">
              <h2 className="mb-2 text-sm font-semibold">
                {t("analytics.firstResponseTime")}
              </h2>
              <ResponseChart points={data.points} />
            </ContentPanel>
            <ContentPanel>
              <h2 className="mb-3 text-sm font-semibold">
                {t("analytics.busyHours")}
              </h2>
              <Heatmap rows={data.heatmap} />
            </ContentPanel>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <ContentPanel className="overflow-x-auto xl:col-span-2">
              <h2 className="mb-2 text-sm font-semibold">
                {t("analytics.team")}
              </h2>
              <table className="w-full min-w-[30rem] text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="py-1 font-medium">{t("analytics.agent")}</th>
                    <th className="py-1 text-right font-medium">
                      {t("analytics.handled")}
                    </th>
                    <th className="py-1 text-right font-medium">
                      {t("analytics.firstResponse")}
                    </th>
                    <th className="py-1 text-right font-medium">
                      {t("analytics.resolved")}
                    </th>
                    <th className="py-1 text-right font-medium">
                      {t("analytics.csat")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.agents.map(a => (
                    <tr key={a.name}>
                      <td className="py-2 font-medium">{a.name}</td>
                      <td className="py-2 text-right tabular-nums">
                        {a.handled}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {a.avgFirstResponseSec}s
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {a.resolvedRate}%
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {a.csat.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ContentPanel>
            <ContentPanel>
              <h2 className="mb-2 text-sm font-semibold">
                {t("analytics.topPages")}
              </h2>
              <ul className="space-y-2 text-sm">
                {data.sources.map(s => (
                  <li key={s.label} className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {s.count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </ContentPanel>
          </div>
        </div>
      ) : null}
    </>
  );
}
