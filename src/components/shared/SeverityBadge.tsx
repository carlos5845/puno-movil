import { Badge } from "@/components/ui/badge";
import { SEVERITY_COLORS, SEVERITY_LABELS } from "@/lib/constants";
import type { Severity } from "@/lib/types";
import { cn } from "@/lib/utils";

type SeverityBadgeProps = {
  severity: Severity;
  className?: string;
};

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", SEVERITY_COLORS[severity], className)}
    >
      {SEVERITY_LABELS[severity]}
    </Badge>
  );
}
