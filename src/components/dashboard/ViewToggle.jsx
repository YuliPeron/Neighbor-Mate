import { List, Map } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";

export default function ViewToggle({ view, onChange }) {
  const { t } = useLang();
  return (
    <div className="flex items-center bg-muted rounded-xl p-1 gap-1">
      <button
        onClick={() => onChange("feed")}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
          view === "feed"
            ? "bg-card text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <List size={15} />
        {t.feedView}
      </button>
      <button
        onClick={() => onChange("map")}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
          view === "map"
            ? "bg-card text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <Map size={15} />
        {t.mapView}
      </button>
    </div>
  );
}