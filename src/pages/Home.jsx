import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import ParentDashboard from "@/components/dashboard/ParentDashboard";
import VolunteerDashboard from "@/components/dashboard/VolunteerDashboard";
import WelcomeScreen from "@/components/onboarding/WelcomeScreen";

export default function Home() {
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const {
    data: profiles = [],
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
    // staleTime: 0 so that setQueryData from ProfileSetup is always used immediately
    staleTime: 0,
  });

  const profile = profiles[0];

  // Show welcome screen first time we see a new profile
  useEffect(() => {
    if (!profile || !user) return;
    const key = `nm_welcomed_${user.email}`;
    if (!localStorage.getItem(key)) {
      setShowWelcome(true);
    }
  }, [profile?.id, user?.email]); // use .id / .email to avoid re-firing on object re-creation

  // Redirect to setup only when we've confirmed there is no profile
  useEffect(() => {
    if (!user) return;
    if (profileFetched && !profileLoading && profiles.length === 0) {
      navigate("/setup", { replace: true });
    }
  }, [profileFetched, profileLoading, profiles.length, user, navigate]);

  const handleWelcomeContinue = () => {
    localStorage.setItem(`nm_welcomed_${user.email}`, "1");
    setShowWelcome(false);
    if (profile?.role === "volunteer") {
      navigate("/browse");
    } else {
      navigate("/new-request");
    }
  };

  // Loading state — wait for both user and profile query
  if (!user || profileLoading || !profileFetched) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // No profile → useEffect above will redirect; render nothing meanwhile
  if (!profile) {
    return null;
  }

  // First visit → welcome screen
  if (showWelcome) {
    return <WelcomeScreen profile={profile} onContinue={handleWelcomeContinue} />;
  }

  // Role-based dashboard
  return profile.role === "volunteer" ? (
    <VolunteerDashboard profile={profile} />
  ) : (
    <ParentDashboard profile={profile} />
  );
}