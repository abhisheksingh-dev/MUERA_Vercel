"use client";

import { useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { PartnerStore } from "@/lib/partners";

type Status = "idle" | "locating" | "denied" | "unsupported";

/** Great-circle distance in km. */
function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

const mapEmbed = (s: PartnerStore, locale: string) =>
  `https://maps.google.com/maps?q=${s.latitude},${s.longitude}&z=15&hl=${locale}&output=embed`;
const directions = (s: PartnerStore) =>
  `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`;

export default function PartnerStoreFinder({ stores }: { stores: PartnerStore[] }) {
  const t = useTranslations("partners");
  const locale = useLocale();
  const [selectedId, setSelectedId] = useState(stores[0]?.id);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const mapRef = useRef<HTMLDivElement>(null);

  // On phones the map sits above the list, so bring it into view when a store is picked.
  const choose = (id: string) => {
    setSelectedId(id);
    if (window.matchMedia("(max-width: 768px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      mapRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  };

  const sorted = useMemo(() => {
    const list = stores.map((s) => ({
      store: s,
      km: origin ? distanceKm(origin.lat, origin.lng, s.latitude, s.longitude) : null,
    }));
    if (origin) list.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
    return list;
  }, [stores, origin]);

  const selected = stores.find((s) => s.id === selectedId) ?? stores[0];

  const findNearest = () => {
    if (!("geolocation" in navigator)) return setStatus("unsupported");
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude };
        setOrigin(here);
        setStatus("idle");
        const nearest = [...stores].sort(
          (a, b) => distanceKm(here.lat, here.lng, a.latitude, a.longitude) - distanceKm(here.lat, here.lng, b.latitude, b.longitude)
        )[0];
        if (nearest) setSelectedId(nearest.id);
      },
      () => setStatus("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  if (!selected) return null;

  return (
    <div className="partner-finder">
      <div className="partner-finder__locate-row">
        <button
          type="button"
          className="btn btn--outline-dark partner-finder__locate"
          onClick={findNearest}
          disabled={status === "locating"}
        >
          {status === "locating" ? t("locating") : t("findNearest")}
        </button>
        <p className="partner-finder__status" role="status" aria-live="polite">
          {status === "denied" && t("locationDenied")}
          {status === "unsupported" && t("locationUnsupported")}
        </p>
      </div>

      <div className="partner-finder__list">
        <ul className="partner-finder__stores">
          {sorted.map(({ store: s, km }) => {
            const active = s.id === selected.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={`partner-card${active ? " partner-card--active" : ""}`}
                  aria-pressed={active}
                  onClick={() => choose(s.id)}
                >
                  <span className="partner-card__name">{s.name}</span>
                  <span className="partner-card__address">
                    {s.street}
                    <br />
                    {s.postalCode} {s.city}
                  </span>
                  {km != null && (
                    <span className="partner-card__distance">
                      {t("distance", { km: km < 10 ? km.toFixed(1) : Math.round(km).toString() })}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="partner-finder__more">{t("moreSoon")}</p>
      </div>

      <div className="partner-finder__map" ref={mapRef}>
        <iframe
          key={selected.id}
          title={t("mapTitle", { name: selected.name })}
          src={mapEmbed(selected, locale)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="partner-finder__details">
          <div>
            <p className="partner-card__name">{selected.name}</p>
            <p className="partner-card__address">
              {selected.street}, {selected.postalCode} {selected.city}
            </p>
            {selected.notes && <p className="partner-finder__note">{selected.notes}</p>}
          </div>
          <div className="partner-finder__actions">
            <a href={directions(selected)} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
              {t("directions")}
              <span className="sr-only"> ({t("newTab")})</span>
            </a>
            {selected.phone && (
              <a href={`tel:${selected.phone.replace(/\s+/g, "")}`} className="partner-finder__link">
                {selected.phone}
              </a>
            )}
            {selected.website && (
              <a href={selected.website} target="_blank" rel="noopener noreferrer" className="partner-finder__link">
                {t("website")}
                <span className="sr-only"> ({t("newTab")})</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
