// TapNoir store (www.tapnoir.com): creates the order and the Stripe Checkout session.
//
//   POST { market: 'mx' | 'us', items: [{ product, qty, file?: { name, size, type }, reviewLink? }],
//          context?: { page, referrer, utm } }
//        → { orderId, orderNumber, checkoutUrl, uploads: [{ position, signedUrl, path }] }
//        Each logo or design gets a row in order_files and a signed upload URL in the order-files
//        bucket (folder tapnoir/). The browser uploads the files, then opens checkoutUrl.
//        stripe-webhook-tapnoir later checks Storage and marks each file uploaded or missing.
//   GET  ?session_id=cs_…
//        → { orderNumber, status: 'paid' | 'pending' | 'open' | 'expired', name }
//        Used by the order confirmation page (tells a card payment from a pending OXXO voucher).
//
// Markets: 'mx' (Spanish pages) charges the Stripe prices in MXN and ships to Mexico.
//          'us' (English pages) charges the same Stripe products in USD and ships to the U.S.
// Everything written here has platform = 'tapnoir'. Prices live ONLY here (CATALOG): the browser
// sends product and quantity, never a price. The site's displayed prices (tools/content/shop.mjs)
// must match.
// Secret: STRIPE_SECRET_KEY_TAPNOIR (TapNoir's own Stripe account).
// Deploy with --no-verify-jwt: the site's publishable key is not a JWT; this function validates
// everything it receives.

import Stripe from 'npm:stripe@17.7.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

const PLATFORM = 'tapnoir';
const FILES_BUCKET = 'order-files';
const FILES_FOLDER = 'tapnoir';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
// File types the order-files bucket accepts (same list as HolaTap), decided by extension.
const FILE_TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  svg: 'image/svg+xml', pdf: 'application/pdf', ai: 'application/postscript', eps: 'application/postscript',
};
const SITE = (Deno.env.get('TAPNOIR_SITE_URL') || 'https://www.tapnoir.com').replace(/\/$/, '');

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY_TAPNOIR') ?? '', {
  apiVersion: '2025-02-24.acacia',
  httpClient: Stripe.createFetchHttpClient(),
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false } },
);

/* ---------- Catalog ---------- */

type Market = 'mx' | 'us';
type ProductId = 'pvc' | 'metal' | 'google';
interface Tier { min: number; label: string; mxn: number; stripePriceId: string; usd: number }
interface Product {
  id: ProductId;
  name: Record<Market, string>;
  stripeProductId: string;
  max: number;
  compareAt: Record<Market, number>;
  tiers: Tier[]; // highest minimum first
}

