import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Heart, Sparkles, LogOut, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLang } from "@/lib/LanguageContext";

export default function Settings() {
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

  const switchRole = useMutation({
    mutationFn: (newRole) => base44.entities.UserProfile.update(profile.id, { role: newRole }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["myProfile"] }),
  });

  if (!profile) return null;

  const otherRole = profile.role === "parent" ? "volunteer" : "parent";

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </Button>
        <h1 className="font-heading text-xl font-bold">{t.settingsTitle}</h1>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-heading">{t.yourRole}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{t.currentlyParent(profile.role)}</p>
          <Button variant="outline" className="w-full h-12" onClick={() => switchRole.mutate(otherRole)} disabled={switchRole.isPending}>
            {otherRole === "volunteer" ? <Sparkles size={18} className="me-2" /> : <Heart size={18} className="me-2" />}
            {otherRole === "volunteer" ? t.switchToVolunteer : t.switchToParent}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-heading">{t.account}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground">{t.email}</p>
            <p className="text-sm font-medium">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t.name}</p>
            <p className="text-sm font-medium">{user?.full_name}</p>
          </div>
          <Separator />
          <Button variant="destructive" className="w-full" onClick={() => base44.auth.logout("/")}>
            <LogOut size={16} className="me-2" />
            {t.logout}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 text-center">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center mx-auto mb-2">
            <span className="text-primary-foreground font-bold text-sm">N</span>
          </div>
          <h3 className="font-heading font-bold">NeighborMate</h3>
          <p className="text-xs text-muted-foreground mt-1">{t.appTagline}</p>
          <p className="text-xs text-muted-foreground mt-2">🇮🇱 Made with love for our community</p>
        </CardContent>
      </Card>
    </div>
  );
}