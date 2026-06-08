import React, { useState, useMemo, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, X, Navigation } from "lucide-react";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { useLang } from "@/lib/LanguageContext";
import { isSkillMatch, sortRequestsBySkillMatch } from "@/lib/skillMatch";

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom colored pin SVG icons by urgency
function createPinIcon(urgency) {
  const colors = {
    high: { fill: "#ef4444", stroke: "#b91c1c", glow: "rgba(239,68,68,0.3)" },
    medium: { fill: "#f97316", stroke: "#c2410c", glow: "rgba(249,115,22,0.3)" },
    low: { fill: "#3b82f6", stroke: "#1d4ed8", glow: "rgba(59,130,246,0.3)" },
  };
  const c = colors[urgency] || colors.medium;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
      <defs>
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="${c.glow}" flood-opacity="0.8"/>
        </filter>
      </defs>
      <path d="M16 2C9.37 2 4 7.37 4 14c0 9.5 12 26 12 26S28 23.5 28 14C28 7.37 22.63 2 16 2z"
        fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.5" filter="url(#shadow)"/>
      <circle cx="16" cy="14" r="5.5" fill="white" opacity="0.95"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -44],
  });
}

// Geocode helper using Nominatim
async function geocodeAddress(query) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + ", Israel")}&format=json&limit=1`;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  const data = await res.json();
  if (data.length > 0) return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  return null;
}

// Haversine distance in meters
function getDistanceMeters([lat1, lon1], [lat2, lon2]) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

// Component to fly map to new center
function FlyTo({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom || map.getZoom(), { duration: 1.2 });
  }, [center, zoom]);
  return null;
}

// Assign fake but realistic coords within ~2km of a base point for demo requests
const BASE_COORDS = [32.065, 34.775]; // Tel Aviv area default
function seedCoords(id, base) {
  // deterministic spread from id hash
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) & 0xffffff;
  const lat = base[0] + ((hash % 300) - 150) / 30000;
  const lng = base[1] + (((hash >> 8) % 300) - 150) / 25000;
  return [lat, lng];
}

export default function MapView({ requests = [], profile, volunteerSkills = [] }) {
  const navigate = useNavigate();
  const { t } = useLang();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCenter, setSearchCenter] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [distanceFilter, setDistanceFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [flyTarget, setFlyTarget] = useState(null);
  const [profileCoords, setProfileCoords] = useState(null);

  // Geocode the user's neighborhood on mount
  useEffect(() => {
    const addr = [profile?.neighborhood, profile?.city].filter(Boolean).join(", ");
    if (addr) {
      geocodeAddress(addr).then((coords) => {
        if (coords) {
          setProfileCoords(coords);
          setFlyTarget({ center: coords, zoom: 15 });
        }
      });
    }
  }, [profile?.neighborhood, profile?.city]);

  const centerCoords = profileCoords || BASE_COORDS;

  // Attach fake coords to each request (in real app these would be stored)
  const requestsWithCoords = useMemo(
    () =>
      requests.map((r) => ({
        ...r,
        _coords: seedCoords(r.id, centerCoords),
      })),
    [requests, centerCoords]
  );

  // Apply filters then sort by skill match
  const filtered = useMemo(() => {
    const base = requestsWithCoords.filter((r) => {
      if (typeFilter !== "all" && r.activity_type !== typeFilter) return false;
      if (urgencyFilter !== "all" && r.urgency !== urgencyFilter) return false;
      if (distanceFilter !== "all") {
        const maxM = { "500m": 500, "1km": 1000, "2km": 2000 }[distanceFilter];
        const dist = getDistanceMeters(centerCoords, r._coords);
        if (dist > maxM) return false;
      }
      return true;
    });
    return sortRequestsBySkillMatch(base, volunteerSkills);
  }, [requestsWithCoords, typeFilter, urgencyFilter, distanceFilter, centerCoords, volunteerSkills]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const coords = await geocodeAddress(searchQuery);
    setIsSearching(false);
    if (coords) {
      setSearchCenter(coords);
      setFlyTarget({ center: coords, zoom: 15 });
    }
  };

  const activeCenter = searchCenter || centerCoords;

  const distanceOptions = ["all", "500m", "1km", "2km"];
  const urgencyOptions = ["all", "high", "medium", "low"];

  return (
    <div className="flex flex-col gap-3">
      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={16}
          />
          <Input
            placeholder={t.searchByAddress}
            className="ps-9 pe-3 h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0"
          onClick={handleSearch}
          disabled={isSearching}
        >
          {isSearching ? (
            <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          ) : (
            <Navigation size={16} />
          )}
        </Button>
        <Button
          variant={showFilters ? "default" : "outline"}
          size="icon"
          className="h-10 w-10 shrink-0"
          onClick={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal size={16} />
        </Button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-3 space-y-3 shadow-sm">
          {/* Distance */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">{t.distance}</p>
            <div className="flex flex-wrap gap-1.5">
              {distanceOptions.map((opt) => (
                <Badge key={opt} variant={distanceFilter === opt ? "default" : "outline"} className="cursor-pointer" onClick={() => setDistanceFilter(opt)}>
                  {opt === "all" ? t.anyDistance : opt}
                </Badge>
              ))}
            </div>
          </div>

          {/* Activity type */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">{t.activityType}</p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant={typeFilter === "all" ? "default" : "outline"} className="cursor-pointer" onClick={() => setTypeFilter("all")}>{t.filterAll}</Badge>
              {Object.entries(ACTIVITY_TYPES).map(([key, { emoji }]) => (
                <Badge key={key} variant={typeFilter === key ? "default" : "outline"} className="cursor-pointer" onClick={() => setTypeFilter(key)}>
                  {emoji} {t[key] || key}
                </Badge>
              ))}
            </div>
          </div>

          {/* Urgency */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">{t.urgency}</p>
            <div className="flex flex-wrap gap-1.5">
              {urgencyOptions.map((opt) => (
                <Badge key={opt} variant={urgencyFilter === opt ? "default" : "outline"} className="cursor-pointer" onClick={() => setUrgencyFilter(opt)}>
                  {opt === "all" ? t.anyDistance : opt === "high" ? `🔴 ${t.urgent}` : opt === "medium" ? `🟠 ${t.medium}` : `🔵 ${t.low}`}
                </Badge>
              ))}
            </div>
          </div>

          {(distanceFilter !== "all" || typeFilter !== "all" || urgencyFilter !== "all") && (
            <Button variant="ghost" size="sm" className="text-muted-foreground h-7 text-xs" onClick={() => { setDistanceFilter("all"); setTypeFilter("all"); setUrgencyFilter("all"); }}>
              <X size={12} className="me-1" /> {t.clearFilters}
            </Button>
          )}
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-muted-foreground">{t.resultsOnMap(filtered.length)}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> {t.urgent}</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> {t.medium}</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> {t.low}</span>
        </div>
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden border border-border shadow-md" style={{ height: 440 }}>
        <MapContainer
          center={centerCoords}
          zoom={15}
          style={{ height: "100%", width: "100%" }}
          zoomControl={true}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          {flyTarget && <FlyTo center={flyTarget.center} zoom={flyTarget.zoom} />}

          {filtered.map((req) => {
            const dist = getDistanceMeters(activeCenter, req._coords);
            const actType = ACTIVITY_TYPES[req.activity_type] || ACTIVITY_TYPES.other;
            return (
              <Marker
                key={req.id}
                position={req._coords}
                icon={createPinIcon(req.urgency)}
              >
                <Popup maxWidth={220} className="neighbormate-popup">
                  <div className="p-1 space-y-2 min-w-[180px]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-base">{actType.emoji}</span>
                      <span className="font-semibold text-sm">{actType.label}</span>
                      {req.urgency === "high" && (
                        <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-medium">
                          Urgent
                        </span>
                      )}
                      {isSkillMatch(volunteerSkills, req.activity_type) && (
                        <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">
                          מתאים לך ✨
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p>👧 {req.kids_count} kid{req.kids_count !== 1 ? "s" : ""}
                        {req.age_range_min ? ` · Ages ${req.age_range_min}–${req.age_range_max}` : ""}
                      </p>
                      <p>📍 {formatDistance(dist)} away</p>
                      {req.neighborhood && <p>🏘️ {req.neighborhood}</p>}
                    </div>
                    <button
                      onClick={() => navigate(`/request/${req.id}`)}
                      className="mt-1 w-full text-xs font-semibold bg-primary text-white rounded-lg py-1.5 px-3 hover:bg-primary/90 transition-colors"
                    >
                      {t.viewDetails}
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}