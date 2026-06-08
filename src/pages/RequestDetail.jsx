import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Fetches the volunteer's profile to show their photo in the applicant list
function ApplicationCard({ app, request, onAccept, isPending, t }) {
  const { data: vProfiles = [] } = useQuery({
    queryKey: ["volunteerProfile", app.volunteer_email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: app.volunteer_email }),
  });
  const vProfile = vProfiles[0];
  return (
    <div className="p-3 rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserAvatar name={app.volunteer_name} photoUrl={vProfile?.photo_url} size="sm" />
          <div>
            <p className="text-sm font-medium">{app.volunteer_name}</p>
            <p className="text-xs text-muted-foreground">{t.appStatus}: {app.status}</p>
          </div>
        </div>
        {app.status === "applied" && ["pending", "applied"].includes(request.status) && (
          <Button size="sm" onClick={onAccept} disabled={isPending}>
            <Check size={14} className="me-1" /> {t.accept}
          </Button>
        )}
      </div>
      {app.message && <p className="text-sm text-muted-foreground mt-2 ps-10">{app.message}</p>}
    </div>
  );
}
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MapPin, Users, Clock, Send, Check, Star } from "lucide-react";
import { format } from "date-fns";
import { LOCATION_TYPES } from "@/lib/constants";
import { StatusBadge, UrgencyBadge } from "@/components/shared/StatusBadge";
import ActivityTypeBadge from "@/components/shared/ActivityTypeBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import RatingStars from "@/components/shared/RatingStars";
import { useLang } from "@/lib/LanguageContext";
import { motion } from "framer-motion";

