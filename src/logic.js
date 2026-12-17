export const whatsappUrl = (phone, text) =>
  `https://wa.me/${phone ? `91${phone}` : ""}?text=${encodeURIComponent(text)}`;

/** Listings for buy or rent. beds: 0 is any, 3 means three or more. max: 0 is no limit. */
export const search = (listings, { deal, beds, max }) =>
  listings.filter(
    (l) => l.deal === deal && (!beds || (beds >= 3 ? l.beds >= 3 : l.beds === beds)) && (!max || l.price <= max),
  );

export function money(n) {
  if (n >= 10000000) return `Rs ${+(n / 10000000).toFixed(2)} crore`;
  if (n >= 100000) return `Rs ${+(n / 100000).toFixed(2)} lakh`;
  return `Rs ${n.toLocaleString("en-IN")}`;
}

export const visitMessage = (place, listing, { name, date }) =>
  [
    `Site visit request for ${place}`,
    `Name: ${name.trim()}`,
    `Property: ${listing.title}, ${listing.area}`,
    `Price: ${money(listing.price)}${listing.deal === "rent" ? " per month" : ""}`,
    `Visit date: ${date.split("-").reverse().join("-")}`,
  ].join("\n");
