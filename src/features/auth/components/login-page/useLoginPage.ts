"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { authService } from "@/features/auth/api/auth.service";
import { createTenantDirectoryService } from "@/features/auth/api/tenant-directory.service";
import type { TenantOption } from "@novacore-ecosystem/frontend-next-shadcn";
import { loginSchema, type LoginFormValues } from "@/features/auth/auth.schema";
import { useAppForm } from "@/shared/forms";
import { useT } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/error-message";

export function useLoginPage(tenantAppCode: string | null) {
  const router = useRouter();
  const t = useT();
  const form = useAppForm(
    loginSchema,
    {
      defaultValues: { username: "", password: "" },
    });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<TenantOption | null>(null);
  const tenantDirectory = useMemo(
    () => tenantAppCode ? createTenantDirectoryService(tenantAppCode) : null,
    [tenantAppCode]);

  const submit = async (values: LoginFormValues) => {
    if (tenantDirectory && !selectedTenant?.clientKey) {
      setError(t("login.tenantRequired"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      await authService.login(values, selectedTenant?.clientKey);
      router.replace("/");
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setPending(false);
    }
  };

  const signInAs = (username: string) => {
    form.setValue("username", username);
    form.setValue("password", "demo");
    void form.handleSubmit(submit)();
  };

  return {
    form,
    submit,
    error,
    pending,
    signInAs,
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
  };
}