export default function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLang();
  const [applyMsg, setApplyMsg] = useState("");
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });
  const { data: profiles = [] } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });
  const myProfile = profiles[0];

  const { data: request, isLoading } = useQuery({
    queryKey: ["request", id],
    queryFn: () => base44.entities.ActivityRequest.filter({ id }),
    select: (data) => data[0],
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["applications", id],
    queryFn: () => base44.entities.Application.filter({ request_id: id }),
    enabled: !!id,
  });

  const { data: existingReviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => base44.entities.Review.filter({ request_id: id }),
    enabled: !!id,
  });

  const isVolunteerMode = myProfile?.role === "volunteer";
  // In volunteer mode, always act as volunteer (even on own requests)
  const isOwner = user?.email === request?.parent_email && !isVolunteerMode;
  const isOwnRequest = user?.email === request?.parent_email;
  const myApp = applications.find((a) => a.volunteer_email === user?.email);
  const alreadyReviewed = existingReviews.some((r) => r.reviewer_email === user?.email);

  const applyMutation = useMutation({
    mutationFn: (data) => base44.entities.Application.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", id] });
      setShowApplyForm(false);
      base44.entities.ActivityRequest.update(id, { status: "applied" });
      queryClient.invalidateQueries({ queryKey: ["request", id] });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async ({ appId, volunteerEmail, volunteerName }) => {
      // Accept chosen, reject the rest
      await base44.entities.Application.update(appId, { status: "accepted" });
      await Promise.all(
        applications
          .filter((a) => a.id !== appId && a.status === "applied")
          .map((a) => base44.entities.Application.update(a.id, { status: "rejected" }))
      );
      await base44.entities.ActivityRequest.update(id, { status: "confirmed", accepted_volunteer_email: volunteerEmail, accepted_volunteer_name: volunteerName });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", id] });
      queryClient.invalidateQueries({ queryKey: ["request", id] });
      queryClient.invalidateQueries({ queryKey: ["myRequests"] });
      queryClient.invalidateQueries({ queryKey: ["allPendingRequests"] });
      queryClient.invalidateQueries({ queryKey: ["allAppliedRequests"] });
    },
  });

  const markCoordinatingMutation = useMutation({
    mutationFn: () => base44.entities.ActivityRequest.update(id, { status: "confirmed" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["request", id] }),
  });

  const markDoneMutation = useMutation({
    mutationFn: () => base44.entities.ActivityRequest.update(id, { status: "done" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["request", id] }),
  });

  const reviewMutation = useMutation({
    mutationFn: (data) => base44.entities.Review.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews", id] }),
  });

  if (isLoading || !request) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;
  }

  const loc = LOCATION_TYPES[request.location_type] || LOCATION_TYPES.public_space;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft size={20} /></Button>
        <h1 className="font-heading text-xl font-bold">{t.activityRequest}</h1>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex flex-wrap gap-2">
              <ActivityTypeBadge type={request.activity_type} customType={request.custom_type} />
              <UrgencyBadge urgency={request.urgency} />
            </div>
            <StatusBadge status={request.status} />
          </div>

          {request.description && <p className="text-foreground">{request.description}</p>}
          <Separator />

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users size={16} />
              <span>{t.kidsCount(request.kids_count)}{request.age_range_min ? ` · ${request.age_range_min}–${request.age_range_max}` : ""}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar size={16} />
              <span>{request.preferred_date ? format(new Date(request.preferred_date), "MMM d, yyyy") : "—"}</span>
            </div>
            {request.preferred_time && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock size={16} />
                <span className="capitalize">{request.preferred_time}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin size={16} />
              <span>{loc.emoji} {t[request.location_type] || loc.label}</span>
            </div>
          </div>

          {request.neighborhood && (
            <p className="text-sm text-muted-foreground">📍 {request.neighborhood}{request.city ? `, ${request.city}` : ""}</p>
          )}
          {request.parent_name && (
            <div className="flex items-center gap-2 pt-2">
              <UserAvatar name={request.parent_name} size="sm" />
              <span className="text-sm font-medium">{request.parent_name}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Own-request testing notice */}
      {isOwnRequest && isVolunteerMode && !myApp && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
          <span>⚠️</span>
          <span>זו הבקשה שלך – מצב מתנדב מאפשר להגיש מועמדות לצורכי הדגמה</span>
        </div>
      )}

      {/* Volunteer apply */}
      {!isOwner && !myApp && ["pending", "applied"].includes(request.status) && (
        <Card>
          <CardContent className="p-5">
            {!showApplyForm ? (
              <Button className="w-full h-12 font-semibold" onClick={() => setShowApplyForm(true)}>
                <Send size={18} className="me-2" /> {t.applyToLead}
              </Button>
            ) : (
              <div className="space-y-3">
                <h3 className="font-heading font-semibold">{t.yourMessage}</h3>
                <Textarea value={applyMsg} onChange={(e) => setApplyMsg(e.target.value)} placeholder={t.messagePlaceholder} className="h-24" />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowApplyForm(false)}>{t.cancel}</Button>
                  <Button
                    className="flex-1"
                    onClick={() => applyMutation.mutate({ request_id: id, volunteer_email: user.email, volunteer_name: myProfile?.display_name || user.full_name, message: applyMsg, status: "applied" })}
                    disabled={applyMutation.isPending}
                  >
                    {applyMutation.isPending ? t.applying : t.submitApplication}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {myApp && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Check className="text-primary" size={20} />
            <div>
              <p className="font-medium text-sm">{t.youApplied}</p>
              <p className="text-xs text-muted-foreground">{t.appStatus}: {myApp.status}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {isOwner && applications.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">{t.volunteerApplications} ({applications.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                request={request}
                onAccept={() => acceptMutation.mutate({ appId: app.id, volunteerEmail: app.volunteer_email, volunteerName: app.volunteer_name })}
                isPending={acceptMutation.isPending}
                t={t}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Coordinating banner */}
      {isOwner && request.status === "confirmed" && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Check className="text-green-600" size={18} />
              <p className="text-sm font-medium text-green-800">
                תואם עם {request.accepted_volunteer_name} – צרו קשר ישירות לתיאום שעה ומיקום
              </p>
            </div>
            <Button
              className="w-full h-11 font-semibold"
              onClick={() => markDoneMutation.mutate()}
              disabled={markDoneMutation.isPending}
            >
              ✅ פעילות בוצעה
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Rate volunteer after done */}
      {isOwner && request.status === "done" && request.accepted_volunteer_email && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">
              {alreadyReviewed ? `הדירוג שלך עבור ${request.accepted_volunteer_name}` : t.rateVolunteer}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alreadyReviewed ? (
              <div className="space-y-2">
                <RatingStars rating={existingReviews.find((r) => r.reviewer_email === user?.email)?.rating || 0} size={24} />
                {existingReviews.find((r) => r.reviewer_email === user?.email)?.comment && (
                  <p className="text-sm text-muted-foreground italic">
                    "{existingReviews.find((r) => r.reviewer_email === user?.email).comment}"
                  </p>
                )}
                <p className="text-xs text-muted-foreground">תודה על הדירוג!</p>
              </div>
            ) : (
              <>
                <RatingStars rating={reviewRating} interactive onChange={setReviewRating} size={28} />
                <Textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder={t.howWasActivity} className="h-16" />
                <Button
                  className="w-full"
                  disabled={!reviewRating || reviewMutation.isPending}
                  onClick={() => reviewMutation.mutate({ request_id: id, reviewer_email: user.email, reviewed_email: request.accepted_volunteer_email, rating: reviewRating, comment: reviewComment })}
                >
                  <Star size={16} className="me-2" /> {t.submitReview}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}