import { ORPCError } from '@orpc/server';
import { and, eq } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import Stripe from 'stripe';
import { z } from 'zod';
import { base } from '../__core/app';
import { db } from '../database';
import { shopOrders } from '../database/schema';
import { delivery, freeDelivery, productById, sizes } from '../../shared/catalog';

import { colorCodes, colors, shopVariant } from '../../shared/variants';

const stripeKey = () => process.env.STRIPE_SECRET_KEY ?? '';
const signedWebhook = () => /^whsec_\S+$/.test(process.env.STRIPE_WEBHOOK_SECRET ?? '');
function mode() {
  if (stripeKey().startsWith('sk_test_')) return 'test' as const;
  if (stripeKey().startsWith('sk_live_') && process.env.SHOP_LIVE_ENABLED === 'true' && process.env.SHOP_FULFILLMENT_CONFIRMED === 'true' && signedWebhook()) return 'live' as const;
  return 'offline' as const;
}
const stripeClient = () => new Stripe(stripeKey(), { timeout: 10000, maxNetworkRetries: 1 });
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const cartInput = z.object({ items: z.array(z.object({ id: z.string().max(80), size: z.enum(sizes), color: z.enum(colorCodes).default('bila'), quantity: z.number().int().min(1).max(10) })).min(1).max(30) });

async function recordPaid(session: Stripe.Checkout.Session) {
  const id = session.metadata?.orderId;
  if (!id || session.payment_status !== 'paid' || session.currency !== 'czk') return;
  await db.update(shopOrders).set({ status: 'paid', paidAt: Date.now() }).where(and(eq(shopOrders.id, id), eq(shopOrders.stripeSession, session.id), eq(shopOrders.total, session.amount_total ?? -1), eq(shopOrders.status, 'pending')));
}

export const shop = {
  availability: base.handler(() => ({ mode: mode() })),
  checkout: base.input(cartInput).handler(async ({ input }) => {
    const active = mode();
    if (active === 'offline') throw new ORPCError('SERVICE_UNAVAILABLE', { message: 'Platby zatím nejsou aktivní.' });
    const origin = (process.env.WEBSITE_URL ?? '').replace(/\/$/, '');
    if (!origin.startsWith('https://')) throw new ORPCError('SERVICE_UNAVAILABLE', { message: 'Chybí bezpečná adresa obchodu.' });
    const unique = new Set(input.items.map(i => `${i.id}:${i.color}:${i.size}`));
    if (unique.size !== input.items.length || input.items.reduce((sum, i) => sum + i.quantity, 0) > 30) throw new ORPCError('BAD_REQUEST', { message: 'Zkontroluj množství v košíku.' });
    const items = input.items.map(item => {
      const product = productById(item.id);
      if (!product) throw new ORPCError('BAD_REQUEST', { message: 'Tento produkt už není v nabídce.' });
      if (!shopVariant(product,item.color)?.available.includes(item.size)) throw new ORPCError('BAD_REQUEST', { message: 'Tato barva a velikost není v nabídce.' });
      return { ...item, price: product.price, name: product.name };
    });
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= freeDelivery ? 0 : delivery;
    const id = crypto.randomUUID();
    const claim = randomBytes(32).toString('hex');
    const total = (subtotal + shipping) * 100;
    const stripe = stripeClient();
    let stage = "insert";
    try {
      await db.insert(shopOrders).values({ id, claimHash: hash(claim), total, contents: JSON.stringify(items), createdAt: Date.now() });
      stage = "stripe";
      const session = await stripe.checkout.sessions.create({
        mode: 'payment', locale: 'cs', allowed_payment_method_types: ['card'], adaptive_pricing: { enabled: false },
        success_url: `${origin}/objednavka?id=${id}#${claim}`,
        cancel_url: `${origin}/?kosik=1`,
        shipping_address_collection: { allowed_countries: ['CZ'] },
        shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', fixed_amount: { currency: 'czk', amount: shipping * 100 }, display_name: 'Doručení po Česku' } }],
        metadata: { orderId: id },
        line_items: items.map(i => ({ price_data: { currency: 'czk', product_data: { name: `${i.name} / ${colors[i.color].name} / ${i.size}` }, unit_amount: i.price * 100 }, quantity: i.quantity })),
      }, { idempotencyKey: id });
      if (!session.url) throw new Error('Missing Stripe URL');
      stage = "persist session";
      await db.update(shopOrders).set({ stripeSession: session.id }).where(eq(shopOrders.id, id));
      return { url: session.url };
    } catch (error) {
      console.error("Checkout unavailable:", stage, (error as {code?: string}).code, (error as {type?: string}).type, error instanceof Error ? error.name : "unknown");
      throw new ORPCError('SERVICE_UNAVAILABLE', { message: 'Platbu se nepodařilo zahájit. Zkus to znovu.' });
    }
  }),
  status: base.input(z.object({ id: z.uuid(), claim: z.string().regex(/^[a-f0-9]{64}$/) })).handler(async ({ input }) => {
    const [order] = await db.select({ status: shopOrders.status, session: shopOrders.stripeSession }).from(shopOrders).where(and(eq(shopOrders.id, input.id), eq(shopOrders.claimHash, hash(input.claim))));
    if (!order) throw new ORPCError('NOT_FOUND', { message: 'Objednávka nebyla nalezena.' });
    if (order.status === 'paid') return { status: 'paid' as const };
    if (order.session && mode() !== 'offline') {
      const session = await stripeClient().checkout.sessions.retrieve(order.session).catch(() => null);
      if (session?.payment_status === 'paid') {
        await recordPaid(session);
        const [verified] = await db.select({ status: shopOrders.status }).from(shopOrders).where(eq(shopOrders.id, input.id));
        if (verified?.status === 'paid') return { status: 'paid' as const };
      }
      if (session?.status === 'expired') return { status: 'expired' as const };
    }
    return { status: 'pending' as const };
  }),
};

export async function processStripeWebhook(body: string, signature?: string) {
  if (!signature || !signedWebhook() || mode() === 'offline') return false;
  const event = await stripeClient().webhooks.constructEventAsync(body, signature, process.env.STRIPE_WEBHOOK_SECRET!).catch(() => null);
  if (!event || event.livemode !== (mode() === 'live')) return false;
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') await recordPaid(event.data.object);
  return true;
}
