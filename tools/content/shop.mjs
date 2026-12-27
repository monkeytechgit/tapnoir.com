// Store catalog: the prices the site SHOWS, per market.
//   Spanish pages → market "mx" (MXN, ships to Mexico).  English pages → market "us" (USD, ships to the U.S.).
// What is actually CHARGED lives in supabase/functions/checkout-tapnoir/index.ts (CATALOG). Keep both equal.
// Mexico charges the Stripe prices below; the U.S. charges the same Stripe products in USD with these amounts.
//
// tiers: [minimum pieces, price per piece]. The price per piece depends on the total pieces of that
// product in the cart. max: largest quantity per order (the last tier applies from its minimum up).
// quoteFrom: from this quantity the page also offers a special-price quote (optional, never required).
// compare: regular price per piece, shown struck through.

export const markets = {
  mx: {currency: 'MXN', country: 'MX', locale: 'es-MX', cents: false},
  us: {currency: 'USD', country: 'US', locale: 'en-US', cents: true}
}

export const shop = {
  classic: {
    product: 'pvc', stripeProduct: 'prod_VsuVQCvsm6zUsC', max: 999, quoteFrom: 10,
    compare: {mx: 1149, us: 64.99},
    tiers: {mx: [[1, 799], [2, 649], [5, 549]], us: [[1, 49.99], [2, 39.99], [5, 34.99]]}
  },
  metal: {
    product: 'metal', stripeProduct: 'prod_VsuXXldpB9Buim', max: 999, quoteFrom: 10,
    compare: {mx: 1599, us: 89.99},
    tiers: {mx: [[1, 1099], [2, 849], [5, 749]], us: [[1, 69.99], [2, 54.99], [5, 47.99]]}
  },
  google: {
    product: 'google', stripeProduct: 'prod_VsuYNibQTtlpNA', max: 999, quoteFrom: 51,
    compare: {mx: 899, us: 49.99},
    tiers: {mx: [[1, 549], [2, 374], [5, 260], [10, 200]], us: [[1, 34.99], [2, 24.99], [5, 17.99], [10, 13.99]]}
  }
}

// Price per piece for a total quantity.
export const unitPrice = (id, market, qty) => [...shop[id].tiers[market]].reverse().find(([min]) => qty >= min)[1]
export const fromPrice = (id, market) => Math.min(...shop[id].tiers[market].map(([, p]) => p))
export const money = (n, market) => {
  const m = markets[market]
  return new Intl.NumberFormat(m.locale, {style: 'currency', currency: m.currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: m.cents ? 2 : 0, maximumFractionDigits: m.cents ? 2 : 0}).format(n)
}
