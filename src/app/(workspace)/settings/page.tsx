import { SettingsPage } from "@/features/support";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
  return (
    <RequireAccess permission={Permissions.Settings.View}>
      <SettingsPage />
    </RequireAccess>
  );
}
