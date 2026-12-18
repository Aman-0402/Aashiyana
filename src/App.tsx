import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
import { BedDouble, Building2, House, LandPlot, MapPin, MessageCircle, Phone, Ruler, X } from "lucide-react";
import { money, search, visitMessage, whatsappUrl } from "./logic.js";
import { DEVELOPER, PLACE } from "./site";
import { photo, Pic, PhotoStrip, useFx, Words } from "./fx";
import { Band, Faq, Gallery, Steps } from "./sections";
import { href, page } from "./nav";
import { Marquee, Stats, useFlair } from "./flair";
import { EmiCalculator, STATS, WORDS } from "./extras";
import { wants3D } from "./wants3d";

// Three.js is a separate file that only the visitors who get the 3D hero download.
const Hero3D = lazy(() => import("./Hero3D"));

type Listing = (typeof PLACE.listings)[number];

const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question.`);
const NAV = [["Home", ""], ["Properties", "properties/"], ["About", "about/"], ["Gallery", "gallery/"], ["Contact", "contact/"]] as const;
const current = { home: "", main: "properties/", about: "about/", gallery: "gallery/", contact: "contact/" }[page];
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE.mapQuery)}`;
const query = new URLSearchParams(location.search);
const budgets = { buy: [2500000, 5000000, 10000000], rent: [8000, 12000, 20000] };

