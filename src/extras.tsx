import { useState } from "react";
import { PLACE } from "./site";
import { href } from "./nav";

export const WORDS = ["Home", "Garden", "Keys", "Balcony", "Family", "Aashiyana"];

export const STATS = [
  { label: "Properties listed", to: PLACE.listings.length },
  { label: "To buy", to: PLACE.listings.filter((l) => l.deal === "buy").length },
  { label: "To rent", to: PLACE.listings.filter((l) => l.deal === "rent").length },
  { label: "Days a week open", to: 6 },
];

const rupees = (n: number) => `Rs ${Math.round(n).toLocaleString("en-IN")}`;

/** Home loan estimate with sliders and a ring that splits the money into what you borrow and what you pay as interest. */
export function EmiCalculator() {
  const [lakh, setLakh] = useState(30);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const P = lakh * 100000;
  const r = rate / 12 / 100;
  const n = years * 12;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const interest = emi * n - P;
  const share = (P / (P + interest)) * 100;

  return (
    <section className="wrap py-14">
      <div className="lab" data-reveal>
        <h2 className="font-display">What would the monthly payment be?</h2>
        <div className="lab-grid">
          <div className="grid gap-4">
            <label className="font-bold">Loan amount: {lakh} lakh<input type="range" min={5} max={100} value={lakh} onChange={(e) => setLakh(Number(e.target.value))} /></label>
            <label className="font-bold">Interest a year: {rate.toFixed(1)}%<input type="range" min={6} max={13} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
            <label className="font-bold">Years to repay: {years}<input type="range" min={5} max={30} value={years} onChange={(e) => setYears(Number(e.target.value))} /></label>
            <p className="text-sm text-muted">An estimate only. The bank decides the real rate and fees.</p>
          </div>
          <div className="grid justify-items-center gap-4" aria-live="polite">
            <div className="ring" style={{ "--p": share } as React.CSSProperties}>
              <div><span className="text-sm font-bold uppercase tracking-widest text-muted">Each month</span><strong className="font-display text-2xl text-forest">{rupees(emi)}</strong></div>
            </div>
            <p className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm font-semibold">
              <span><i className="mr-1 inline-block size-3 rounded-full bg-forest align-middle" />Borrowed {rupees(P)}</span>
              <span><i className="mr-1 inline-block size-3 rounded-full bg-forest/20 align-middle" />Interest {rupees(interest)}</span>
            </p>
            <a className="btn btn-solid" href={href("properties/")}>See homes in your budget</a>
          </div>
        </div>
      </div>
    </section>
  );
}
