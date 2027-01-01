# How the shop fits together

Jhola Ghar uses React, Vite, TypeScript, Tailwind CSS and shadcn/ui.
Supabase starts at step 4, Khalti sandbox at step 7 and the live Vercel site at step 8.
See [Milestones](MILESTONES.md) for the order.

## Pages

| Page | Feature folder | Who can open it |
| --- | --- | --- |
| Catalogue (first page) | catalog | Everyone |
| Product details | catalog, with reviews added later | Everyone |
| Cart side panel | cart | Everyone |
| Sign-up and sign-in | auth | Everyone |
| Checkout and payment return | checkout | Signed-in customers |
| My orders and receipts | orders | Signed-in customers, own orders only |
| Admin | admin | Shop owner only |

Every page address starts after a #, so refreshing always works.

| Address | Page |
| --- | --- |
| #/ and #/category/school | Catalogue |
| #/bag/ID | Product details |
| #/account | Sign-up, sign-in and sign-out |
| #/checkout | Checkout |
| #/payment/ORDER_ID | Payment result |
| #/orders and #/orders/ORDER_ID | My orders and a receipt |
| #/admin, #/admin/new and #/admin/ID | Admin list, add and edit |

## Extra product fields

- category - school, work, party or casual
- material - a short description, such as the fabric type
- TODO - Decide whether bags need sizes or colour choices.

## Planned folders

```text
src/
  features/
    catalog/     Product list and details
    cart/        Cart state and side panel
    auth/        Sign-up and login
    admin/       Products and images
    checkout/    Review and payment return
    orders/      Customer receipts
    reviews/     Star ratings and written reviews (after step 7)
  components/ui/ Shared shadcn controls
  lib/           Supabase client and money helpers
api/
  payment.ts     One Vercel function for starting and verifying payment
supabase/
  schema.sql     Tables, access rules and starter bags
```

Keep each feature's screens, components and data helpers together.

## One React app for web and mobile

- Step 9 uses `vite-plugin-pwa` in `vite.config.ts` and icons in `public/icons/`.
  The plugin generates `dist/manifest.webmanifest` and the service worker `dist/sw.js`.
- Optional step 10 adds `capacitor.config.ts` and native project folders `android/` and `ios/`.
  Capacitor copies the React build from `dist/`.
  Keep the API on Vercel and call its HTTPS address from the native app.

## Supabase tables

Use UUIDs for IDs and timestamps for created_at.
Store money as whole paisa (100 paisa = NPR 1).

| Table | Columns |
| --- | --- |
| products | id, name, description, price_paisa, stock, image_path, active, category, material |
| profiles | id (Auth user ID), role (customer or admin) |
| orders | id, user_id, total_paisa, status, pidx (unique), transaction_id (unique), created_at, stock_conflict, payment_method (khalti or cod), delivery_fee_paisa, delivery_name, delivery_phone, delivery_area, delivery_address |
| order_items | id, order_id, product_id, product_name, unit_price_paisa, quantity |

Link orders.user_id to profiles.id.
Link order_items to orders and products by their IDs.
Save the name and price at purchase so receipts stay accurate.
Require positive prices and quantities, and nonnegative stock.
Leave payment IDs empty until Khalti supplies them.

Enable Row Level Security (RLS) on every table.
These rules decide which rows a user can read or change.

- Everyone can read active products.
- Only admins can edit products and upload to the product-images bucket.
- Allow public reads of shop photos only.
- Create customer profiles automatically on signup with a database trigger.
- Users can read their own profile but cannot change roles.
- Only the project owner assigns admins in Supabase.
- Customers can read only their orders and those orders' items. Admins can read all of them.
- Only trusted server code and the database functions below can write orders and items.

## Reviews table (after step 7)

Create the four tables above at step 4 and add this one later.

| Table | Columns |
| --- | --- |
| reviews | id, product_id, user_id, rating, comment, created_at |

- Allow whole-number ratings from 1 to 5 only.
- Allow one review per customer for each product.
- Everyone can read reviews of active products, but never show a customer's email or user ID.
- Only a signed-in customer with a paid order for that product can add a review.
  Enforce this in Supabase, not only on the page.
- Show "Verified buyer" beside each review instead of a name.
- Customers cannot edit a review. The owner can delete a bad one in the Supabase Table Editor.

## Delivery details

Each cash order stores the name, phone, area and address. Only the customer and shop owner can read them.
Two database functions handle cash on delivery, so it needs no Vercel function.

- `place_cod_order` uses the signed-in user, rechecks prices and stock, adds the NPR 100 fee and takes the stock.
  One buyer can have three open cash orders at most.
- `close_cod_order` works for admins only. It marks an order paid, or cancels it and puts the stock back.

## Browser and server

React displays data, keeps the cart and uses Supabase Auth.
Supabase stores rows and images and enforces access rules.
The Vercel function checks the user, prices, stock and Khalti result.
It calls two database functions, `create_order` and `confirm_payment`, so each step saves everything or nothing.
Only the server key can run them.
See [Checkout](features/checkout.md) for the payment sequence.

## Run later

1. Ask the coding tool to set up a React + TypeScript Vite app in a separate empty folder.
2. Bring the app files into your copy without replacing guides, .gitignore or src/features/.
3. Approve needed packages first, then run `npm install` in the shop folder.
4. Configure Tailwind CSS and shadcn/ui using [Style](STYLE.md).
5. Run `npm run dev` and open the local address printed in the terminal.
6. At milestone 4, copy .env.example to .env.local and add the public Supabase values.
7. Restart after changing variables.
8. At milestone 7, use `vercel dev` with the Vercel CLI to run both the app and API.
9. Follow [Deployment](DEPLOY.md) for a public test URL and your domain.
