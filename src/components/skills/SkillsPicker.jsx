import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";

const PRESET_SKILLS = {
  he: [
    "ספורט", "מוזיקה", "אמנות", "שפות", "תנועה / יוגה",
    "משחק יצירתי", "עזרה בשיעורים", "ריקוד", "בישול", "צילום",
    "שחמט", "קריאה וסיפורים", "מדע", "משחקי לוח",
  ],
  en: [
    "Sports", "Music", "Art", "Languages", "Movement / Yoga",
    "Creative Play", "Homework Help", "Dance", "Cooking", "Photography",
    "Chess", "Reading / Stories", "Science", "Board Games", "Crafts",
  ],
};

export default function SkillsPicker({ skills = [], onChange }) {
  const { lang, t } = useLang();
  const [customInput, setCustomInput] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const presets = PRESET_SKILLS[lang] || PRESET_SKILLS.en;

  const togglePreset = (skill) => {
    if (skills.includes(skill)) {
      onChange(skills.filter((s) => s !== skill));
    } else {
      onChange([...skills, skill]);
    }
  };

  const addCustom = () => {
    const trimmed = customInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      onChange([...skills, trimmed]);
    }
    setCustomInput("");
    setShowCustom(false);
  };

  const removeSkill = (skill) => onChange(skills.filter((s) => s !== skill));

  // Custom skills = selected skills not in presets
  const customSkills = skills.filter((s) => !presets.includes(s));

  return (
    <div className="space-y-3">
      {/* Preset buttons */}
      <div className="flex flex-wrap gap-2">
        {presets.map((skill) => (
          <Badge
            key={skill}
            variant={skills.includes(skill) ? "default" : "outline"}
            className={`cursor-pointer text-sm py-1.5 px-3 transition-all select-none ${
              skills.includes(skill)
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
            onClick={() => togglePreset(skill)}
          >
            {skill}
          </Badge>
        ))}

        {/* Other / custom button */}
        <Badge
          variant={showCustom ? "default" : "outline"}
          className="cursor-pointer text-sm py-1.5 px-3 transition-all select-none border-dashed"
          onClick={() => setShowCustom((v) => !v)}
        >
          <Plus size={13} className="mr-1" />
          {t.otherSkill}
        </Badge>
      </div>

      {/* Custom skill input */}
      {showCustom && (
        <div className="flex gap-2">
          <Input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder={t.otherSkillPlaceholder}
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && addCustom()}
            autoFocus
          />
          <Button size="sm" onClick={addCustom} disabled={!customInput.trim()} className="shrink-0">
            {t.addCustomSkill}
          </Button>
        </div>
      )}

      {/* Show custom skills as removable chips */}
      {customSkills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {customSkills.map((skill) => (
            <Badge key={skill} className="bg-accent/20 text-accent-foreground border border-accent/30 gap-1 pr-1">
              {skill}
              <button onClick={() => removeSkill(skill)} className="hover:text-destructive transition-colors">
                <X size={11} />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}