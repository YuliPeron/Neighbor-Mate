export const ACTIVITY_TYPES = {
  sports:        { label: "ספורט",          emoji: "⚽", color: "bg-green-100 text-green-700" },
  music:         { label: "מוזיקה",          emoji: "🎵", color: "bg-purple-100 text-purple-700" },
  art:           { label: "אמנות",           emoji: "🎨", color: "bg-pink-100 text-pink-700" },
  languages:     { label: "שפות",            emoji: "🗣️", color: "bg-blue-100 text-blue-700" },
  movement:      { label: "תנועה / יוגה",    emoji: "🧘", color: "bg-teal-100 text-teal-700" },
  creative_play: { label: "משחק יצירתי",     emoji: "✨", color: "bg-amber-100 text-amber-700" },
  other:         { label: "אחר",             emoji: "💡", color: "bg-gray-100 text-gray-700" },
};

export const LOCATION_TYPES = {
  my_house:     { label: "בבית שלי",       emoji: "🏠" },
  backyard:     { label: "חצר",            emoji: "🌿" },
  near_shelter: { label: "ליד מקלט",       emoji: "🏛️" },
  public_space: { label: "מרחב ציבורי",    emoji: "🏞️" },
};

export const URGENCY_LEVELS = {
  low:    { label: "נמוכה", color: "bg-green-100 text-green-700 border-green-200" },
  medium: { label: "בינוני", color: "bg-amber-100 text-amber-700 border-amber-200" },
  high:   { label: "דחוף",  color: "bg-red-100 text-red-700 border-red-200" },
};

export const STATUS_CONFIG = {
  pending:   { label: "פעיל",   color: "bg-amber-100 text-amber-700 border-amber-200" },
  applied:   { label: "פעיל – יש מועמדים", color: "bg-blue-100 text-blue-700 border-blue-200" },
  confirmed: { label: "תואם",   color: "bg-green-100 text-green-700 border-green-200" },
  done:      { label: "הושלם",  color: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "בוטל",   color: "bg-red-100 text-red-700 border-red-200" },
};

export const SKILL_OPTIONS = [
  "ספורט", "מוזיקה", "אמנות", "שפות", "תנועה / יוגה",
  "משחק יצירתי", "מדע", "בישול", "משחקי לוח",
  "קריאה וסיפורים", "ריקוד", "אומנות יד", "צילום",
];