// Price per piece depends on the TOTAL pieces of that product in the order.
export const CATALOG: Record<ProductId, Product> = {
  pvc: {
    id: 'pvc',
    name: { mx: 'Tarjeta de presentación digital NFC en PVC', us: 'PVC NFC Digital Business Card' },
    stripeProductId: 'prod_VsuVQCvsm6zUsC',
    max: 999, // largest quantity per order; teams can also ask for a quote
    compareAt: { mx: 1149, us: 64.99 },
    tiers: [
      { min: 5, label: '5_plus', mxn: 549, stripePriceId: 'price_1Ur8h9CjDEHv1VD6ss2fbnwx', usd: 34.99 },
      { min: 2, label: '2_to_4', mxn: 649, stripePriceId: 'price_1Ur8h9CjDEHv1VD6tyfdAIsR', usd: 39.99 },
      { min: 1, label: '1', mxn: 799, stripePriceId: 'price_1Ur8gdCjDEHv1VD635tXpcfP', usd: 49.99 },
    ],
  },
  metal: {
    id: 'metal',
    name: { mx: 'Tarjeta de presentación NFC metálica negro mate', us: 'Matte Black Metal NFC Business Card' },
    stripeProductId: 'prod_VsuXXldpB9Buim',
    max: 999,
    compareAt: { mx: 1599, us: 89.99 },
    tiers: [
      { min: 5, label: '5_plus', mxn: 749, stripePriceId: 'price_1Ur8iNCjDEHv1VD6DdMbHgCX', usd: 47.99 },
      { min: 2, label: '2_to_4', mxn: 849, stripePriceId: 'price_1Ur8iCCjDEHv1VD6sIktfTwl', usd: 54.99 },
      { min: 1, label: '1', mxn: 1099, stripePriceId: 'price_1Ur8hxCjDEHv1VD62bUnjfr2', usd: 69.99 },
    ],
  },
  google: {
    id: 'google',
    name: { mx: 'Tarjeta NFC para reseñas de Google', us: 'Google Review NFC Card' },
    stripeProductId: 'prod_VsuYNibQTtlpNA',
    max: 999,
    compareAt: { mx: 899, us: 49.99 },
    tiers: [
      { min: 10, label: '10_plus', mxn: 200, stripePriceId: 'price_1Ur8kNCjDEHv1VD6wIxpslTq', usd: 13.99 },
      { min: 5, label: '5_to_9', mxn: 260, stripePriceId: 'price_1Ur8kNCjDEHv1VD6RXwmviE3', usd: 17.99 },
      { min: 2, label: '2_to_4', mxn: 374, stripePriceId: 'price_1Ur8kNCjDEHv1VD6t52qHgUB', usd: 24.99 },
      { min: 1, label: '1', mxn: 549, stripePriceId: 'price_1Ur8jZCjDEHv1VD6Mi3nCVRP', usd: 34.99 },
    ],
  },
};

const MARKETS: Record<Market, {
  currency: 'mxn' | 'usd';
  country: 'MX' | 'US';
  locale: 'es' | 'en';
  orderLocale: string;
  shipping: string;
  submit: string;
  success: string;
  fallback: string;
  description: (n: number) => string;
}> = {
  mx: {
    currency: 'mxn',
    country: 'MX',
    locale: 'es',
    orderLocale: 'es-MX',
    shipping: 'Envío gratis a todo México',
    submit: 'Después del pago te contactamos para confirmar el diseño de tus tarjetas antes de producirlas.',
    success: '/es/compra-exitosa.html',
    fallback: '/es/catalogo.html',
    description: (n) => `Pedido TapNoir #${n}`,
  },
  us: {
    currency: 'usd',
    country: 'US',
    locale: 'en',
    orderLocale: 'en-US',
    shipping: 'Free shipping across the U.S.',
    submit: 'After payment, we will contact you to confirm your card design before production.',
    success: '/order-confirmed.html',
    fallback: '/catalog.html',
    description: (n) => `TapNoir order #${n}`,
  },
};

const tierFor = (product: Product, totalQty: number) => product.tiers.find((tier) => totalQty >= tier.min)!;
const priceOf = (tier: Tier, market: Market) => (market === 'mx' ? tier.mxn : tier.usd);
const cents = (amount: number) => Math.round(amount * 100);

/* ---------- Helpers ---------- */

const allowedOrigins = new Set([
  SITE,
  'https://www.tapnoir.com',
  'https://tapnoir.com',
  ...(Deno.env.get('TAPNOIR_ALLOWED_ORIGINS') || '').split(',').map((o) => o.trim()).filter(Boolean),
]);

const corsHeaders = (request: Request): Record<string, string> => {
  const origin = request.headers.get('origin') || '';
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': allowedOrigins.has(origin) || local ? origin : SITE,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    Vary: 'Origin',
  };
};

const json = (request: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders(request), 'Content-Type': 'application/json' },
});

class CheckoutError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

