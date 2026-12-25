"use client";

import { useState } from "react";

import { useCreateChannelAccountMutation } from "@/features/support/api/support.queries";
import type { ChannelKind } from "@/services/cs/cs.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

const EMPTY = {
  externalId: "",
  name: "",
  appId: "",
  secretKey: "",
  accessToken: "",
  refreshToken: "",
  channel: "Zalo" as ChannelKind,
  queueId: null as string | null,
};

export function useChannelCreateDialog(onClose: () => void) {
  const t = useT();
  const toast = useToast();
  const create = useCreateChannelAccountMutation();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const isComplete =
    form.externalId.trim() !== "" &&
    form.name.trim() !== "" &&
    form.appId.trim() !== "" &&
    form.secretKey.trim() !== "";

  async function onSubmit() {
    setError("");
    try {
      await create.mutateAsync(form);
      toast.success(t("channels.created"));
      setForm(EMPTY);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return {
    form,
    onChange: (patch: Partial<typeof EMPTY>) =>
      setForm(current => ({ ...current, ...patch })),
    isComplete,
    isSaving: create.isPending,
    error,
    onSubmit,
  };
}
