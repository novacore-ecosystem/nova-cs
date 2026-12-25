"use client";

import { useState } from "react";

import { useUpdateChannelAccountMutation } from "@/features/support/api/support.queries";
import type { ChannelAccount } from "@/services/cs/cs.types";
import { useSessionUser } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useT } from "@/shared/i18n";
import { useToast } from "@/shared/toast";
import { webhookUrl } from "../../channel.utils";

export function useChannelDetail(account: ChannelAccount) {
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const update = useUpdateChannelAccountMutation();
  const [tab, setTab] = useState("connection");
  const [name, setName] = useState(account.name);
  const [appId, setAppId] = useState(account.appId);
  const [isActive, setActive] = useState(account.isActive);
  const [queueId, setQueueId] = useState(account.queueId);
  const [secretKey, setSecretKey] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [error, setError] = useState("");
  const [isAuthorizeOpen, setAuthorizeOpen] = useState(false);

  async function onSave() {
    setError("");
    try {
      const input = {
        name,
        appId,
        isActive,
        queueId,
        secretKey,
        accessToken,
        refreshToken,
      };
      await update.mutateAsync({ account, input });
      toast.success(t("channels.saved"));
      setSecretKey("");
      setAccessToken("");
      setRefreshToken("");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function onCopyWebhook() {
    await navigator.clipboard.writeText(
      webhookUrl(user.tenant.id, account.channel),
    );
    toast.success(t("channels.copied"));
  }

  return {
    tab,
    onTabChange: setTab,
    name,
    onNameChange: setName,
    appId,
    onAppIdChange: setAppId,
    isActive,
    onActiveChange: setActive,
    queueId,
    onQueueChange: setQueueId,
    secretKey,
    onSecretKeyChange: setSecretKey,
    accessToken,
    onAccessTokenChange: setAccessToken,
    refreshToken,
    onRefreshTokenChange: setRefreshToken,
    isAuthorizeOpen,
    onAuthorizeOpen: () => setAuthorizeOpen(true),
    onAuthorizeClose: () => setAuthorizeOpen(false),
    isSaving: update.isPending,
    error,
    onSave,
    webhook: webhookUrl(user.tenant.id, account.channel),
    onCopyWebhook,
  };
}