const isInt = (value: unknown, min: number, max: number): value is number => (
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max
);
const cleanText = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const safeFileName = (name: string) => (
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').slice(-120) || 'file'
);
const validUrl = (value: unknown) => {
  if (typeof value !== 'string' || value.length > 500 || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
};

/* ---------- Cart validation ---------- */

interface PreparedItem {
  position: number; product: Product; tier: Tier; quantity: number; unit: number; lineTotal: number;
  file: { name: string; size: number; type: string } | null;
  reviewLink: string | null;
}

const messages = {
  mx: {
    cart: 'Tu carrito está vacío o tiene demasiados productos.',
    product: 'Uno de los productos ya no está disponible. Vuelve a agregarlo.',
    qty: 'Revisa las cantidades de tu carrito.',
    team: (max: number, name: string) => `Para más de ${max} piezas de ${name.toLowerCase()} te hacemos una cotización especial.`,
    failed: 'No pudimos preparar el pago. Intenta de nuevo en unos minutos.',
    fileSize: (name: string) => `Tu archivo ${name} pesa más de 10 MB. Elige uno más ligero o envíalo después del pago.`,
    fileType: (name: string) => `No podemos recibir el formato de ${name}. Usa PNG, JPG, SVG, PDF, AI o EPS.`,
  },
  us: {
    cart: 'Your cart is empty or has too many items.',
    product: 'One of the products is no longer available. Please add it again.',
    qty: 'Please check the quantities in your cart.',
    team: (max: number, name: string) => `For more than ${max} ${name}s, we'll send you a special team quote.`,
    failed: "We couldn't prepare your payment. Please try again in a few minutes.",
    fileSize: (name: string) => `Your file ${name} is larger than 10 MB. Choose a lighter one or send it after checkout.`,
    fileType: (name: string) => `We can't accept the format of ${name}. Use PNG, JPG, SVG, PDF, AI, or EPS.`,
  },
};

const prepareItems = (rawItems: unknown, market: Market): PreparedItem[] => {
  const t = messages[market];
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 20) throw new CheckoutError('INVALID_CART', t.cart);
  const items = rawItems as { product?: unknown; qty?: unknown; file?: { name?: unknown; size?: unknown } | null; reviewLink?: unknown }[];

  const totals: Record<ProductId, number> = { pvc: 0, metal: 0, google: 0 };
  for (const raw of items) {
    if (typeof raw?.product !== 'string' || !(raw.product in CATALOG)) throw new CheckoutError('INVALID_PRODUCT', t.product);
    const product = CATALOG[raw.product as ProductId];
    if (!isInt(raw.qty, 1, product.max)) throw new CheckoutError('INVALID_QTY', t.qty);
    totals[product.id] += raw.qty;
  }
  for (const id of Object.keys(totals) as ProductId[]) {
    if (totals[id] > CATALOG[id].max) throw new CheckoutError('TEAM_QUOTE', t.team(CATALOG[id].max, CATALOG[id].name[market]));
  }

  return items.map((raw, index) => {
    const product = CATALOG[raw.product as ProductId];
    const quantity = raw.qty as number;
    const tier = tierFor(product, totals[product.id]);
    const unit = priceOf(tier, market);
    let file: PreparedItem['file'] = null;
    if (raw.file && typeof raw.file === 'object') {
      const name = cleanText(raw.file.name, 200);
      const size = Number(raw.file.size);
      if (name && Number.isFinite(size) && size > 0) {
        const type = FILE_TYPES[name.split('.').pop()!.toLowerCase()];
        if (!type) throw new CheckoutError('FILE_TYPE', t.fileType(name));
        if (size > MAX_FILE_BYTES) throw new CheckoutError('FILE_TOO_LARGE', t.fileSize(name));
        file = { name, size: Math.round(size), type };
      }
    }
    return {
      position: index + 1, product, tier, quantity, unit, lineTotal: Math.round(unit * quantity * 100) / 100,
      file, reviewLink: product.id === 'google' ? validUrl(raw.reviewLink) : null,
    };
  });
};

/* ---------- GET: session status (order confirmation page) ---------- */

