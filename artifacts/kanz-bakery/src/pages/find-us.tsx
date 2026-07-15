import { useState, useRef, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslation } from "react-i18next";
import { Phone, Clock, MapPin, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Fix Leaflet default icon paths broken by Vite bundling
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIconPng,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom amber pin SVG matching the bakery palette
function makeBranchIcon(active: boolean) {
  const fill = active ? "#92400e" : "#d97706";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 48" width="36" height="48">
      <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.3"/>
      </filter>
      <path filter="url(#s)"
        d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 30 18 30S36 31.5 36 18C36 8.06 27.94 0 18 0z"
        fill="${fill}"/>
      <circle cx="18" cy="18" r="8" fill="white" opacity="0.9"/>
      <text x="18" y="23" text-anchor="middle" font-size="13" font-family="serif" fill="${fill}" font-weight="bold">K</text>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [36, 48],
    iconAnchor: [18, 48],
    popupAnchor: [0, -50],
  });
}

// Smoothly pan/zoom the map when active branch changes
function MapFly({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

interface Branch {
  id: number;
  coords: [number, number];
  nameKey: string;
  addressKey: string;
  phoneKey: string;
  hoursKey: string;
  hoursSunKey: string;
  mapsUrl: string;
}

const BRANCHES: Branch[] = [
  {
    id: 1,
    coords: [24.6910, 46.6826],
    nameKey: "findUs.branch1Name",
    addressKey: "findUs.branch1Address",
    phoneKey: "findUs.branch1Phone",
    hoursKey: "findUs.branch1Hours",
    hoursSunKey: "findUs.branch1HoursSun",
    mapsUrl: "https://maps.google.com/?q=24.6910,46.6826",
  },
  {
    id: 2,
    coords: [24.7760, 46.6370],
    nameKey: "findUs.branch2Name",
    addressKey: "findUs.branch2Address",
    phoneKey: "findUs.branch2Phone",
    hoursKey: "findUs.branch2Hours",
    hoursSunKey: "findUs.branch2HoursSun",
    mapsUrl: "https://maps.google.com/?q=24.7760,46.6370",
  },
  {
    id: 3,
    coords: [24.7271, 46.6033],
    nameKey: "findUs.branch3Name",
    addressKey: "findUs.branch3Address",
    phoneKey: "findUs.branch3Phone",
    hoursKey: "findUs.branch3Hours",
    hoursSunKey: "findUs.branch3HoursSun",
    mapsUrl: "https://maps.google.com/?q=24.7271,46.6033",
  },
];

const MAP_CENTER: [number, number] = [24.7314, 46.6410];
const MAP_ZOOM = 11;
const BRANCH_ZOOM = 14;

function isOpenNow(): boolean {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay(); // 0 = Sunday
  if (day === 0) return hour >= 7 && hour < 21;
  return hour >= 6 && hour < 22;
}

export default function FindUs() {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<number | null>(null);
  const markerRefs = useRef<Record<number, L.Marker>>({});

  const activeBranch = BRANCHES.find((b) => b.id === activeId);
  const mapCenter = activeBranch ? activeBranch.coords : MAP_CENTER;
  const mapZoom = activeBranch ? BRANCH_ZOOM : MAP_ZOOM;
  const open = isOpenNow();

  function selectBranch(id: number) {
    setActiveId((prev) => (prev === id ? null : id));
    // open the popup on the marker
    setTimeout(() => {
      const m = markerRefs.current[id];
      if (m) m.openPopup();
    }, 900); // after flyTo completes
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <section className="bg-card py-16 md:py-20 border-b border-border">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <MapPin className="h-4 w-4" />
            Riyadh, Saudi Arabia
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4 text-foreground">
            {t("findUs.title")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            {t("findUs.subtitle")}
          </p>
        </div>
      </section>

      {/* Main content: map + branch cards */}
      <section className="flex-1 flex flex-col lg:flex-row">
        {/* Branch cards sidebar */}
        <div className="lg:w-96 xl:w-[420px] flex flex-col divide-y divide-border border-e border-border bg-card order-2 lg:order-1">
          {BRANCHES.map((branch) => {
            const isActive = activeId === branch.id;
            return (
              <button
                key={branch.id}
                onClick={() => selectBranch(branch.id)}
                className={cn(
                  "w-full text-start p-6 transition-all duration-200 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isActive && "bg-primary/5 border-s-4 border-s-primary"
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-foreground mb-0.5">
                      {t(branch.nameKey)}
                    </h2>
                    <Badge
                      variant={open ? "default" : "secondary"}
                      className={cn(
                        "text-xs font-medium rounded-full",
                        open ? "bg-green-600 text-white hover:bg-green-600" : ""
                      )}
                    >
                      {open ? t("findUs.openNow") : t("findUs.closedNow")}
                    </Badge>
                  </div>
                  <span
                    className={cn(
                      "mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-serif border-2 transition-colors",
                      isActive
                        ? "bg-primary text-white border-primary"
                        : "bg-background text-primary border-primary/30"
                    )}
                  >
                    {branch.id}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary/60" />
                    <span>{t(branch.addressKey)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-primary/60" />
                    <span dir="ltr">{t(branch.phoneKey)}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 mt-0.5 text-primary/60" />
                    <div>
                      <div>
                        <span className="text-foreground/70">{t("findUs.monSat")}:</span>{" "}
                        {t(branch.hoursKey)}
                      </div>
                      <div>
                        <span className="text-foreground/70">{t("findUs.sunday")}:</span>{" "}
                        {t(branch.hoursSunKey)}
                      </div>
                    </div>
                  </div>
                </div>

                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  {t("findUs.getDirections")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </button>
            );
          })}
        </div>

        {/* Map */}
        <div className="flex-1 h-[420px] lg:h-auto min-h-[420px] order-1 lg:order-2 relative">
          <MapContainer
            center={MAP_CENTER}
            zoom={MAP_ZOOM}
            className="w-full h-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapFly center={mapCenter} zoom={mapZoom} />
            {BRANCHES.map((branch) => (
              <Marker
                key={branch.id}
                position={branch.coords}
                icon={makeBranchIcon(activeId === branch.id)}
                ref={(ref) => {
                  if (ref) markerRefs.current[branch.id] = ref;
                }}
                eventHandlers={{
                  click: () => setActiveId(branch.id),
                }}
              >
                <Popup>
                  <div className="text-sm min-w-[160px]">
                    <p className="font-bold text-base mb-1">{t(branch.nameKey)}</p>
                    <p className="text-muted-foreground">{t(branch.addressKey)}</p>
                    <p className="mt-1" dir="ltr">{t(branch.phoneKey)}</p>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-amber-700 font-semibold hover:underline text-xs"
                    >
                      {t("findUs.getDirections")} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Zoom controls — custom, top-right */}
          <div className="absolute top-4 end-4 z-[1000] flex flex-col gap-1">
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-lg shadow-md"
              onClick={() => {
                const map = document.querySelector(".leaflet-container") as any;
                if (map?._leaflet_id) {
                  const lmap = (window as any).__leaflet_maps?.[map._leaflet_id];
                  lmap?.zoomIn();
                }
              }}
            >
              +
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-lg shadow-md"
              onClick={() => {
                const map = document.querySelector(".leaflet-container") as any;
                if (map?._leaflet_id) {
                  const lmap = (window as any).__leaflet_maps?.[map._leaflet_id];
                  lmap?.zoomOut();
                }
              }}
            >
              −
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
