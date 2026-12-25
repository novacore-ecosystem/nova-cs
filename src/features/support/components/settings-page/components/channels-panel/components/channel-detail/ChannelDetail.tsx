"use client";

import {
  Button,
  ContentPanel,
  HowTo,
  Input,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";
import { Copy } from "lucide-react";

import type { ChannelAccount } from "@/services/cs/cs.types";
import { useT } from "@/shared/i18n";
import { hasRefreshToken, kindKey, WEBHOOK_EVENTS } from "../../channel.utils";
import { QueueSelect } from "../queue-select";
import { ChannelAuthorizeDialog } from "./components";
import { useChannelDetail } from "./useChannelDetail";

export interface ChannelDetailProps {
  account: ChannelAccount;
}

export function ChannelDetail({ account }: ChannelDetailProps) {
  const t = useT();
  const detail = useChannelDetail(account);

  const saveButton = (
    <Button onClick={detail.onSave} disabled={detail.isSaving}>
      {detail.isSaving ? t("channels.saving") : t("channels.save")}
    </Button>
  );

  return (
    <div className="space-y-4">
      <Tabs value={detail.tab} onValueChange={detail.onTabChange}>
        <TabsList>
          <TabsTrigger value="connection">
            {t("channels.tabs.connection")}
          </TabsTrigger>
          <TabsTrigger value="tokens">{t("channels.tabs.tokens")}</TabsTrigger>
          <TabsTrigger value="webhook">
            {t("channels.tabs.webhook")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="connection">
          <ContentPanel className="max-w-xl space-y-3 text-sm">
            <label className="block space-y-1">
              <span className="font-medium">{t("channels.fields.name")}</span>
              <Input
                value={detail.name}
                onChange={e => detail.onNameChange(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">
                {t(kindKey(account.channel, "fields.appId"))}
              </span>
              <Input
                value={detail.appId}
                onChange={e => detail.onAppIdChange(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">
                {t(kindKey(account.channel, "fields.secretKey"))}
              </span>
              <Input
                type="password"
                autoComplete="off"
                placeholder={t("channels.keepSecret")}
                value={detail.secretKey}
                onChange={e => detail.onSecretKeyChange(e.target.value)}
              />
            </label>
            <QueueSelect
              value={detail.queueId}
              onChange={detail.onQueueChange}
            />
            <label className="flex items-center gap-2">
              <Switch
                checked={detail.isActive}
                onCheckedChange={detail.onActiveChange}
              />
              {t("channels.fields.active")}
            </label>
            {detail.error ? (
              <p className="text-destructive">{detail.error}</p>
            ) : null}
            {saveButton}
          </ContentPanel>
          <HowTo title={t("channels.howTo.connectionTitle")} className="mt-4">
            {t(kindKey(account.channel, "howTo.connectionBody"))}
          </HowTo>
        </TabsContent>

        <TabsContent value="tokens">
          <ContentPanel className="max-w-xl space-y-3 text-sm">
            {account.channel === "Zalo" ? (
              <div className="flex flex-wrap items-center gap-3 rounded-md border border-border p-3">
                <Button type="button" onClick={detail.onAuthorizeOpen}>
                  {t("channels.authorize.button")}
                </Button>
                <p className="min-w-0 flex-1 text-xs text-muted-foreground">
                  {t("channels.authorize.hint")}
                </p>
              </div>
            ) : null}
            <label className="block space-y-1">
              <span className="font-medium">
                {t(kindKey(account.channel, "fields.accessToken"))}
              </span>
              <Input
                type="password"
                autoComplete="off"
                placeholder={t("channels.keepSecret")}
                value={detail.accessToken}
                onChange={e => detail.onAccessTokenChange(e.target.value)}
              />
            </label>
            {hasRefreshToken(account.channel) ? (
              <label className="block space-y-1">
                <span className="font-medium">
                  {t("channels.fields.refreshToken")}
                </span>
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder={t("channels.keepSecret")}
                  value={detail.refreshToken}
                  onChange={e => detail.onRefreshTokenChange(e.target.value)}
                />
              </label>
            ) : null}
            {detail.error ? (
              <p className="text-destructive">{detail.error}</p>
            ) : null}
            {saveButton}
          </ContentPanel>
          <HowTo title={t("channels.howTo.tokensTitle")} className="mt-4">
            {t(kindKey(account.channel, "howTo.tokensBody"))}
          </HowTo>
          <ChannelAuthorizeDialog
            account={account}
            open={detail.isAuthorizeOpen}
            onClose={detail.onAuthorizeClose}
          />
        </TabsContent>

        <TabsContent value="webhook">
          <ContentPanel className="max-w-xl space-y-3 text-sm">
            <p className="font-medium">{t("channels.webhookUrl")}</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-md bg-muted p-2 text-xs">
                {detail.webhook}
              </code>
              <Button
                variant="outline"
                size="icon"
                aria-label={t("channels.copy")}
                onClick={detail.onCopyWebhook}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="font-medium">{t("channels.webhookEvents")}</p>
            <ul className="list-inside list-disc text-xs text-muted-foreground">
              {WEBHOOK_EVENTS[account.channel].map(event => (
                <li key={event}>
                  <code>{event}</code>
                </li>
              ))}
            </ul>
          </ContentPanel>
          <HowTo
            title={t(kindKey(account.channel, "howTo.webhookTitle"))}
            className="mt-4"
          >
            {t(kindKey(account.channel, "howTo.webhookBody"))}
          </HowTo>
        </TabsContent>
      </Tabs>
    </div>
  );
}
