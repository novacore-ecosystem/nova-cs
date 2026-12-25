"use client";

import { useState } from "react";

import { useAuthorizeChannelAccountMutation } from "@/features/support/api/support.queries";
import type { ChannelAccount } from "@/services/cs/cs.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useT } from "@/shared/i18n";
import { useToast } from "@/shared/toast";

export function useChannelAuthorizeDialog(
  account: ChannelAccount,
  onClose: () => void,
) {
  const t = useT();
  const toast = useToast();
  const authorize = useAuthorizeChannelAccountMutation();
  const [error, setError] = useState("");

  async function onAllow() {
    setError("");
    try {
      await authorize.mutateAsync(account);
      toast.success(t("channels.authorize.done"));
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return {
    isAuthorizing: authorize.isPending,
    error,
    onAllow,
  };
}
