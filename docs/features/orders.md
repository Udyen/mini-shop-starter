# My orders

## Goal

Help a customer check a payment and read a receipt.

## Screens

My orders list and order details

## Data used

The customer’s orders and matching order_items

## Rules

Show newest orders first.
Use OrderStatusBadge for pending, paid and failed.
Display saved item names and prices even if the catalogue changes.
Use Supabase policies to protect both tables.
An empty account sees "You have no orders yet. When you buy a bag, its receipt will be here."
If a bag sells out while someone is paying, the order is still paid and `stock_conflict` is true.
Find these orders in the Supabase Table Editor and sort them out by hand.

## Acceptance checklist

- [ ] Order totals and receipts fit without sideways scrolling at 360px and on desktop.
- [ ] An empty account sees the message.
- [ ] A receipt shows quantities, NPR prices and the correct total.
- [ ] Editing a product leaves old receipts unchanged.
- [ ] A second customer cannot open the first customer’s receipt by URL or read its items.

## Prompt to give the AI

> Read AGENTS.md and plan read-only order history.
> Use saved prices and show me how to check privacy with two customers.
