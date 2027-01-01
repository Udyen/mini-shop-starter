# Shop decisions

Add one row when you make a choice. Use YYYY-MM-DD for the date.

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-31 | Name the shop Jhola Ghar | Short, local and says what we sell |
| 2026-12-31 | Start with three bags at NPR 800, 1,500 and 2,000 | Close to similar bags sold online in Nepal; prices may change |
| 2026-12-31 | Design for school and college students in the Kathmandu Valley | They are the main buyers |
| 2026-12-31 | Add 1 to 5 star ratings and written reviews after step 7 | Reviews need paid orders to exist first |
| 2026-12-31 | Use teal and light grey with the default fonts | Clean and simple |
| 2026-12-31 | Leave out real payments, delivery outside the Valley, custom bags, discount codes and wishlists | Keep the first version small |
| 2026-12-31 | Build the catalogue with local sample details first | Supabase starts at step 4 |
| 2026-12-31 | Use # addresses for pages, with no routing package | Two screens do not need one yet |
| 2026-12-31 | Set up the database before the phone test and cart | The student chose this order; neither step blocks it |
| 2026-12-31 | Keep the tables and access rules in supabase/schema.sql | One file to review and run again |
| 2026-12-31 | Keep cart product IDs and quantities in sessionStorage | The cart must survive the trip to Khalti; it ends when the tab closes |
| 2026-12-31 | Use Sonner for short "added to cart" messages | Listed in COMPONENTS.md |
| 2026-12-31 | Show the sign-in form in place of a private page | The buyer continues where they were after signing in |
| 2026-12-31 | Clear the cart on sign-out | A shared phone should not show the last person's choices |
| 2026-12-31 | Allow JPG, PNG and WebP photos up to 2 MB | Keeps the shop fast on phone data; the storage bucket enforces it |
| 2026-12-31 | Hide bags instead of deleting them | Old receipts still point to them |
| 2026-12-31 | Do price, stock and payment changes inside two database functions | Two buyers or a page refresh cannot take the stock twice |
| 2026-12-31 | Keep a payment pending unless Khalti clearly says completed, cancelled, expired or refunded | Never guess about money |
| 2026-12-31 | Show "Verified buyer" beside reviews and allow no edits | Simplest choice that keeps names private; the student can change it |
| 2026-12-31 | Save only the public catalogue and its photos for offline use | Accounts, orders and payments must never be cached |
| 2026-12-31 | Leave the optional Capacitor app for later | Finish the web shop first |
| 2027-01-01 | Take cash on delivery only and keep the Khalti code for later | Simpler to start; online payment can return later |
| 2027-01-01 | Charge a flat NPR 100 to deliver in Kathmandu, Lalitpur or Bhaktapur | The student set the fee; delivery stays inside the Valley |
| 2027-01-01 | Take stock when a cash order is placed and return it if cancelled | Two buyers cannot order the last bag |
| 2027-01-01 | Allow three open cash orders per buyer | One account cannot reserve all the stock |
| 2027-01-01 | Redesign the shop after cash on delivery, led by Bellroy with some Dakine | The student prefers these; see DESIGN-NOTES.md |
| 2027-01-01 | Redesign the desktop shop now with teal, orange buttons and a large banner | The student found the old look too plain; replaces the earlier grey look and font choice |
| 2027-01-01 | Always open in light mode | Bag photos look better on white |
| 2027-01-01 | Hide a category until it has a bag | Nobody lands on an empty page |
| 2027-01-01 | Polish the phone layout later | The student asked for desktop first |
| 2027-01-01 | Give each category a sub-brand: Pathshala, Daftar, Ghumgham and Utsav | The student liked the names; they group bags by use and need no database change |
| 2027-01-01 | Price the demo bags at NPR 850, 1,450 and 1,850 and use demo photos | Close to similar bags seen on Daraz Nepal; this is a class demo |
| 2027-01-01 | Give each sub-brand its own page, colour, tagline and Nepali name | The student wanted the sub-brands to stand out |
| 2027-01-02 | Use tall photo tiles and hide Utsav until it has a bag | The student disliked the coloured strips under the photos |
| 2027-01-02 | Drift small, faint, tilted backpacks from the top right to the bottom left behind the home page sections, in straight lines at four speeds, and keep them still for people who ask for less motion | The student asked for it |
| 2027-01-02 | Zoom the bag photo in a small see-through window in the empty space left of the photo, or beside the mouse on narrower screens | The student tried both and did not want it covering the bag |
