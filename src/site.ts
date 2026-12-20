// Everything to change before showing this demo to a property dealer.
export const PLACE = {
  name: "Aashiyana",
  tagline: "Homes and plots in Bokaro Steel City",
  // 10-digit mobile without +91. Empty: WhatsApp asks which contact, Call is hidden.
  // The developer's own number while this is a demo. A real business puts its number here.
  phone: "9852104967",
  address: "Sector 4, Bokaro Steel City, Jharkhand 827004",
  mapQuery: "Sector 4, Bokaro Steel City",
  hoursText: "Monday to Saturday, 10 am to 7 pm",
  // Sample listings. None of these is a real property.
  // price: rupees to buy, or rupees per month to rent. beds 0 means a plot.
  listings: [
    { id: "a1", photo: "a1", deal: "buy", title: "2 BHK apartment", area: "Sector 4", beds: 2, sqft: 950, price: 3200000 },
    { id: "a2", photo: "a2", deal: "buy", title: "3 BHK apartment", area: "Chas", beds: 3, sqft: 1400, price: 5200000 },
    { id: "a3", photo: "a3", deal: "buy", title: "Independent house", area: "Cooperative Colony", beds: 4, sqft: 2200, price: 9500000 },
    { id: "a4", deal: "buy", title: "Residential plot", area: "Chas", beds: 0, sqft: 1800, price: 1800000 },
    { id: "a5", deal: "rent", title: "1 BHK flat", area: "Sector 9", beds: 1, sqft: 550, price: 6000 },
    { id: "a6", photo: "a6", deal: "rent", title: "2 BHK flat", area: "Sector 4", beds: 2, sqft: 900, price: 11000 },
    { id: "a7", deal: "rent", title: "3 BHK house", area: "Cooperative Colony", beds: 3, sqft: 1500, price: 18000 },
  ],
};

export const DEVELOPER = { name: "Aman Raj", phone: "9852104967" };