export default function App() {
  useFx();
  useFlair();
  const [show3D] = useState(wants3D);
  const [deal, setDeal] = useState<"buy" | "rent">(query.get("deal") === "rent" ? "rent" : "buy");
  const [beds, setBeds] = useState(Number(query.get("beds")) || 0);
  const [max, setMax] = useState(Number(query.get("max")) || 0);
  const [picked, setPicked] = useState<Listing | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const found = search(PLACE.listings, { deal, beds, max }) as Listing[];
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  const open = (l: Listing) => {
    setPicked(l);
    dialog.current?.showModal();
  };

  const visit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!picked) return;
    const v = Object.fromEntries(new FormData(e.currentTarget)) as { name: string; date: string };
    window.open(whatsappUrl(PLACE.phone, visitMessage(PLACE.name, picked, v)), "_blank", "noopener");
    dialog.current?.close();
  };


  const Head = ({ title, text, image }: { title: string; text: string; image: string }) => (
    <section className="hero-photo flex min-h-[34svh] items-center py-12 [--shade:linear-gradient(90deg,var(--color-page)_25%,color-mix(in_oklab,var(--color-page)_72%,transparent)_65%,transparent)]">
      <img src={photo(image)} alt="" fetchPriority="high" />
      <div className="wrap relative">
        <h1 className="font-display text-5xl font-semibold leading-tight text-balance md:text-7xl"><Words text={title} /></h1>
        <p className="mt-3 max-w-xl text-lg text-ink">{text}</p>
      </div>
    </section>
  );

  return (
    <>

      <header className="sticky top-0 z-20 border-b border-line bg-page/90 backdrop-blur">
        <div className="wrap flex items-center justify-between gap-3 py-3">
          <a href={href("")} className="flex items-center gap-2 font-display text-2xl font-semibold text-forest"><House aria-hidden />{PLACE.name}</a>
          <nav aria-label="Pages" className="hidden gap-6 font-bold md:flex">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)} aria-current={slug === current ? "page" : undefined} className="navlink">{label}</a>)}
          </nav>
          <a className="btn" href={href("properties/")}>See properties</a>
        </div>
        <nav aria-label="Pages (phone)" className="wrap flex gap-5 overflow-x-auto pb-2 text-sm font-bold whitespace-nowrap md:hidden">
          {NAV.map(([label, slug]) => <a key={label} href={href(slug)} aria-current={slug === current ? "page" : undefined} className="navlink">{label}</a>)}
        </nav>
      </header>

      <main>
        {page === "home" && (
          <>
      <section className="hero-photo flex min-h-[72svh] items-center py-12 [--shade:linear-gradient(90deg,var(--color-page)_25%,color-mix(in_oklab,var(--color-page)_70%,transparent)_65%,transparent)]">
        <img src={photo("hero")} alt="" fetchPriority="high" />
        {show3D && <Suspense fallback={null}><Hero3D /></Suspense>}
        <div className="wrap relative">
        <p className="font-bold uppercase tracking-widest text-clay">{PLACE.tagline}</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-tight text-balance md:text-7xl"><Words text="Find a home you can walk into." /></h1>
        <p className="mt-5 max-w-xl text-lg text-ink">Filter by budget and bedrooms, then ask for a site visit on WhatsApp.</p>

        <form method="get" action={href("properties/")} className="mt-8 grid max-w-3xl gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:grid-cols-4 sm:items-end">
          <label className="label">I want to
            <select className="field" name="deal" value={deal} onChange={(e) => { setDeal(e.target.value as "buy" | "rent"); setMax(0); }}>
              <option value="buy">Buy</option><option value="rent">Rent</option>
            </select>
          </label>
          <label className="label">Bedrooms
            <select className="field" name="beds" value={beds} onChange={(e) => setBeds(Number(e.target.value))}>
              <option value={0}>Any</option><option value={1}>1 BHK</option><option value={2}>2 BHK</option><option value={3}>3 BHK or more</option>
            </select>
          </label>
          <label className="label">Budget
            <select className="field" name="max" value={max} onChange={(e) => setMax(Number(e.target.value))}>
              <option value={0}>Any</option>
              {budgets[deal].map((b) => <option key={b} value={b}>Up to {money(b)}</option>)}
            </select>
          </label>
          <button className="btn btn-solid" type="submit">Search</button>
        </form>
        </div>
      </section>

      <div className="py-4"><PhotoStrip names={["s1", "s2", "s3", "s4", "s5", "s6"]} /></div>

            <section className="wrap py-14">
              <h2 className="title" data-reveal>Where would you like to start?</h2>
              <ul className="mt-6 grid gap-5 md:grid-cols-3">
                {[["Buy a home", "Flats, houses and plots to buy.", "properties/?deal=buy"], ["Rent a home", "Monthly rentals for families and workers.", "properties/?deal=rent"], ["List your property", "Selling or renting out? Send us the details.", "contact/"]].map(([t, d, to]) => (
                  <li key={t} data-reveal data-tilt className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                    <h3 className="font-display text-2xl font-semibold text-forest">{t}</h3>
                    <p className="mt-2 text-muted">{d}</p>
                    <a className="btn btn-solid mt-4" href={href(to)}>Go</a>
                  </li>
                ))}
              </ul>
            </section>

        <Stats items={STATS} />
        <EmiCalculator />
        <Marquee words={WORDS} />

        <Steps title="From search to site visit" steps={[["Filter","Choose buy or rent, bedrooms and budget."],["Request a visit","Pick a property and a date and send on WhatsApp."],["See it in person","The dealer confirms the time and shows you the place."]]} />
            <Band image="s1" title="Found one you like?"><a href={href("properties/")}>See properties</a></Band>
          </>
        )}

        {page === "main" && (
          <>
            <Head title="Properties" text="Filter by budget and bedrooms, then ask for a site visit on WhatsApp." image="s2" />
            <section className="wrap pt-10">
              <div className="grid max-w-3xl gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:grid-cols-3">
          <label className="label">I want to
            <select className="field" name="deal" value={deal} onChange={(e) => { setDeal(e.target.value as "buy" | "rent"); setMax(0); }}>
              <option value="buy">Buy</option><option value="rent">Rent</option>
            </select>
          </label>
          <label className="label">Bedrooms
            <select className="field" name="beds" value={beds} onChange={(e) => setBeds(Number(e.target.value))}>
              <option value={0}>Any</option><option value={1}>1 BHK</option><option value={2}>2 BHK</option><option value={3}>3 BHK or more</option>
            </select>
          </label>
          <label className="label">Budget
            <select className="field" name="max" value={max} onChange={(e) => setMax(Number(e.target.value))}>
              <option value={0}>Any</option>
              {budgets[deal].map((b) => <option key={b} value={b}>Up to {money(b)}</option>)}
            </select>
          </label>
              </div>
            </section>
        <section className="wrap py-12">
          <h2 className="title" data-reveal aria-live="polite">{found.length} {found.length === 1 ? "property" : "properties"} to {deal}</h2>
          {found.length === 0 && (
            <p className="mt-4 text-muted">Nothing matches. <button type="button" className="cursor-pointer font-bold text-forest underline" onClick={() => { setBeds(0); setMax(0); }}>Clear filters</button></p>
          )}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {found.map((l) => {
              const Icon = l.beds === 0 ? LandPlot : l.title.includes("house") ? House : Building2;
              return (
                <article key={l.id} data-reveal data-tilt className="overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="ph zoom grid aspect-[16/9] place-items-center text-white/90 [--ph-a:var(--color-forest)] [--ph-b:var(--color-clay)]">
                    <Icon size={64} strokeWidth={1.2} aria-hidden />
                    {l.photo && <img className="absolute inset-0" src={photo(l.photo)} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} />}
                  </div>
                  <div className="grid gap-2 p-5">
                    <p className="font-display text-2xl font-semibold text-forest">{money(l.price)}{l.deal === "rent" && <span className="text-base"> per month</span>}</p>
                    <h3 className="text-lg font-bold">{l.title}</h3>
                    <p className="flex items-center gap-2 text-muted"><MapPin size={16} aria-hidden />{l.area}</p>
                    <p className="flex gap-4 text-sm text-muted">
                      {l.beds > 0 && <span className="flex items-center gap-1"><BedDouble size={16} aria-hidden />{l.beds} bed</span>}
                      <span className="flex items-center gap-1"><Ruler size={16} aria-hidden />{l.sqft} sq ft</span>
                    </p>
                    <button type="button" className="btn btn-solid mt-2" onClick={() => open(l)}>Request site visit</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
          </>
        )}

        {page === "about" && (
          <>
            <Head title="About us" text="Local dealers who answer when you call." image="s3" />
            <section className="wrap grid items-center gap-10 py-14 lg:grid-cols-2">
              <div data-reveal>
                <h2 className="title">Homes for every budget</h2>
                <p className="mt-4 text-lg text-muted">Aashiyana helps families buy, rent and sell homes in Bokaro Steel City. We visit every property ourselves, share honest details and help you check the papers before you pay anyone. Tell us your budget and what matters to you, and we will line up the right visits.</p>
              </div>
              <Pic name="s4" alt="" className="zoom aspect-[4/3] rounded-2xl" />
            </section>
        <Faq items={[["Are the listings up to date?","Details are shared by the dealer on WhatsApp. Always visit and check the papers before paying."],["Do I pay to request a visit?","No. This website takes no payment."],["Can I ask about a home loan or papers?","Yes. Ask the dealer on WhatsApp and check documents yourself before paying anyone."],["I want to sell or rent out my property.","Send the details on WhatsApp."]]} />
          </>
        )}

        {page === "gallery" && (
          <>
            <Head title="Gallery" text="A look around." image="s6" />
            <Gallery names={["hero","a1","a2","a3","a6","s1","s2","s3","s4","s5","s6"]} />
          </>
        )}

        {page === "contact" && (
          <>
            <Head title="Contact" text="Visit the office or ask on WhatsApp." image="s5" />
            <section className="wrap grid gap-8 py-14 md:grid-cols-3">
              <div data-reveal>
                <h2 className="text-2xl font-extrabold">Hours</h2>
                <p className="mt-2 text-lg">{PLACE.hoursText}</p>
              </div>
              <div data-reveal>
                <h2 className="text-2xl font-extrabold">Office</h2>
                <p className="mt-2 text-lg text-muted">{PLACE.address}</p>
                <a className="btn mt-4" href={directions} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden />Open in Google Maps</a>
              </div>
              <div data-reveal>
                <h2 className="text-2xl font-extrabold">Ask us</h2>
                <p className="mt-2 text-lg text-muted">Buying, renting, or listing your own property.</p>
                <a className="btn btn-solid mt-4" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
              </div>
            </section>
            <Band image="s1" title="Found one you like?"><a href={href("properties/")}>See properties</a></Band>
          </>
        )}
      </main>

      <dialog ref={dialog} aria-labelledby="visit-title" className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl bg-white p-6 text-ink backdrop:bg-ink/60">
        <div className="flex items-start justify-between gap-3">
          <h2 id="visit-title" className="font-display text-2xl font-semibold">Visit: {picked?.title}, {picked?.area}</h2>
          <button type="button" aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center" onClick={() => dialog.current?.close()}><X aria-hidden /></button>
        </div>
        <form key={picked?.id} onSubmit={visit} className="mt-4 grid gap-4">
          <label className="label">Your name<input className="field" name="name" required maxLength={60} pattern=".*\S.*" autoComplete="name" /></label>
          <label className="label">Visit date<input className="field" name="date" type="date" required min={today} defaultValue={today} /></label>
          <button className="btn btn-solid" type="submit"><MessageCircle size={18} aria-hidden />Send on WhatsApp</button>
        </form>
      </dialog>

      <footer className="bg-ink pb-24 pt-8 text-sm text-white/80 md:pb-8">
        <div className="wrap grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-semibold text-white">{PLACE.name}</p>
            <p>{PLACE.tagline}</p>
            <p className="mt-2">{PLACE.hoursText}</p>
          </div>
          <nav aria-label="Footer pages" className="flex flex-wrap gap-x-5 gap-y-1">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)} className="hover:underline">{label}</a>)}
          </nav>
          <p className="md:text-right">Website by <a className="font-bold text-white underline" href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-line bg-white p-3 md:hidden">
        {PLACE.phone && <a className="btn flex-1" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>}
        <a className="btn flex-1" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <a className="btn btn-solid flex-1" href={href("properties/")}>Properties</a>
      </nav>
    </>
  );
}
