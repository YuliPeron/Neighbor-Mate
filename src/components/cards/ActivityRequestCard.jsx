import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { format } from "date-fns";
import { LOCATION_TYPES } from "@/lib/constants";
import ActivityTypeBadge from "@/components/shared/ActivityTypeBadge";
import { StatusBadge, UrgencyBadge } from "@/components/shared/StatusBadge";
import { Link } from "react-router-dom";

export default function ActivityRequestCard({ request, showStatus = true, isSkillMatch = false }) {
  const loc = LOCATION_TYPES[request.location_type] || LOCATION_TYPES.public_space;

  return (
    <Link to={`/request/${request.id}`}>
      <Card className={`hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden ${isSkillMatch ? "border-primary/40 ring-1 ring-primary/20" : "border-border/60"}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex flex-wrap gap-1.5">
              <ActivityTypeBadge type={request.activity_type} customType={request.custom_type} />
              {request.urgency === "high" && <UrgencyBadge urgency={request.urgency} />}
              {isSkillMatch && (
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                  מתאים לך ✨
                </span>
              )}
            </div>
            {showStatus && <StatusBadge status={request.status} />}
          </div>

          {request.description && (
            <p className="text-sm text-foreground mb-3 line-clamp-2">
              {request.description}
            </p>
          )}

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users size={13} />
              {request.kids_count} kid{request.kids_count !== 1 ? "s" : ""}
              {request.age_range_min && ` (${request.age_range_min}-${request.age_range_max}y)`}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {request.preferred_date
                ? format(new Date(request.preferred_date), "MMM d")
                : "Flexible"}
            </span>
            {request.preferred_time && (
              <span className="flex items-center gap-1">
                <Clock size={13} />
                {request.preferred_time}
              </span>
            )}
            <span className="flex items-center gap-1">
              <MapPin size={13} />
              {loc.emoji} {loc.label}
            </span>
          </div>

          {request.neighborhood && (
            <p className="text-xs text-muted-foreground mt-2">
              📍 {request.neighborhood}{request.city ? `, ${request.city}` : ""}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}