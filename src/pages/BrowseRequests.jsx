import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import ActivityRequestCard from "@/components/cards/ActivityRequestCard";
import EmptyState from "@/components/shared/EmptyState";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { useLang } from "@/lib/LanguageContext";
import { sortRequestsBySkillMatch, isSkillMatch } from "@/lib/skillMatch";

export default function BrowseRequests() {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const { t } = useLang();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });
  const volunteerSkills = profiles[0]?.skills || [];

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["openRequests"],
    queryFn: () => base44.entities.ActivityRequest.filter({ status: "pending" }, "-created_date", 50),
  });

  const filtered = requests.filter((r) => {
    const matchType = selectedType === "all" || r.activity_type === selectedType;
    const matchSearch =
      !search ||
      r.description?.toLowerCase().includes(search.toLowerCase()) ||
      r.neighborhood?.toLowerCase().includes(search.toLowerCase()) ||
      r.city?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const sorted = sortRequestsBySkillMatch(filtered, volunteerSkills);
  const matchCount = sorted.filter((r) => isSkillMatch(volunteerSkills, r.activity_type)).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">{t.browseTitle}</h1>
        {matchCount > 0 && (
          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
            ✨ {matchCount} מתאימות לך
          </Badge>
        )}
      </div>

      <div className="relative">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input
          placeholder={t.searchPlaceholder}
          className="ps-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <Badge
          variant={selectedType === "all" ? "default" : "outline"}
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setSelectedType("all")}
        >
          {t.filterAll}
        </Badge>
        {Object.entries(ACTIVITY_TYPES).map(([key, { emoji }]) => (
          <Badge
            key={key}
            variant={selectedType === key ? "default" : "outline"}
            className="cursor-pointer whitespace-nowrap"
            onClick={() => setSelectedType(key)}
          >
            {emoji} {t[key] || key}
          </Badge>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />)}</div>
      ) : sorted.length > 0 ? (
        <div className="space-y-3">
          {sorted.map((req) => (
            <ActivityRequestCard
              key={req.id}
              request={req}
              showStatus={false}
              isSkillMatch={isSkillMatch(volunteerSkills, req.activity_type)}
            />
          ))}
        </div>
      ) : (
        <EmptyState icon={Filter} title={t.noMatchingRequests} description={t.noMatchingSub} />
      )}
    </div>
  );
}