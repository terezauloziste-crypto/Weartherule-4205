import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const shopOrders = sqliteTable('shop_orders', {
  id: text('id').primaryKey(),
  claimHash: text('claim_hash').notNull(),
  stripeSession: text('stripe_session').unique(),
  status: text('status').notNull().default('pending'),
  total: integer('total').notNull(),
  contents: text('contents').notNull(),
  createdAt: integer('created_at').notNull(),
  paidAt: integer('paid_at'),
});
