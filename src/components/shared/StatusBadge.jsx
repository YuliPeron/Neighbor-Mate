import { Badge } from "@/components/ui/badge";
import { STATUS_CONFIG, URGENCY_LEVELS } from "@/lib/constants";

export function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <Badge variant="outline" className={`${config.color} border font-medium text-xs`}>
      {config.label}
    </Badge>
  );
}

export function UrgencyBadge({ urgency }) {
  const config = URGENCY_LEVELS[urgency] || URGENCY_LEVELS.medium;
  return (
    <Badge variant="outline" className={`${config.color} border font-medium text-xs`}>
      {config.label}
    </Badge>
  );
}