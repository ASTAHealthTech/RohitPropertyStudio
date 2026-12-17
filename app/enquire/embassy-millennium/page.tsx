import type { Metadata } from "next";
import { EmbassyPage } from "../../components/embassy/EmbassyPage";

/** Embassy Millennium mini site. Also served at embassy.100yards.in (see proxy.ts). */
export const metadata: Metadata = {
  title: "Embassy Millennium, Whitefield: price sheet and floor plans",
  description: "New 2 and 3 BHK homes by Embassy in Whitefield, around a 4.65-acre Miyawaki forest beside a 16-acre lake. Homes from ₹1.47 Cr onwards. Pre-launch EOI open; RERA registration awaited.",
  robots: { index: false, follow: true },
  openGraph: { title: "Embassy Millennium, Whitefield", description: "Homes from ₹1.47 Cr onwards. Pre-launch EOI open.", images: [{ url: "/embassy/hero-1280.webp", width: 1280, height: 723, alt: "Artistic impression of six towers in a forest beside a lake" }] },
};

export default function Page() {
  return <EmbassyPage />;
}
