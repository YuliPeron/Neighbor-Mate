import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Sparkles, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useLang } from "@/lib/LanguageContext";
import SkillsPicker from "@/components/skills/SkillsPicker";

const ISRAELI_CITIES = [
  "תל אביב", "ירושלים", "חיפה", "ראשון לציון", "פתח תקווה", "אשדוד", "נתניה",
  "באר שבע", "בני ברק", "רמת גן", "אשקלון", "רחובות", "בת ים", "בית שמש",
  "הרצליה", "חולון", "כפר סבא", "מודיעין", "הוד השרון", "רעננה", "לוד",
  "רמלה", "עכו", "נהריה", "אילת", "צפת", "טבריה", "קריית גת", "דימונה",
  "אור יהודה", "עפולה", "נצרת", "קריית אתא", "קריית ביאליק", "קריית מוצקין",
  "קריית ים", "גבעתיים", "גבעת שמואל", "רמת השרון", "קריית אונו", "יהוד",
  "אלעד", "ביתר עילית", "מעלה אדומים", "אריאל",
];

function AutocompleteInput({ value, onChange, suggestions, placeholder, id }) {
  const [open, setOpen] = useState(false);
  const [filtered, setFiltered] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleChange = (e) => {
    const v = e.target.value;
    onChange(v);
    if (v.length >= 1) {
      setFiltered(suggestions.filter((s) => s.includes(v)).slice(0, 6));
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <Input
        id={id}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        onFocus={() => value && filtered.length > 0 && setOpen(true)}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-50 w-full bg-card border border-border rounded-lg shadow-lg mt-1 overflow-hidden">
          {filtered.map((item) => (
            <li
              key={item}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-muted transition-colors"
              onMouseDown={() => { onChange(item); setOpen(false); }}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ProfileSetup() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t, toggleLang } = useLang();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    display_name: "",
    role: "",
    street: "",
    city: "",
    bio: "",
    skills: [],
    phone: "",
    kids_count: "",
    kids_ages: "",
    age: "",
    gender: "",
    background: "",
  });

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  // No auto-fill — user enters their name manually

  const f = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const createProfile = useMutation({
    mutationFn: async (payload) => {
      const result = await base44.entities.UserProfile.create(payload);
      return result;
    },
    onSuccess: (createdProfile, payload) => {
      // Directly set the query data so Home.jsx sees the profile immediately
      // without needing a network round-trip
      queryClient.setQueryData(["myProfile", payload.user_email], [createdProfile]);
      navigate("/", { replace: true });
    },
    onError: (err) => {
      console.error("ProfileSetup: failed to create profile", err);
    },
  });

  const validateStep1 = () => {
    const e = {};
    if (!form.display_name?.trim()) e.display_name = "שם מלא הוא שדה חובה";
    if (!form.city?.trim()) e.city = "עיר היא שדה חובה";
    if (!form.street?.trim()) e.street = "רחוב הוא שדה חובה";
    if (!form.phone?.trim()) e.phone = "טלפון הוא שדה חובה";
    if (form.role === "parent") {
      if (!form.kids_count || parseInt(form.kids_count) < 1)
        e.kids_count = "מספר ילדים הוא שדה חובה";
      if (!form.kids_ages?.trim())
        e.kids_ages = "גילאי הילדים הם שדה חובה";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submitProfile = (currentForm) => {
    if (!user?.email) return;
    const payload = {
      display_name: currentForm.display_name,
      role: currentForm.role,
      city: currentForm.city,
      neighborhood: currentForm.street,
      bio: currentForm.bio || undefined,
      skills: currentForm.skills?.length ? currentForm.skills : undefined,
      phone: currentForm.phone,
      user_email: user.email,
    };
    if (currentForm.role === "parent") {
      const count = parseInt(currentForm.kids_count);
      if (!isNaN(count) && count > 0) payload.kids_count = count;
      if (currentForm.kids_ages?.trim()) payload.kids_ages = currentForm.kids_ages.trim();
    }
    if (currentForm.role === "volunteer") {
      if (currentForm.age) payload.age = parseInt(currentForm.age);
      if (currentForm.gender) payload.gender = currentForm.gender;
      if (currentForm.background?.trim()) payload.background = currentForm.background.trim();
    }
    createProfile.mutate(payload);
  };

  const handleStep1Next = () => {
    if (!validateStep1()) return;
    if (form.role === "volunteer") {
      setStep(2);
    } else {
      submitProfile(form);
    }
  };

  const handleStep2Next = () => {
    setStep(3);
  };

  const handleSubmitSkills = () => {
    submitProfile(form);
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const renderStep = () => {
    // Step 0: Role selection
    if (step === 0) {
      return (
        <motion.div
          key="role"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🏘️</span>
            </div>
            <h2 className="font-heading text-2xl font-bold">{t.welcomeTitle}</h2>
            <p className="text-muted-foreground mt-2">{t.welcomeSub}</p>
          </div>
          <div className="grid gap-4">
            <Card
              className={`cursor-pointer transition-all ${
                form.role === "parent" ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
              }`}
              onClick={() => f("role", "parent")}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                  <Heart className="text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading font-semibold text-lg">{t.imParent}</h3>
                  <p className="text-sm text-muted-foreground">{t.imParentSub}</p>
                </div>
                {form.role === "parent" && <Check className="text-primary shrink-0" />}
              </CardContent>
            </Card>
            <Card
              className={`cursor-pointer transition-all ${
                form.role === "volunteer" ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
              }`}
              onClick={() => f("role", "volunteer")}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                  <Sparkles className="text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading font-semibold text-lg">{t.imVolunteer}</h3>
                  <p className="text-sm text-muted-foreground">{t.imVolunteerSub}</p>
                </div>
                {form.role === "volunteer" && <Check className="text-primary shrink-0" />}
              </CardContent>
            </Card>
          </div>
          <Button
            className="w-full h-12 text-base font-semibold"
            disabled={!form.role}
            onClick={() => setStep(1)}
          >
            {t.continue}
          </Button>
        </motion.div>
      );
    }

    // Step 1: Personal info
    if (step === 1) {
      return (
        <motion.div
          key="info"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="text-center mb-6">
            <h2 className="font-heading text-2xl font-bold">{t.tellUsAboutYourself}</h2>
            <p className="text-muted-foreground mt-1">{t.soNeighborsKnow}</p>
          </div>
          <div className="space-y-4">
            <div>
              <Label htmlFor="display_name">
                שם מלא <span className="text-destructive">*</span>
              </Label>
              <Input
                id="display_name"
                value={form.display_name}
                onChange={(e) => f("display_name", e.target.value)}
                className={errors.display_name ? "border-destructive" : ""}
              />
              {errors.display_name && (
                <p className="text-xs text-destructive mt-1">{errors.display_name}</p>
              )}
            </div>

            <div>
              <Label htmlFor="city">
                עיר <span className="text-destructive">*</span>
              </Label>
              <AutocompleteInput
                id="city"
                value={form.city}
                onChange={(v) => f("city", v)}
                suggestions={ISRAELI_CITIES}
                placeholder="לדוגמה: תל אביב"
              />
              {errors.city && (
                <p className="text-xs text-destructive mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <Label htmlFor="street">
                רחוב <span className="text-destructive">*</span>
              </Label>
              <Input
                id="street"
                value={form.street}
                onChange={(e) => f("street", e.target.value)}
                placeholder="לדוגמה: רחוב הרצל 12"
                className={errors.street ? "border-destructive" : ""}
              />
              {errors.street && (
                <p className="text-xs text-destructive mt-1">{errors.street}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">
                טלפון <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => f("phone", e.target.value)}
                placeholder="050-123-4567"
                className={errors.phone ? "border-destructive" : ""}
              />
              {errors.phone && (
                <p className="text-xs text-destructive mt-1">{errors.phone}</p>
              )}
            </div>

            {form.role === "parent" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="kids_count">
                    מספר ילדים <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="kids_count"
                    type="number"
                    min={1}
                    value={form.kids_count}
                    onChange={(e) => f("kids_count", e.target.value)}
                    className={errors.kids_count ? "border-destructive" : ""}
                  />
                  {errors.kids_count && (
                    <p className="text-xs text-destructive mt-1">{errors.kids_count}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="kids_ages">
                    גילאי הילדים <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="kids_ages"
                    value={form.kids_ages}
                    onChange={(e) => f("kids_ages", e.target.value)}
                    placeholder="לדוג׳: 3, 6, 9"
                    className={errors.kids_ages ? "border-destructive" : ""}
                  />
                  {errors.kids_ages && (
                    <p className="text-xs text-destructive mt-1">{errors.kids_ages}</p>
                  )}
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="bio">
                {t.shortBio}{" "}
                <span className="text-xs text-muted-foreground">(אופציונלי)</span>
              </Label>
              <Textarea
                id="bio"
                value={form.bio}
                onChange={(e) => f("bio", e.target.value)}
                placeholder={
                  form.role === "parent"
                    ? t.bioParentPlaceholder
                    : t.bioVolunteerPlaceholder
                }
                className="h-20"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(0)}
              className="flex-1 h-12"
            >
              {t.back}
            </Button>
            <Button
              className="flex-1 h-12 font-semibold"
              onClick={handleStep1Next}
              disabled={createProfile.isPending}
            >
              {form.role === "volunteer"
                ? createProfile.isPending ? t.settingUp : t.next
                : createProfile.isPending ? t.settingUp : t.getStarted}
            </Button>
          </div>
        </motion.div>
      );
    }

    // Step 2: Additional volunteer details (age, gender, background)
    if (step === 2) {
      return (
        <motion.div
          key="volunteer-details"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="text-center mb-6">
            <h2 className="font-heading text-2xl font-bold">קצת עלייך</h2>
            <p className="text-muted-foreground mt-1">פרטים אלו יעזרו להורים להכיר אותך ולהחליט בביטחה</p>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">גיל</label>
                <input
                  type="number"
                  min={16}
                  max={99}
                  value={form.age}
                  onChange={(e) => f("age", e.target.value)}
                  placeholder="לדוגמה: 24"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">מגדר</label>
                <div className="flex gap-2 mt-0.5">
                  {["זכר", "נקבה", "אחר"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => f("gender", g)}
                      className={`flex-1 py-1.5 rounded-lg text-sm border transition-colors font-medium ${form.gender === g ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">עיסוק / רקע מקצועי</label>
              <textarea
                value={form.background}
                onChange={(e) => f("background", e.target.value)}
                placeholder="לדוגמה: סטודנטית להוראה, מורה בחופשה, מעצבת גרפית, אבא לשלושה..."
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <p className="text-xs text-muted-foreground mt-1">ספר/י בכמה מילים מה הרקע שלך — זה עוזר להורים להרגיש בנוח</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12">
              {t.back}
            </Button>
            <Button className="flex-1 h-12 font-semibold" onClick={handleStep2Next}>
              {t.next}
            </Button>
          </div>
        </motion.div>
      );
    }

    // Step 3: Skills (volunteer only)
    if (step === 3) {
      return (
        <motion.div
          key="skills"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="text-center mb-6">
            <h2 className="font-heading text-2xl font-bold">{t.whatCanYouOffer}</h2>
            <p className="text-muted-foreground mt-1">{t.selectSkills}</p>
          </div>
          <SkillsPicker
            skills={form.skills}
            onChange={(skills) => f("skills", skills)}
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(2)}
              className="flex-1 h-12"
              disabled={createProfile.isPending}
            >
              {t.back}
            </Button>
            <Button
              className="flex-1 h-12 font-semibold"
              onClick={handleSubmitSkills}
              disabled={createProfile.isPending}
            >
              {createProfile.isPending ? t.settingUp : t.getStarted}
            </Button>
          </div>
          {createProfile.isError && (
            <p className="text-xs text-destructive text-center">
              שגיאה בשמירת הפרופיל. אנא נסו שוב.
            </p>
          )}
        </motion.div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      <div className="flex justify-end p-4">
        <button
          onClick={toggleLang}
          className="text-xs font-semibold border border-border rounded-lg px-3 py-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          {t.langSwitch}
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Progress indicator — only shown after role selection */}
          {step > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                {(form.role === "volunteer" ? ["פרטים בסיסיים", "עוד עלייך", "כישורים"] : ["פרטים בסיסיים"]).map((label, i) => {
                  const stepNum = i + 1;
                  const isActive = step === stepNum;
                  const isDone = step > stepNum;
                  return (
                    <React.Fragment key={label}>
                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isDone ? "bg-primary text-primary-foreground" : isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                          {isDone ? "✓" : stepNum}
                        </div>
                        <span className={`text-xs ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`}>{label}</span>
                      </div>
                      {i < (form.role === "volunteer" ? 2 : 0) && (
                        <div className={`flex-1 h-0.5 mx-2 mb-4 rounded-full transition-colors ${step > stepNum ? "bg-primary" : "bg-muted"}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
          {renderStep()}
        </div>
      </div>
    </div>
  );
}