import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Calendar, Star, Award, ChevronLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ActivityRequestCard from "@/components/cards/ActivityRequestCard";
import EmptyState from "@/components/shared/EmptyState";
import ViewToggle from "@/components/dashboard/ViewToggle";
import MapView from "@/components/map/MapView";
import { useLang } from "@/lib/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import { sortRequestsBySkillMatch, isSkillMatch } from "@/lib/skillMatch";

export default function VolunteerDashboard({ profile }) {
  const [view, setView] = useState("feed");
  const { t } = useLang();

  const { data: myApps = [] } = useQuery({
    queryKey: ["myApplications", profile.user_email],
    queryFn: () => base44.entities.Application.filter({ volunteer_email: profile.user_email }, "-created_date"),
  });

  const { data: myReviews = [] } = useQuery({
    queryKey: ["myReviews", profile.user_email],
    queryFn: () => base44.entities.Review.filter({ reviewed_email: profile.user_email }),
  });

  const acceptedRequestIds = myApps.filter((a) => a.status === "accepted").map((a) => a.request_id);

  const { data: pendingRequests = [] } = useQuery({
    queryKey: ["allPendingRequests"],
    queryFn: () => base44.entities.ActivityRequest.filter({ status: "pending" }, "-created_date", 50),
    staleTime: 0,
  });

  const { data: appliedRequests = [] } = useQuery({
    queryKey: ["allAppliedRequests"],
    queryFn: () => base44.entities.ActivityRequest.filter({ status: "applied" }, "-created_date", 50),
    staleTime: 0,
  });

  const rawRequests = [...pendingRequests, ...appliedRequests].sort(
    (a, b) => new Date(b.created_date) - new Date(a.created_date)
  );
  const volunteerSkills = profile?.skills || [];
  const allRequests = sortRequestsBySkillMatch(rawRequests, volunteerSkills);

  const avgRating = myReviews.length
    ? (myReviews.reduce((sum, r) => sum + r.rating, 0) / myReviews.length).toFixed(1)
    : "—";

  const firstName = profile.display_name?.split(" ")[0] || "";
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-bold">{t.volunteerGreeting(firstName)}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.volunteerSub}</p>
        </div>
        <div className="shrink-0 mt-1">
          <ViewToggle view={view} onChange={setView} />
        </div>
      </motion.div>

      {/* Volunteer CTA — no "Request" button here */}
      <Link to="/browse">
        <Card className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Search size={24} />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-lg">{t.browseRequests}</h3>
              <p className="text-sm opacity-90">{t.browseRequestsSub}</p>
            </div>
          </CardContent>
        </Card>
      </Link>

      <AnimatePresence mode="wait">
        {view === "feed" ? (
          <motion.div key="feed" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <Card
                className="text-center cursor-pointer hover:shadow-md hover:border-primary/40 transition-all"
                onClick={() => navigate("/my-applications")}
              >
                <CardContent className="p-3">
                  <Calendar size={18} className="mx-auto mb-1 text-primary" />
                  <p className="text-xl font-bold font-heading">{myApps.length}</p>
                  <p className="text-xs text-muted-foreground">{t.statApplied}</p>
                  {myApps.length > 0 && <ChevronLeft size={12} className="mx-auto mt-1 text-primary" />}
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="p-3">
                  <Award size={18} className="mx-auto mb-1 text-amber-600" />
                  <p className="text-xl font-bold font-heading">{acceptedRequestIds.length}</p>
                  <p className="text-xs text-muted-foreground">{t.statAccepted}</p>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="p-3">
                  <Star size={18} className="mx-auto mb-1 text-amber-500" />
                  <p className="text-xl font-bold font-heading">{avgRating}</p>
                  <p className="text-xs text-muted-foreground">{t.statRating}</p>
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="font-heading font-semibold text-lg mb-3">{t.requestsNearYou}</h2>
              {allRequests.length > 0 ? (
                <div className="space-y-3">
                  {allRequests.slice(0, 5).map((req) => (
                    <ActivityRequestCard
                      key={req.id}
                      request={req}
                      showStatus={false}
                      isSkillMatch={isSkillMatch(volunteerSkills, req.activity_type)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState icon={Search} title={t.noOpenRequests} description={t.noOpenRequestsSub} />
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="map" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
            <MapView requests={allRequests} profile={profile} volunteerSkills={volunteerSkills} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}