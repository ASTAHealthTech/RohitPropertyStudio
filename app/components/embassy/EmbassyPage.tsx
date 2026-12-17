/* eslint-disable @next/next/no-img-element */
import { ArrowDown, ArrowUpRight, Trees, Waves, Building2 } from "lucide-react";
import { LeadFormSlot } from "../leads/LeadFormSlot";
import { EmbassyBar, PlanButton } from "./EmbassyClient";
import { EMBASSY_NAME, EMBASSY_SLUG, embassyFacts, embassyUnits, unitOption } from "../../lib/embassy";

/**
 * Embassy Millennium mini site (embassy.100yards.in, also /enquire/embassy-millennium).
 * One job: the visitor sees the project, the prices and the EOI, then sends the form.
 * Motion uses the site's MotionLayer hooks (data-split, data-reveal, data-count, data-clip,
 * data-parallax) plus one CSS move of its own: the hero picture's slow push-in.
 */
const img = (name: string, w: number) => `/embassy/${name}-${w}.webp`;

function Pic({ name, sizes, wide, narrow, alt, className, eager }: {
  name: string; sizes: string; wide: number; narrow: number; alt: string; className?: string; eager?: boolean;
}) {
  return (
    <img
      className={className}
      src={img(name, wide)}
      srcSet={`${img(name, narrow)} ${narrow}w, ${img(name, wide)} ${wide}w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

const homeField = {
  name: "home",
  label: "Home you want",
  options: embassyUnits.map(unitOption),
  required: true,
  full: true,
};

export function EmbassyPage() {
  return (
    <main id="main-content" className="emb">
      <EmbassyBar>
        <a className="emb-bar__brand" href="#top" aria-label="100 Yards, Embassy Millennium">
          <img src="/brand/logo.png" alt="100 Yards" width={416} height={259} />
          <span>Channel partner for {EMBASSY_NAME}</span>
        </a>
        <a className="emb-btn emb-btn--gold emb-btn--sm" href="#enquire" data-track="emb_bar_cta">Get the price sheet</a>
      </EmbassyBar>

      {/* 1. Hero: full-bleed picture, name, price, form */}
      <section className="emb-hero" id="top">
        <div className="emb-hero__media" aria-hidden="true">
          <Pic name="hero" wide={2400} narrow={1280} sizes="100vw" alt="" className="emb-hero__img" eager />
        </div>
        <div className="emb-hero__scrim" aria-hidden="true" />
        <div className="emb-shell emb-hero__grid">
          <div className="emb-hero__copy">
            <p className="emb-pill" data-enter><span className="emb-pill__dot" aria-hidden="true" />Pre-launch, EOI open now</p>
            <h1 data-split><span className="emb-hero__name">{EMBASSY_NAME}</span> A forest at your door, a lake beside it.</h1>
            <p className="emb-hero__lead" data-enter>New 2 and 3 BHK homes by Embassy in Whitefield, set around a 4.65-acre Miyawaki forest. Register for the price sheet before the public launch.</p>
            <p className="emb-hero__price" data-enter>
              <span>Homes from</span> <strong>₹1.47 Cr</strong> <span>onwards</span>
            </p>
            <a className="emb-hero__more" href="#homes"><ArrowDown size={16} aria-hidden="true" /> See homes and prices</a>
          </div>
          <div className="emb-hero__form" id="enquire" data-enter>
            <LeadFormSlot kind="ad" id="emb-lead" projectSlug={EMBASSY_SLUG} projectName={EMBASSY_NAME} extraFields={[homeField]} />
          </div>
        </div>
        <p className="emb-credit">Artistic impression</p>
      </section>

      {/* 2. Facts that count up */}
      <section className="emb-facts" aria-label="Project at a glance">
        <div className="emb-shell emb-facts__row">
          {embassyFacts.map((fact) => (
            <div className="emb-fact" key={fact.label} data-reveal>
              <span className="emb-fact__num" {...(fact.count ? { "data-count": fact.count, "data-count-suffix": fact.suffix } : {})}>{fact.value}</span>
              <span className="emb-fact__label">{fact.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Story: forest, then lake */}
      <section className="emb-story">
        <div className="emb-shell emb-split">
          <figure className="emb-split__media" data-clip>
            <Pic name="forest" wide={1600} narrow={900} sizes="(min-width: 900px) 50vw, 100vw" alt="A stone path through a dense native forest, with a tower above the trees" className="emb-split__img" />
            <figcaption>Artistic impression</figcaption>
          </figure>
          <div className="emb-split__copy" data-reveal>
            <Trees size={30} aria-hidden="true" className="emb-icon" />
            <h2 data-split>Live inside a forest, not beside a lawn.</h2>
            <p>4.65 acres of the project are planted the Miyawaki way: native trees set close together so they grow into a dense, layered forest. It stays open green, inside the gate.</p>
          </div>
        </div>
        <div className="emb-shell emb-split emb-split--flip">
          <figure className="emb-split__media" data-clip>
            <Pic name="lake" wide={1600} narrow={900} sizes="(min-width: 900px) 50vw, 100vw" alt="A calm lake at sunset with towers reflected in the water" className="emb-split__img" />
            <figcaption>Artistic impression</figcaption>
          </figure>
          <div className="emb-split__copy" data-reveal>
            <Waves size={30} aria-hidden="true" className="emb-icon" />
            <h2 data-split>A 16-acre lake right next door.</h2>
            <p>The site sits beside a 16-acre lake in Bhodanahosahalli, Whitefield, so one side of the project looks out over open water.</p>
          </div>
        </div>
      </section>

      {/* 4. Homes and prices */}
      <section className="emb-homes" id="homes">
        <div className="emb-shell">
          <div className="emb-head" data-reveal>
            <h2 data-split>Homes and prices</h2>
            <p>Four home types across six towers. These are Embassy&apos;s pre-launch starting prices.</p>
          </div>
          <div className="emb-table" role="table" aria-label="Home types, sizes and starting prices">
            <div className="emb-table__row emb-table__row--head" role="row">
              <span role="columnheader">Type</span><span role="columnheader">What you get</span><span role="columnheader">Size</span><span role="columnheader">Starting price</span><span role="columnheader"><span className="sr-only">Floor plan</span></span>
            </div>
            {embassyUnits.map((unit) => (
              <div className="emb-table__row" role="row" key={unit.code} data-reveal>
                <span role="cell" className="emb-table__code">{unit.code}</span>
                <span role="cell" className="emb-table__what">{unit.what}</span>
                <span role="cell" className="emb-table__size">{unit.size} sq ft</span>
                <span role="cell" className="emb-table__price"><strong>₹{unit.price} Cr</strong> onwards</span>
                <span role="cell"><PlanButton className="emb-btn emb-btn--line emb-btn--sm" value={unitOption(unit)}>Get floor plan</PlanButton></span>
              </div>
            ))}
          </div>
          <p className="emb-note">Sizes and prices are as shared by Embassy and may change without notice. T&amp;C apply. GST, stamp duty and registration are usually extra; our advisor confirms the full cost.</p>
        </div>
      </section>

      {/* 5. Inside the homes */}
      <section className="emb-gallery" aria-label="Inside the homes and the club">
        <div className="emb-shell">
          <div className="emb-head" data-reveal>
            <h2 data-split>Light, green and quiet, from the inside.</h2>
          </div>
          <div className="emb-gallery__grid">
            <figure className="emb-tile emb-tile--wide" data-reveal>
              <div className="emb-tile__frame"><Pic name="living" wide={1600} narrow={900} sizes="(min-width: 900px) 66vw, 100vw" alt="A bright living and dining room with glass doors to a balcony over the trees" className="emb-tile__img" /></div>
              <figcaption><strong>Living room</strong> Artistic impression</figcaption>
            </figure>
            <figure className="emb-tile emb-tile--tall" data-reveal>
              <div className="emb-tile__frame"><Pic name="balcony" wide={1100} narrow={700} sizes="(min-width: 900px) 33vw, 100vw" alt="A balcony looking over a forest canopy and a lake at sunrise" className="emb-tile__img" /></div>
              <figcaption><strong>Balcony view</strong> Artistic impression</figcaption>
            </figure>
            <figure className="emb-tile emb-tile--full" data-reveal>
              <div className="emb-tile__frame"><Pic name="clubhouse" wide={1600} narrow={900} sizes="100vw" alt="A two-storey clubhouse beside a lit pool at dusk" className="emb-tile__img" /></div>
              <figcaption><strong>Clubhouse and pool</strong> A 45,000+ sq ft clubhouse. Artistic impression</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 6. EOI */}
      <section className="emb-eoi">
        <div className="emb-shell emb-eoi__grid">
          <div data-reveal>
            <h2 data-split>Be early with an EOI</h2>
            <p>An expression of interest (EOI) puts your name in line for unit choice at launch. Embassy sets the EOI terms. Our advisor walks you through them before you pay anything.</p>
            <a className="emb-btn emb-btn--gold" href="#enquire" data-track="emb_eoi_cta">Ask how EOI works <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <div className="emb-eoi__cards">
            <div className="emb-eoi__card" data-reveal>
              <span className="emb-eoi__for">2B + 2T and 3B + 2T</span>
              <strong>₹2 lakh</strong>
              <span className="emb-eoi__what">EOI amount</span>
            </div>
            <div className="emb-eoi__card" data-reveal>
              <span className="emb-eoi__for">3B + 3T and 3B + 3T + SR</span>
              <strong>₹3 lakh</strong>
              <span className="emb-eoi__what">EOI amount</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Towers and club */}
      <section className="emb-why">
        <div className="emb-shell emb-why__row">
          <div className="emb-why__item" data-reveal>
            <Building2 size={30} aria-hidden="true" className="emb-icon" />
            <h3>Six towers, 36 floors up</h3>
            <p>Six towers of ground + 36 floors, with 2 and 3 BHK homes from 1,250 to 2,140 sq ft.</p>
          </div>
          <div className="emb-why__item" data-reveal>
            <Trees size={30} aria-hidden="true" className="emb-icon" />
            <h3>A big club, 30+ amenities</h3>
            <p>A 45,000+ sq ft clubhouse on ground + 1 floor, and more than 30 amenities across the project.</p>
          </div>
          <div className="emb-why__item" data-reveal>
            <Waves size={30} aria-hidden="true" className="emb-icon" />
            <h3>Whitefield, East Bengaluru</h3>
            <p>Bhodanahosahalli, Whitefield. Ask our advisor for the exact site location and a visit.</p>
          </div>
        </div>
      </section>

      {/* 8. Visit */}
      <section className="emb-visit">
        <div className="emb-shell emb-visit__row" data-reveal>
          <h2>See the site with our advisor before you decide.</h2>
          <a className="emb-btn emb-btn--navy" href="#enquire" data-track="emb_visit_cta">Book a site visit</a>
        </div>
      </section>

      <footer className="emb-foot">
        <div className="emb-shell">
          <img src="/brand/logo.png" alt="100 Yards" width={416} height={259} loading="lazy" />
          <p>RERA registration is awaited. This page is by 100 Yards (Hundred Yards Realtor Pvt Ltd), a channel partner of Embassy, not the builder. Details, sizes and prices are from Embassy&apos;s pre-launch material and may change. All pictures on this page are artistic impressions made for illustration, not photos or renders of the actual project. <a href="https://100yards.in/privacy">Privacy notice</a>.</p>
        </div>
      </footer>

      <div className="emb-dock"><a className="emb-btn emb-btn--gold" href="#enquire" data-track="emb_dock_cta">Get price sheet and floor plans</a></div>
    </main>
  );
}
