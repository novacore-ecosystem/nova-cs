import { RequestsPage } from "@/features/support";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
  return (
    <RequireAccess permission={Permissions.Request.View}>
      <RequestsPage />
    </RequireAccess>
  );
}
