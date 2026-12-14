import { getTranslations } from "next-intl/server";
import { getPartnerStores } from "@/lib/partners";
import PartnerStoreFinder from "./PartnerStoreFinder";

/** "Get measured" section listing partner stores with a map. Renders nothing when there are none. */
export default async function PartnerStoresSection({ locale, tone = "light" }: { locale: string; tone?: "light" | "white" }) {
  const stores = await getPartnerStores();
  if (stores.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "partners" });

  return (
    <section
      id="partners"
      className="section partner-section"
      style={{ background: tone === "light" ? "var(--color-off-white)" : "#fff" }}
      aria-labelledby="partners-title"
    >
      <div className="container">
        <p className="section-label">{t("label")}</p>
        <h2 id="partners-title" className="section-title" style={{ fontSize: "clamp(1.5rem, 3vw, 2.25rem)" }}>
          {t("title")}
        </h2>
        <div className="divider" />
        <p className="partner-section__intro">{t("text")}</p>
        <PartnerStoreFinder stores={stores} />
      </div>
    </section>
  );
}
