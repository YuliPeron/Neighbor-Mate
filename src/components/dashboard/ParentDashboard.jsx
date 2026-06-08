import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Clock, CheckCircle2, Inbox, Star } from "lucide-react";
import { Link } from "react-router-dom";
import ActivityRequestCard from "@/components/cards/ActivityRequestCard";
import EmptyState from "@/components/shared/EmptyState";
import ViewToggle from "@/components/dashboard/ViewToggle";
import MapView from "@/components/map/MapView";
import PendingApplicationsPanel from "@/components/dashboard/PendingApplicationsPanel";
import UserAvatar from "@/components/shared/UserAvatar";
import RatingStars from "@/components/shared/RatingStars";
import { useLang } from "@/lib/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

export default function ParentDashboard({ profile }) {
  const [view, setView] = useState("feed");
  const { t } = useLang();

  const activeRef = useRef(null);
  const coordinatingRef = useRef(null);
  const doneRef = useRef(null);

  const { data: myRequests = [], isLoading } = useQuery({
    queryKey: ["myRequests", profile.user_email],
    queryFn: () => base44.entities.ActivityRequest.filter({ parent_email: profile.user_email }, "-created_date"),
  });

  const { data: allPendingRequests = [] } = useQuery({
    queryKey: ["allPendingRequests"],
    queryFn: () => base44.entities.ActivityRequest.filter({ status: "pending" }, "-created_date", 50),
    staleTime: 0,
  });

  const { data: allAppliedRequests = [] } = useQuery({
    queryKey: ["allAppliedRequests"],
    queryFn: () => base44.entities.ActivityRequest.filter({ status: "applied" }, "-created_date", 50),
    staleTime: 0,
  });

  const allActiveRequests = [...allPendingRequests, ...allAppliedRequests].sort(
    (a, b) => new Date(b.created_date) - new Date(a.created_date)
  );

  const { data: allReviews = [] } = useQuery({
    queryKey: ["allReviews", profile.user_email],
    queryFn: () => base44.entities.Review.filter({ reviewer_email: profile.user_email }),
  });

  const activeRequests = myRequests.filter((r) => ["pending", "applied"].includes(r.status));
  const coordinatingRequests = myRequests.filter((r) => r.status === "confirmed");
  const doneRequests = myRequests.filter((r) => r.status === "done");
  const pastRequests = myRequests.filter((r) => ["done", "cancelled"].includes(r.status));
  const firstName = profile.display_name?.split(" ")[0] || "";

  const scrollTo = (ref) => {
    setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const stats = [
    { label: "פעיל", value: activeRequests.length, icon: Clock, color: "text-amber-600", ref: activeRef },
    { label: "תואם", value: coordinatingRequests.length, icon: CheckCircle2, color: "text-primary", ref: coordinatingRef },
    { label: "הושלם", value: doneRequests.length, icon: CheckCircle2, color: "text-muted-foreground", ref: doneRef },
  ];

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-bold">{t.parentGreeting(firstName)}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.parentSub}</p>
        </div>
        <div className="shrink-0 mt-1">
          <ViewToggle view={view} onChange={setView} />
        </div>
      </motion.div>

      {/* CTA — parent only */}
      <Link to="/new-request">
        <Card className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <PlusCircle size={24} />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-lg">{t.postRequest}</h3>
              <p className="text-sm opacity-90">{t.postRequestSub}</p>
            </div>
          </CardContent>
        </Card>
      </Link>

      <AnimatePresence mode="wait">
        {view === "feed" ? (
          <motion.div key="feed" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {stats.map((stat) => (
                <Card
                  key={stat.label}
                  className="text-center cursor-pointer hover:shadow-md hover:border-primary/40 transition-all active:scale-95"
                  onClick={() => scrollTo(stat.ref)}
                >
                  <CardContent className="p-3">
                    <stat.icon size={18} className={`mx-auto mb-1 ${stat.color}`} />
                    <p className="text-xl font-bold font-heading">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <PendingApplicationsPanel myRequests={myRequests} />

            <div ref={activeRef}>
              <h2 className="font-heading font-semibold text-lg mb-3">בקשות פעילות</h2>
              {isLoading ? (
                <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />)}</div>
              ) : activeRequests.length > 0 ? (
                <div className="space-y-3">{activeRequests.map((req) => <ActivityRequestCard key={req.id} request={req} />)}</div>
              ) : (
                <EmptyState icon={Inbox} title={t.noActiveRequests} description={t.noActiveRequestsSub} />
              )}
            </div>

            {coordinatingRequests.length > 0 && (
              <div ref={coordinatingRef}>
                <h2 className="font-heading font-semibold text-lg mb-3">📱 בתיאום</h2>
                <div className="space-y-3">{coordinatingRequests.map((req) => <ActivityRequestCard key={req.id} request={req} />)}</div>
              </div>
            )}

            {doneRequests.length > 0 && (
              <div ref={doneRef}>
                <h2 className="font-heading font-semibold text-lg mb-3">✅ פעילויות שהושלמו</h2>
                <div className="space-y-3">
                  {doneRequests.map((req) => {
                    const review = allReviews.find((r) => r.request_id === req.id);
                    return (
                      <Card key={req.id} className="border-border/60">
                        <CardContent className="p-4 space-y-3">
                          <ActivityRequestCard request={req} />
                          {req.accepted_volunteer_name && (
                            <div className="flex items-center justify-between pt-1 border-t border-border">
                              <div className="flex items-center gap-2">
                                <UserAvatar name={req.accepted_volunteer_name} size="sm" />
                                <span className="text-sm font-medium">{req.accepted_volunteer_name}</span>
                              </div>
                              {review ? (
                                <div className="flex items-center gap-1">
                                  <RatingStars rating={review.rating} size={13} />
                                  <span className="text-xs text-muted-foreground">דירגת</span>
                                </div>
                              ) : (
                                <Link to={`/request/${req.id}`}>
                                  <Badge variant="outline" className="text-xs cursor-pointer border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100">
                                    <Star size={11} className="me-1" /> דרג מתנדב
                                  </Badge>
                                </Link>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cancelled requests — no dedicated section, just skip */}
          </motion.div>
        ) : (
          <motion.div key="map" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
            <MapView requests={allActiveRequests} profile={profile} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}