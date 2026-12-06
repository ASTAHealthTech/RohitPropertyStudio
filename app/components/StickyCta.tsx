"use client";

import { usePathname } from "next/navigation";
import { FileText, Phone } from "lucide-react";
import { company } from "../lib/company";

/**
 * The contact dock. The enquiry form and Call are always one tap away: a
 * floating stack at the bottom right on desktop, a full-width bar on phones.
 * On a project page the form button jumps to that project's enquiry form;
 * elsewhere it opens the call-back form. There is no WhatsApp button: the
 * owner removed it in December 2026 because it drew spam.
 */
export function StickyCta() {
  const pathname = usePathname();
  const onProject = /^\/projects\/[^/]+/.test(pathname);
  const hidden = pathname === "/desk" || pathname === "/brandkit" || pathname.startsWith("/enquire");

  if (hidden) return null;
  return (
    <>
      <div className="dock-space" aria-hidden="true" />
      <nav className="dock" aria-label="Contact 100 Yards">
        <a
          className="dock__btn dock__btn--form"
          href={onProject ? "#enquire" : "/contact#callback"}
          data-track={onProject ? "project_enquire_cta" : "callback_cta"}
        >
          <FileText size={22} aria-hidden="true" /> <span>{onProject ? "Get price & plans" : "Request a call back"}</span>
        </a>
        <a className="dock__btn dock__btn--call" href={company.phoneHref} data-track="call_clicked">
          <Phone size={22} aria-hidden="true" /> <span>Call<em> {company.phoneDisplay}</em></span>
        </a>
      </nav>
    </>
  );
}
