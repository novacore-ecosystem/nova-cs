import { redirect } from "next/navigation";

import { SessionProvider } from "@/shared/auth";
import { getServerSession } from "@/shared/auth/server/get-server-session";
import { WorkspaceShell } from "@/features/support";

export const dynamic = "force-dynamic";

/** Resolves the session on the server; guests never see the workspace */
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerSession();
  if (!user) redirect("/login");

  return (
    <SessionProvider user={user}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </SessionProvider>
  );
}
