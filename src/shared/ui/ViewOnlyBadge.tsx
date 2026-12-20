import { Eye } from "lucide-react";
import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

/** Tells a reader that the page is shown without edit rights */
export function ViewOnlyBadge() {
  return (
    <Badge variant="secondary" className="gap-1">
      <Eye className="size-3" /> View only
    </Badge>
  );
}
