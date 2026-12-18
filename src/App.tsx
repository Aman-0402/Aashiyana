import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
import { BedDouble, Building2, House, LandPlot, MapPin, MessageCircle, Phone, Ruler, X } from "lucide-react";
import { money, search, visitMessage, whatsappUrl } from "./logic.js";
import { DEVELOPER, PLACE } from "./site";
import { photo, PhotoStrip, useFx, Words } from "./fx";
import { Band, Faq, Steps } from "./sections";
import { wants3D } from "./wants3d";

// Three.js is a separate file that only the visitors who get the 3D hero download.
const Hero3D = lazy(() => import("./Hero3D"));

type Listing = (typeof PLACE.listings)[number];

const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question.`);
const budgets = { buy: [2500000, 5000000, 10000000], rent: [8000, 12000, 20000] };

export default function App() {
  useFx();
  const [show3D] = useState(wants3D);
  const [deal, setDeal] = useState<"buy" | "rent">("buy");
  const [beds, setBeds] = useState(0);
  const [max, setMax] = useState(0);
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

  return (
    <>
      <p className="bg-ink px-4 py-2 text-center text-sm text-white">Sample website. All properties, prices and the address are made up.</p>

      <header className="sticky top-0 z-20 border-b border-line bg-page/90 backdrop-blur">
        <div className="wrap flex items-center justify-between gap-3 py-3">
        <a href="#top" className="flex items-center gap-2 font-display text-2xl font-semibold text-forest"><House aria-hidden />{PLACE.name}</a>
        <a className="btn" href="#listings">See properties</a>
        </div>
      </header>

      <section id="top" className="hero-photo flex min-h-[72svh] items-center py-12 [--shade:linear-gradient(90deg,var(--color-page)_25%,color-mix(in_oklab,var(--color-page)_70%,transparent)_65%,transparent)]">
        <img src={photo("hero")} alt="" fetchPriority="high" />
        {show3D && <Suspense fallback={null}><Hero3D /></Suspense>}
        <div className="wrap relative">
        <p className="font-bold uppercase tracking-widest text-clay">{PLACE.tagline}</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-tight text-balance md:text-7xl"><Words text="Find a home you can walk into." /></h1>
        <p className="mt-5 max-w-xl text-lg text-ink">Filter by budget and bedrooms, then ask for a site visit on WhatsApp.</p>

        <div className="mt-8 grid max-w-2xl gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:grid-cols-3">
          <label className="label">I want to
            <select className="field" value={deal} onChange={(e) => { setDeal(e.target.value as "buy" | "rent"); setMax(0); }}>
              <option value="buy">Buy</option><option value="rent">Rent</option>
            </select>
          </label>
          <label className="label">Bedrooms
            <select className="field" value={beds} onChange={(e) => setBeds(Number(e.target.value))}>
              <option value={0}>Any</option><option value={1}>1 BHK</option><option value={2}>2 BHK</option><option value={3}>3 BHK or more</option>
            </select>
          </label>
          <label className="label">Budget
            <select className="field" value={max} onChange={(e) => setMax(Number(e.target.value))}>
              <option value={0}>Any</option>
              {budgets[deal].map((b) => <option key={b} value={b}>Up to {money(b)}</option>)}
            </select>
          </label>
        </div>
        </div>
      </section>

      <div className="py-4"><PhotoStrip names={["s1", "s2", "s3", "s4", "s5", "s6"]} /></div>

      <main>
        <section id="listings" className="wrap py-12">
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
        <Steps title="From search to site visit" steps={[["Filter","Choose buy or rent, bedrooms and budget."],["Request a visit","Pick a property and a date and send on WhatsApp."],["See it in person","The dealer confirms the time and shows you the place."]]} />
        <Faq items={[["Are these real properties?","No. Every listing here is made up for this sample."],["Do I pay to request a visit?","No. This website takes no payment."],["Can I ask about a home loan or papers?","Yes. Ask the dealer on WhatsApp and check documents yourself before paying anyone."],["I want to sell or rent out my property.","Send the details on WhatsApp."]]} />
        <Band image="s1" title="Found one you like?"><a href="#listings">See properties</a></Band>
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
        <div className="wrap flex flex-wrap justify-between gap-3">
          <p><strong className="block text-white">{PLACE.name}</strong>{PLACE.address}<span className="block">{PLACE.hoursText}</span></p>
          <p>Website by <a className="font-bold text-white underline" href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-line bg-white p-3 md:hidden">
        {PLACE.phone && <a className="btn flex-1" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>}
        <a className="btn flex-1" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <a className="btn btn-solid flex-1" href="#listings">Properties</a>
      </nav>
    </>
  );
}
