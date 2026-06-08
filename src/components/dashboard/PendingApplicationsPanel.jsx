import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Star, Users, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import UserAvatar from "@/components/shared/UserAvatar";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { motion, AnimatePresence } from "framer-motion";

function VolunteerProfileCard({ app }) {
  const { data: profiles = [] } = useQuery({
    queryKey: ["volunteerProfile", app.volunteer_email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: app.volunteer_email }),
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ["volunteerReviews", app.volunteer_email],
    queryFn: () => base44.entities.Review.filter({ reviewed_email: app.volunteer_email }),
  });
  const [showAllReviews, setShowAllReviews] = useState(false);

  const profile = profiles[0];
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      {/* Header: avatar + name + identity chips */}
      <div className="p-4 flex items-start gap-3">
        <UserAvatar name={app.volunteer_name} photoUrl={profile?.photo_url} size="lg" />
        <div className="flex-1 min-w-0">
          <p className="font-heading font-bold text-base leading-tight">{app.volunteer_name}</p>
          {profile?.city && (
            <p className="text-xs text-muted-foreground mt-0.5">📍 {profile.city}</p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {profile?.age && (
              <span className="inline-flex items-center gap-1 bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">
                🎂 גיל {profile.age}
              </span>
            )}
            {profile?.gender && (
              <span className="inline-flex items-center gap-1 bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">
                {profile.gender === "זכר" ? "👦" : profile.gender === "נקבה" ? "👧" : "🧑"} {profile.gender}
              </span>
            )}
          </div>
        </div>
        {/* Star rating summary */}
        {avgRating && (
          <div className="shrink-0 flex flex-col items-center gap-0.5 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
            <span className="font-bold text-amber-700 text-sm leading-none">{avgRating}</span>
            <Star size={11} className="fill-amber-400 text-amber-400" />
            <span className="text-xs text-amber-600 leading-none">{reviews.length}</span>
          </div>
        )}
      </div>

      <div className="px-4 pb-4 space-y-3">
        {/* Background / Occupation */}
        {profile?.background && (
          <div className="bg-secondary/60 rounded-xl px-3 py-2.5">
            <p className="text-xs font-semibold text-muted-foreground mb-0.5">עיסוק / רקע</p>
            <p className="text-sm text-foreground">{profile.background}</p>
          </div>
        )}

        {/* Bio */}
        {profile?.bio && (
          <p className="text-xs text-muted-foreground italic">"{profile.bio}"</p>
        )}

        {/* Skills */}
        {profile?.skills?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">כישורים</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((s) => (
                <Badge key={s} variant="secondary" className="text-xs rounded-full">{s}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        {reviews.length > 0 ? (
          <div className="border-t border-border/50 pt-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} size={13} className={i <= Math.round(parseFloat(avgRating)) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/20"} />
                ))}
              </div>
              <span className="font-semibold text-amber-700 text-sm">{avgRating}</span>
              <span className="text-muted-foreground text-xs">({reviews.length} ביקורות)</span>
            </div>
            <div className="space-y-1.5">
              {(showAllReviews ? reviews : reviews.slice(0, 2)).map((r) => (
                r.comment ? (
                  <div key={r.id} className="bg-muted/60 rounded-lg px-2.5 py-2">
                    <div className="flex gap-0.5 mb-1">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} size={10} className={i <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/20"} />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">"{r.comment}"</p>
                  </div>
                ) : null
              ))}
            </div>
            {reviews.length > 2 && (
              <button
                className="text-xs text-primary mt-1.5 hover:underline"
                onClick={() => setShowAllReviews((v) => !v)}
              >
                {showAllReviews ? "הצג פחות" : `הצג עוד ${reviews.length - 2} ביקורות`}
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground border-t border-border/50 pt-2.5">
            מתנדב/ת חדש/ה — עדיין אין ביקורות
          </p>
        )}

        {/* Volunteer's message — separate section */}
        {app.message && (
          <div className="border border-primary/20 bg-primary/5 rounded-xl px-3 py-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <MessageSquare size={12} className="text-primary" />
              <p className="text-xs font-semibold text-primary">הודעה מהמתנדב/ת</p>
            </div>
            <p className="text-sm text-foreground">{app.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ApplicationRow({ app, onAccept, onDecline, isPending }) {
  const [expanded, setExpanded] = useState(false);

  const { data: volunteerProfiles = [] } = useQuery({
    queryKey: ["volunteerProfile", app.volunteer_email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: app.volunteer_email }),
  });
  const volunteerProfile = volunteerProfiles[0];

  return (
    <div className="rounded-xl border border-border bg-card/50 overflow-hidden">
      {/* Collapsed header row */}
      <div
        className="flex items-center gap-2.5 p-3 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <UserAvatar name={app.volunteer_name} photoUrl={volunteerProfile?.photo_url} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{app.volunteer_name}</p>
          <p className="text-xs text-muted-foreground">לחץ לצפייה בפרופיל המלא</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2 text-destructive border-destructive/30 hover:bg-destructive/10"
            onClick={() => onDecline(app.id)}
            disabled={isPending}
          >
            <X size={13} />
          </Button>
          <Button
            size="sm"
            className="h-7 px-3 bg-primary text-xs"
            onClick={() => onAccept(app)}
            disabled={isPending}
          >
            <Check size={13} className="me-1" /> אשר
          </Button>
          <div className="text-muted-foreground">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">
              <VolunteerProfileCard app={app} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PendingApplicationsPanel({ myRequests }) {
  const queryClient = useQueryClient();
  const myRequestIds = myRequests.map((r) => r.id);

  const { data: allApplications = [] } = useQuery({
    queryKey: ["allMyApplications", myRequestIds.join(",")],
    queryFn: async () => {
      const results = await Promise.all(
        myRequestIds.map((rid) =>
          base44.entities.Application.filter({ request_id: rid, status: "applied" })
        )
      );
      return results.flat();
    },
    enabled: myRequestIds.length > 0,
  });

  const acceptMutation = useMutation({
    mutationFn: async ({ app, allAppsForRequest }) => {
      await base44.entities.Application.update(app.id, { status: "accepted" });
      await Promise.all(
        allAppsForRequest
          .filter((a) => a.id !== app.id)
          .map((a) => base44.entities.Application.update(a.id, { status: "rejected" }))
      );
      await base44.entities.ActivityRequest.update(app.request_id, {
        status: "confirmed",
        accepted_volunteer_email: app.volunteer_email,
        accepted_volunteer_name: app.volunteer_name,
      });
    },
    onSuccess: (_, { app }) => {
      queryClient.invalidateQueries({ queryKey: ["allMyApplications"] });
      queryClient.invalidateQueries({ queryKey: ["myRequests"] });
      queryClient.invalidateQueries({ queryKey: ["request", app.request_id] });
    },
  });

  const declineMutation = useMutation({
    mutationFn: (appId) => base44.entities.Application.update(appId, { status: "rejected" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["allMyApplications"] }),
  });

  if (allApplications.length === 0) return null;

  const grouped = allApplications.reduce((acc, app) => {
    if (!acc[app.request_id]) acc[app.request_id] = [];
    acc[app.request_id].push(app);
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-primary/25 bg-primary/5">
        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Users size={15} className="text-primary-foreground" />
            </div>
            <CardTitle className="text-base font-heading">מועמדים לבקשות שלי</CardTitle>
            <Badge className="ms-auto">{allApplications.length}</Badge>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          {Object.entries(grouped).map(([requestId, apps]) => {
            const req = myRequests.find((r) => r.id === requestId);
            const actType = req ? (ACTIVITY_TYPES[req.activity_type] || ACTIVITY_TYPES.other) : null;
            return (
              <div key={requestId}>
                {actType && req && (
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                    {actType.emoji} {actType.label} · {req.neighborhood || req.city || ""}
                  </p>
                )}
                <div className="space-y-2">
                  {apps.map((app) => (
                    <ApplicationRow
                      key={app.id}
                      app={app}
                      onAccept={(a) => acceptMutation.mutate({ app: a, allAppsForRequest: apps })}
                      onDecline={(appId) => declineMutation.mutate(appId)}
                      isPending={acceptMutation.isPending || declineMutation.isPending}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </motion.div>
  );
}