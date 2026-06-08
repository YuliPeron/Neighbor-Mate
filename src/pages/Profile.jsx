import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Pencil, Save, X, ChevronLeft } from "lucide-react";
import PhotoUploader from "@/components/shared/PhotoUploader";
import RatingStars from "@/components/shared/RatingStars";
import SkillsPicker from "@/components/skills/SkillsPicker";
import ReviewsModal from "@/components/shared/ReviewsModal";
import { useLang } from "@/lib/LanguageContext";

export default function Profile() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [showReviews, setShowReviews] = useState(false);
  const { t } = useLang();

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });
  const profile = profiles[0];

  const { data: reviews = [] } = useQuery({
    queryKey: ["myReviews", user?.email],
    queryFn: () => base44.entities.Review.filter({ reviewed_email: user.email }),
    enabled: !!user?.email,
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.UserProfile.update(profile.id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["myProfile"] }); setEditing(false); },
  });

  const handlePhotoUploaded = (url) => {
    updateMutation.mutate({ photo_url: url });
  };

  const startEditing = () => { setForm({ ...profile }); setEditing(true); };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  if (isLoading || !profile) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;
  }

  const roleLabel = profile.role === "parent" ? t.parent : t.volunteer;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">{t.myProfile}</h1>
        {!editing ? (
          <Button variant="outline" size="sm" onClick={startEditing}>
            <Pencil size={14} className="me-1" /> {t.edit}
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              <X size={14} className="me-1" /> {t.cancel}
            </Button>
            <Button size="sm" onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}>
              <Save size={14} className="me-1" /> {t.save}
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <PhotoUploader
              photoUrl={profile.photo_url}
              name={profile.display_name}
              onUploaded={handlePhotoUploaded}
            />
            <div>
              {editing ? (
                <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} className="font-heading font-bold text-lg" />
              ) : (
                <h2 className="font-heading font-bold text-xl">{profile.display_name}</h2>
              )}
              <Badge variant="outline" className="mt-1">{roleLabel}</Badge>
              {avgRating && (
                <button
                  className="flex items-center gap-1 mt-1 hover:opacity-70 transition-opacity"
                  onClick={() => setShowReviews(true)}
                >
                  <RatingStars rating={parseFloat(avgRating)} size={14} />
                  <span className="text-sm text-muted-foreground">({reviews.length})</span>
                  <ChevronLeft size={13} className="text-muted-foreground" />
                </button>
              )}
            </div>
          </div>

          <Separator className="my-4" />

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">{t.neighborhood}</Label>
                {editing ? <Input value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} /> : <p className="font-medium">{profile.neighborhood || "—"}</p>}
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t.city}</Label>
                {editing ? <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /> : <p className="font-medium">{profile.city || "—"}</p>}
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">{t.shortBio}</Label>
              {editing ? (
                <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="h-20" />
              ) : (
                <p className="text-sm text-foreground">{profile.bio || t.noBioYet}</p>
              )}
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">{t.phone}</Label>
              {editing ? <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /> : <p className="font-medium">{profile.phone || "—"}</p>}
            </div>

            {profile.role === "volunteer" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">גיל</Label>
                    {editing ? (
                      <Input type="number" min={16} max={99} value={form.age || ""} onChange={(e) => setForm({ ...form, age: e.target.value ? parseInt(e.target.value) : "" })} placeholder="לדוגמה: 24" />
                    ) : (
                      <p className="font-medium">{profile.age || "—"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">מגדר</Label>
                    {editing ? (
                      <div className="flex gap-2 mt-1">
                        {["זכר", "נקבה", "אחר"].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setForm({ ...form, gender: g })}
                            className={`px-3 py-1 rounded-lg text-sm border transition-colors ${form.gender === g ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="font-medium">{profile.gender || "—"}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">עיסוק / רקע</Label>
                  {editing ? (
                    <Textarea
                      value={form.background || ""}
                      onChange={(e) => setForm({ ...form, background: e.target.value })}
                      placeholder="לדוגמה: סטודנטית להוראה, אמא לשלושה, מורה בחופשה..."
                      className="h-16"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{profile.background || "—"}</p>
                  )}
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">{t.skills}</Label>
                  {editing ? (
                    <SkillsPicker skills={form.skills || []} onChange={(skills) => setForm({ ...form, skills })} />
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(profile.skills || []).map((skill) => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                      {(!profile.skills || profile.skills.length === 0) && <p className="text-sm text-muted-foreground">{t.noSkillsAdded}</p>}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {reviews.length > 0 && (
        <Card
          className="cursor-pointer hover:shadow-md transition-all"
          onClick={() => setShowReviews(true)}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-heading">{t.reviews} ({reviews.length})</CardTitle>
              <ChevronLeft size={16} className="text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <RatingStars rating={parseFloat(avgRating)} size={15} />
              <span className="font-bold">{avgRating}</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {reviews.slice(0, 2).map((review) => (
              <div key={review.id} className="text-sm text-muted-foreground line-clamp-1">
                {review.comment ? `"${review.comment}"` : "—"}
              </div>
            ))}
            {reviews.length > 2 && (
              <p className="text-xs text-primary font-medium">{t.seeAllReviews(reviews.length)}</p>
            )}
          </CardContent>
        </Card>
      )}

      <ReviewsModal open={showReviews} onClose={() => setShowReviews(false)} reviews={reviews} />
    </div>
  );
}