import { redirect } from "next/navigation";

import { LoginPage } from "@/features/auth";
import { getServerSession } from "@/shared/auth/server/get-server-session";
import { resolveAuthMode, serverEnv } from "@/shared/lib/env";

export const dynamic = "force-dynamic";

const DEMO_ACCOUNTS = [
  { username: "admin", label: "Admin (full access)" },
  { username: "editor", label: "Editor" },
  { username: "viewer", label: "Viewer (read only)" },
];

export default async function Page() {
  if (await getServerSession()) redirect("/");
  const demoAccounts = resolveAuthMode() === "mock" ? DEMO_ACCOUNTS : [];
  const needsTenant = resolveAuthMode() === "accounts" && !serverEnv.tenantClientKey();
  const tenantAppCode = needsTenant ? serverEnv.appCode() || null : null;
  return <LoginPage demoAccounts={demoAccounts} tenantAppCode={tenantAppCode} />;
}
