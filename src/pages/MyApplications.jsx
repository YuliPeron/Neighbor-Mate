import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, MapPin, Users, Inbox, CheckCircle2 } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import ActivityTypeBadge from "@/components/shared/ActivityTypeBadge";
import { useLang } from "@/lib/LanguageContext";
import { format } from "date-fns";
import { LOCATION_TYPES } from "@/lib/constants";

const TABS = [
  { key: "active",     label: "הוגשה" },
  { key: "confirmed",  label: "תואם" },
  { key: "done",       label: "הושלם" },
];

export default function MyApplications() {
  const navigate = useNavigate();
  const { t } = useLang();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("active");

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: myApps = [], isLoading } = useQuery({
    queryKey: ["myApplications", user?.email],
    queryFn: () => base44.entities.Application.filter({ volunteer_email: user.email }, "-created_date"),
    enabled: !!user?.email,
  });

  const requestIds = [...new Set(myApps.map((a) => a.request_id))];

  const { data: requests = [] } = useQuery({
    queryKey: ["appRequests", requestIds.join(",")],
    queryFn: async () => {
      if (!requestIds.length) return [];
      const results = await Promise.all(requestIds.map((id) => base44.entities.ActivityRequest.filter({ id })));
      return results.flat();
    },
    enabled: requestIds.length > 0,
  });

  const requestMap = Object.fromEntries(requests.map((r) => [r.id, r]));

  const markDoneMutation = useMutation({
    mutationFn: (requestId) =>
      base44.entities.ActivityRequest.update(requestId, { status: "done" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appRequests"] });
      queryClient.invalidateQueries({ queryKey: ["myApplications"] });
    },
  });

  // Categorise each app
  const categorise = (app) => {
    const req = requestMap[app.request_id];
    if (!req) return "active";
    if (req.status === "done") return "done";
    if (req.status === "confirmed" && app.status === "accepted") return "confirmed";
    if (req.status === "cancelled" || app.status === "rejected") return "done"; // archived
    return "active";
  };

  const tabApps = myApps.filter((app) => categorise(app) === activeTab);

  const counts = {
    active:    myApps.filter((a) => categorise(a) === "active").length,
    confirmed: myApps.filter((a) => categorise(a) === "confirmed").length,
    done:      myApps.filter((a) => categorise(a) === "done").length,
  };

  const getStatusBadge = (app) => {
    const req = requestMap[app.request_id];
    if (req?.status === "done")      return <Badge variant="outline" className="bg-muted text-muted-foreground border-border text-xs">הושלם</Badge>;
    if (req?.status === "confirmed") return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">תואם ✓</Badge>;
    if (req?.status === "cancelled" || app.status === "rejected") return <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 text-xs">לא נבחרת</Badge>;
    return <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 text-xs">הוגשה</Badge>;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowRight size={18} />
        </Button>
        <div>
          <h1 className="font-heading text-2xl font-bold">{t.myApplicationsTitle}</h1>
          <p className="text-muted-foreground text-sm">{myApps.length} {t.applicationsCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                activeTab === tab.key ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
              }`}>
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : tabApps.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={activeTab === "active" ? t.noApplicationsYet : activeTab === "confirmed" ? "אין בקשות מתואמות" : "אין פעילויות שהושלמו"}
          description={activeTab === "active" ? t.noApplicationsYetSub : activeTab === "confirmed" ? "כאן יופיעו הבקשות שהורה אישר אותך" : "כאן יופיעו הפעילויות שסיימת"}
        >
          {activeTab === "active" && (
            <Button onClick={() => navigate("/browse")} className="mt-2">{t.browseRequests}</Button>
          )}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {tabApps.map((app) => {
            const req = requestMap[app.request_id];
            const loc = req ? (LOCATION_TYPES[req.location_type] || LOCATION_TYPES.public_space) : null;
            const isConfirmed = categorise(app) === "confirmed";

            return (
              <Card
                key={app.id}
                className={`overflow-hidden transition-all ${isConfirmed ? "border-primary/40 ring-1 ring-primary/10" : "border-border/60"}`}
              >
                <CardContent className="p-4">
                  <div
                    className="cursor-pointer"
                    onClick={() => navigate(`/request/${app.request_id}`)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex flex-wrap gap-1.5">
                        {req && <ActivityTypeBadge type={req.activity_type} customType={req.custom_type} />}
                      </div>
                      {getStatusBadge(app)}
                    </div>

                    {req?.description && (
                      <p className="text-sm text-foreground mb-2 line-clamp-2">{req.description}</p>
                    )}

                    {app.message && (
                      <p className="text-xs text-muted-foreground mb-2 italic line-clamp-1">
                        ההודעה שלי: "{app.message}"
                      </p>
                    )}

                    {req && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users size={12} /> {req.kids_count} ילדים
                        </span>
                        {req.preferred_date && (
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {format(new Date(req.preferred_date), "d/M/yyyy")}
                          </span>
                        )}
                        {loc && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {loc.emoji} {loc.label}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* "Mark as done" button — only in תואם tab */}
                  {isConfirmed && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <Button
                        className="w-full h-10 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 font-semibold gap-2"
                        variant="outline"
                        disabled={markDoneMutation.isPending}
                        onClick={() => markDoneMutation.mutate(app.request_id)}
                      >
                        <CheckCircle2 size={16} />
                        {markDoneMutation.isPending ? "שומר..." : "סמן שהפעילות בוצעה ✓"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}