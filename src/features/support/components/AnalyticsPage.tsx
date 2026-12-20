"use client";

import {
  ContentPanel,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAnalyticsQuery } from "@/features/support/api/support.queries";
import { SampleDataBadge } from "@/shared/ui";

export function AnalyticsPage() {
  const query = useAnalyticsQuery();
  const data = query.data;
  const max = Math.max(1, ...(data?.points.map(p => p.conversations) ?? []));

  return (
    <>
      <PageHeader
        title="Response analytics"
        description="How fast and how well your team answers. Last 14 days."
        status={<SampleDataBadge label="Sample data" />}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {data ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <ContentPanel>
              <p className="text-xs text-muted-foreground">Conversations</p>
              <p className="text-2xl font-semibold">{data.total}</p>
            </ContentPanel>
            <ContentPanel>
              <p className="text-xs text-muted-foreground">
                Avg first response
              </p>
              <p className="text-2xl font-semibold">
                {data.avgFirstResponseSec}s
              </p>
            </ContentPanel>
            <ContentPanel>
              <p className="text-xs text-muted-foreground">Resolved</p>
              <p className="text-2xl font-semibold">
                {Math.round(data.resolvedRate * 100)}%
              </p>
            </ContentPanel>
          </div>
          <ContentPanel>
            <h2 className="mb-3 font-semibold">Conversations per day</h2>
            <div
              className="flex h-40 items-end gap-1"
              role="img"
              aria-label="Conversations per day"
            >
              {data.points.map(p => (
                <div
                  key={p.day}
                  title={`${p.day}: ${p.conversations}`}
                  className="flex-1 rounded-t bg-primary"
                  style={{ height: `${(p.conversations / max) * 100}%` }}
                />
              ))}
            </div>
          </ContentPanel>
        </div>
      ) : null}
    </>
  );
}
