"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  ContentPanel,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useMailboxActions,
  useMailboxQuery,
} from "@/features/support/api/support.queries";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { SampleDataBadge } from "@/shared/ui";

export function MailboxPage() {
  const can = useCan();
  const toast = useToast();
  const query = useMailboxQuery();
  const { connect, disconnect } = useMailboxActions();
  const [address, setAddress] = useState("");
  const canManage = can(Permissions.Mailbox.Manage);
  const mailbox = query.data;

  const submit = async () => {
    try {
      await connect.mutateAsync(address);
      toast.success("Mailbox connected");
      setAddress("");
    } catch (e) {
      toast.error("Could not connect", errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Support email"
        description="Emails sent to your support address, next to chats and requests."
        status={<SampleDataBadge label="Sample emails" />}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {mailbox ? (
        <div className="space-y-4">
          <ContentPanel className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant={mailbox.connected ? "success" : "secondary"}>
              {mailbox.connected ? "Connected" : "Not connected"}
            </Badge>
            {mailbox.connected ? <span>{mailbox.address}</span> : null}
            {canManage && mailbox.connected ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => void disconnect.mutateAsync()}
              >
                Disconnect
              </Button>
            ) : null}
            {canManage && !mailbox.connected ? (
              <>
                <Input
                  aria-label="Support address"
                  className="w-64"
                  placeholder="support@yourshop.com"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
                <Button size="sm" disabled={connect.isPending} onClick={submit}>
                  Connect
                </Button>
              </>
            ) : null}
          </ContentPanel>
          {mailbox.connected ? (
            <ul className="divide-y divide-border rounded-lg border border-border bg-card text-sm">
              {mailbox.threads.map(t => (
                <li key={t.id} className="flex items-center gap-3 p-3">
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate ${t.unread ? "font-semibold" : ""}`}
                    >
                      {t.subject}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {t.from} · {t.snippet}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <RelativeTime date={t.receivedAt} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Connect a mailbox to see emails here" />
          )}
        </div>
      ) : null}
    </>
  );
}