const sessionStatus = async (request: Request, sessionId: string) => {
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId)) return json(request, { error: 'Invalid session.' }, 400);
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.platform !== PLATFORM) return json(request, { error: 'Invalid session.' }, 404);
  const paid = session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
  const status = paid ? 'paid' : session.status === 'complete' ? 'pending' : session.status === 'expired' ? 'expired' : 'open';
  const firstName = (session.customer_details?.name || '').trim().split(/\s+/)[0] || null;
  return json(request, { orderNumber: session.metadata?.order_number ?? null, status, name: firstName });
};

/* ---------- POST: create order + Stripe session ---------- */

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(request) });

  if (request.method === 'GET') {
    try {
      return await sessionStatus(request, new URL(request.url).searchParams.get('session_id') || '');
    } catch (error) {
      console.error('checkout-tapnoir status', error);
      return json(request, { error: 'Could not check the payment.' }, 500);
    }
  }

  if (request.method !== 'POST') return json(request, { error: 'Method not allowed.' }, 405);

  let orderId: string | null = null;
  let market: Market = 'mx';
  try {
    const body = await request.json().catch(() => null);
    market = body?.market === 'us' ? 'us' : 'mx';
    const m = MARKETS[market];
    const items = prepareItems(body?.items, market);
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const total = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;

    // 1. Order
    const { data: order, error: orderError } = await supabase.from('orders').insert({
      platform: PLATFORM,
      currency: m.currency,
      locale: m.orderLocale,
      subtotal: total,
      total,
      shipping_amount: 0,
      shipping_method: m.shipping,
      source_page: cleanText(context.page, 500) || null,
      referrer: cleanText(context.referrer, 500) || null,
      utm: context.utm && typeof context.utm === 'object' && !Array.isArray(context.utm) ? context.utm : null,
      user_agent: cleanText(request.headers.get('user-agent'), 500) || null,
      client_cart: { market, items: body.items },
    }).select('id, order_number').single();
    if (orderError) throw orderError;
    orderId = order.id;

    // 2. Items. A logo or design can come with the order; whatever is missing is collected after payment.
    const { data: savedItems, error: itemsError } = await supabase.from('order_items').insert(items.map((item) => ({
      order_id: order.id,
      position: item.position,
      product_id: item.product.id,
      product_name: item.product.name[market],
      stripe_product_id: item.product.stripeProductId,
      // U.S. orders charge the same Stripe product in USD with an inline price (no Stripe price ID).
      stripe_price_id: market === 'mx' ? item.tier.stripePriceId : `inline_usd_${item.tier.label}`,
      pricing_tier: item.tier.label,
      pack_size: null,
      quantity: item.quantity,
      cards_count: item.quantity,
      unit_price: item.unit,
      compare_at_unit_price: item.product.compareAt[market],
      line_total: item.lineTotal,
      design: item.product.id === 'google' ? null : 'custom',
      logo_pending: !item.file,
      review_link_pending: item.product.id === 'google' && !item.reviewLink,
    }))).select('id, position');
    if (itemsError) throw itemsError;
    const itemId = new Map(savedItems.map((row) => [row.position, row.id]));

    // 3. Google review link
    const links = items.filter((item) => item.reviewLink).map((item) => ({
      order_id: order.id,
      order_item_id: itemId.get(item.position),
      position: 1,
      url: item.reviewLink,
    }));
    if (links.length) {
      const { error } = await supabase.from('order_review_links').insert(links);
      if (error) throw error;
    }

    // 4. Logos and designs: a row in order_files and a signed URL so the browser uploads the file.
    const uploads: { position: number; signedUrl: string; path: string }[] = [];
    for (const item of items) {
      if (!item.file) continue;
      const path = `${FILES_FOLDER}/${order.order_number}-${order.id}/${item.position}-${safeFileName(item.file.name)}`;
      const { error: fileError } = await supabase.from('order_files').insert({
        order_id: order.id,
        order_item_id: itemId.get(item.position),
        bucket: FILES_BUCKET,
        storage_path: path,
        original_name: item.file.name,
        content_type: item.file.type,
        size_bytes: item.file.size,
      });
      if (fileError) throw fileError;
      const { data: signed, error: signError } = await supabase.storage.from(FILES_BUCKET).createSignedUploadUrl(path);
      if (signError) throw signError;
      uploads.push({ position: item.position, signedUrl: signed.signedUrl, path });
    }

    // 5. Stripe Checkout session: one line per price
    const lines = new Map<string, { tier: Tier; product: Product; quantity: number }>();
    for (const item of items) {
      const key = item.tier.stripePriceId;
      const line = lines.get(key);
      if (line) line.quantity += item.quantity;
      else lines.set(key, { tier: item.tier, product: item.product, quantity: item.quantity });
    }
    const lineItems = [...lines.values()].map(({ tier, product, quantity }) => (
      market === 'mx'
        ? { price: tier.stripePriceId, quantity }
        : {
          price_data: { currency: 'usd', product: product.stripeProductId, unit_amount: cents(tier.usd) },
          quantity,
        }
    ));

    const page = cleanText(context.page, 300);
    const cancelBase = page.startsWith(SITE) ? page.split(/[?#]/)[0] : `${SITE}${m.fallback}`;
    const metadata = { platform: PLATFORM, market, order_id: order.id, order_number: String(order.order_number) };

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: m.locale,
      currency: m.currency,
      line_items: lineItems,
      client_reference_id: order.id,
      metadata,
      payment_intent_data: { metadata, description: m.description(order.order_number) },
      customer_creation: 'always',
      billing_address_collection: 'auto',
      phone_number_collection: { enabled: true },
      shipping_address_collection: { allowed_countries: [m.country] },
      shipping_options: [{
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: m.shipping,
          fixed_amount: { amount: 0, currency: m.currency },
          delivery_estimate: {
            minimum: { unit: 'business_day', value: 3 },
            maximum: { unit: 'business_day', value: 5 },
          },
        },
      }],
      custom_text: { submit: { message: m.submit } },
      success_url: `${SITE}${m.success}?order=${order.order_number}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${cancelBase}?checkout=cancelled`,
    });

    // Safety check: if Stripe's total differs from the catalog, nothing is charged.
    if (session.amount_total !== cents(total) || session.currency !== m.currency) {
      await stripe.checkout.sessions.expire(session.id).catch(() => null);
      throw new Error(`Total mismatch: catalog ${total} ${m.currency}, Stripe ${session.amount_total} ${session.currency}. Check the Stripe prices.`);
    }

    await supabase.from('orders').update({
      stripe_checkout_session_id: session.id,
      stripe_checkout_url: session.url,
      stripe_livemode: session.livemode,
      updated_at: new Date().toISOString(),
    }).eq('id', order.id);
    await supabase.from('order_events').insert({
      order_id: order.id,
      event_type: 'checkout_session_created',
      to_status: 'pending_payment',
      data: { session_id: session.id, market, amount_total: session.amount_total, currency: session.currency },
    });

    return json(request, { orderId: order.id, orderNumber: order.order_number, checkoutUrl: session.url, uploads });
  } catch (error) {
    const known = error instanceof CheckoutError;
    console.error('checkout-tapnoir', error);
    if (orderId) {
      await supabase.from('orders').update({ status: 'cancelled', cancelled_at: new Date().toISOString() }).eq('id', orderId);
      await supabase.from('order_events').insert({
        order_id: orderId,
        event_type: 'checkout_error',
        to_status: 'cancelled',
        data: { message: error instanceof Error ? error.message : String(error) },
      });
    }
    return json(
      request,
      { error: known ? error.message : messages[market].failed, code: known ? error.code : 'CHECKOUT_FAILED' },
      known ? 400 : 500,
    );
  }
});
