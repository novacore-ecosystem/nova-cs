"use client";

import { Sparkles } from "lucide-react";
import {
  Button,
  FormField,
  Input,
  PasswordInput,
  TenantSelector,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useLoginPage } from "./useLoginPage";
import { Form } from "@/shared/forms";
import { useT } from "@/shared/i18n";

interface LoginPageProps {
  demoAccounts: { username: string; label: string }[];
  /** App code when the user must pick a tenant first; null when the env fixes it */
  tenantAppCode: string | null;
}

export function LoginPage({ demoAccounts, tenantAppCode }: LoginPageProps) {
  const t = useT();
  const {
    form,
    submit,
    error,
    pending,
    signInAs,
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
  } = useLoginPage(tenantAppCode);
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="text-lg font-semibold">Nova CS</span>
        </div>
        <div className="space-y-4">
          <h2 className="max-w-md text-3xl font-semibold leading-tight">
            {t("login.headline")}
          </h2>
          <p className="max-w-md text-sm text-sidebar-foreground/70">
            {t("login.intro")}
          </p>
        </div>
        <p className="text-xs text-sidebar-foreground/60">
          {t("login.workspace")}
        </p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {t("login.signIn")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("login.signInHint")}
            </p>
          </div>
          <Form form={form} onSubmit={submit} className="grid gap-4">
            {tenantDirectory ? (
              <FormField label={t("login.tenant")} htmlFor="tenant">
                <TenantSelector
                  service={tenantDirectory}
                  value={selectedTenant}
                  onChange={setSelectedTenant}
                  disabled={pending}
                />
              </FormField>
            ) : null}
            <FormField
              label={t("login.username")}
              htmlFor="username"
              error={
                errors.username?.message
                  ? t(errors.username.message)
                  : undefined
              }
            >
              <Input
                id="username"
                autoComplete="username"
                invalid={!!errors.username}
                {...register("username")}
              />
            </FormField>
            <FormField
              label={t("login.password")}
              htmlFor="password"
              error={
                errors.password?.message
                  ? t(errors.password.message)
                  : undefined
              }
            >
              <PasswordInput
                id="password"
                autoComplete="current-password"
                invalid={!!errors.password}
                {...register("password")}
              />
            </FormField>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" loading={pending} className="w-full">
              {t("login.signIn")}
            </Button>
          </Form>
          {demoAccounts.length ? (
            <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
              <p className="text-xs font-medium text-muted-foreground">
                {t("login.devAccounts")}
              </p>
              <div className="flex flex-wrap gap-2">
                {demoAccounts.map(account => (
                  <Button
                    key={account.username}
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => signInAs(account.username)}
                  >
                    {account.label}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
