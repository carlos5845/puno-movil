import { Badge } from "@/components/ui/badge";
import {
  STATUS_COLORS,
  STATUS_LABELS,
  type AnyStatus,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: AnyStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STATUS_COLORS[status], className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
