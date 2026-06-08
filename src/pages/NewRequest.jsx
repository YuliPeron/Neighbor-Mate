import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Send } from "lucide-react";
import { ACTIVITY_TYPES, LOCATION_TYPES } from "@/lib/constants";
import { useLang } from "@/lib/LanguageContext";
import { motion } from "framer-motion";

export default function NewRequest() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLang();

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });
  const { data: profiles = [] } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });
  const profile = profiles[0];

  const [form, setForm] = useState({
    activity_type: "",
    custom_type: "",
    description: "",
    preferred_date: "",
    preferred_time: "",
    location_type: "my_house",
    urgency: "medium",
  });

  // Parse kids info from profile
  const kidsCount = profile?.kids_count || 1;
  const kidsAges = profile?.kids_ages || "";
  // Derive age range from kids_ages string (e.g. "3, 6, 9")
  const parsedAges = kidsAges.split(/[\s,،]+/).map(Number).filter((n) => !isNaN(n) && n > 0);
  const ageMin = parsedAges.length > 0 ? Math.min(...parsedAges) : 3;
  const ageMax = parsedAges.length > 0 ? Math.max(...parsedAges) : 10;

  const createRequest = useMutation({
    mutationFn: (data) => base44.entities.ActivityRequest.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["myRequests"] }); navigate("/"); },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createRequest.mutate({
      ...form,
      kids_count: kidsCount,
      age_range_min: ageMin,
      age_range_max: ageMax,
      parent_email: user.email,
      parent_name: profile?.display_name || user.full_name,
      neighborhood: profile?.neighborhood || "",
      city: profile?.city || "",
      status: "pending",
    });
  };

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </Button>
        <h1 className="font-heading text-xl font-bold">{t.newRequestTitle}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Activity Type */}
        <div>
          <Label className="mb-2 block">{t.activityType}</Label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ACTIVITY_TYPES).map(([key, { emoji }]) => (
              <Card
                key={key}
                className={`cursor-pointer transition-all ${form.activity_type === key ? "ring-2 ring-primary shadow-sm" : "hover:bg-muted/50"}`}
                onClick={() => update("activity_type", key)}
              >
                <CardContent className="p-3 flex items-center gap-2">
                  <span className="text-lg">{emoji}</span>
                  <span className="text-sm font-medium">{t[key] || key}</span>
                </CardContent>
              </Card>
            ))}
          </div>
          {form.activity_type === "other" && (
            <Input className="mt-2" placeholder={t.customActivityPlaceholder} value={form.custom_type} onChange={(e) => update("custom_type", e.target.value)} />
          )}
        </div>

        {/* Kids info from profile */}
        {profile && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/60 text-sm text-muted-foreground">
            <span>👧</span>
            <span>{kidsCount} ילד{kidsCount !== 1 ? "ים" : ""}{kidsAges ? ` · גילאים: ${kidsAges}` : ""}</span>
            <span className="text-xs opacity-60">(מהפרופיל שלך)</span>
          </div>
        )}

        {/* Date/Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>{t.preferredDate}</Label>
            <Input type="date" value={form.preferred_date} onChange={(e) => update("preferred_date", e.target.value)} />
          </div>
          <div>
            <Label>{t.time}</Label>
            <Select value={form.preferred_time} onValueChange={(v) => update("preferred_time", v)}>
              <SelectTrigger><SelectValue placeholder={t.timeFlexible} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">{t.timeMorning}</SelectItem>
                <SelectItem value="afternoon">{t.timeAfternoon}</SelectItem>
                <SelectItem value="evening">{t.timeEvening}</SelectItem>
                <SelectItem value="flexible">{t.timeFlexible}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Location */}
        <div>
          <Label className="mb-2 block">{t.location}</Label>
          <RadioGroup value={form.location_type} onValueChange={(v) => update("location_type", v)} className="grid grid-cols-2 gap-2">
            {Object.entries(LOCATION_TYPES).map(([key, { emoji }]) => (
              <Label
                key={key}
                htmlFor={key}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${form.location_type === key ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
              >
                <RadioGroupItem value={key} id={key} />
                <span>{emoji} {t[key] || key}</span>
              </Label>
            ))}
          </RadioGroup>
        </div>

        {/* Urgency */}
        <div>
          <Label>{t.urgency}</Label>
          <Select value={form.urgency} onValueChange={(v) => update("urgency", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">{t.urgencyLowFull}</SelectItem>
              <SelectItem value="medium">{t.urgencyMediumFull}</SelectItem>
              <SelectItem value="high">{t.urgencyHighFull}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div>
          <Label>{t.additionalDetails}</Label>
          <Textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder={t.additionalDetailsPlaceholder} className="h-20" />
        </div>

        <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={!form.activity_type || createRequest.isPending}>
          <Send size={18} className="me-2" />
          {createRequest.isPending ? t.posting : t.postRequestBtn}
        </Button>
      </form>
    </motion.div>
  );
}