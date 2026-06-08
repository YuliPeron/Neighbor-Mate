import { Badge } from "@/components/ui/badge";
import { ACTIVITY_TYPES } from "@/lib/constants";

export default function ActivityTypeBadge({ type, customType }) {
  const config = ACTIVITY_TYPES[type] || ACTIVITY_TYPES.other;
  return (
    <Badge className={`${config.color} border-0 font-medium`}>
      <span className="mr-1">{config.emoji}</span>
      {type === "other" && customType ? customType : config.label}
    </Badge>
  );
}