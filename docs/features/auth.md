# Login

## Goal

Let customers sign in before checkout.

## Screens

Sign-up, email confirmation, login and sign-out

## Data used

Supabase Auth session and the signed-in user’s profiles row

## Rules

Let guests browse and fill a cart.
Ask them to sign in before payment.
Let Supabase Auth handle passwords.
Keep the cart during sign-in and clear private data on sign-out.
The sign-in page says "Welcome! Sign in to pay for bags and see your orders."
In Supabase, keep **Confirm email** on and set the minimum password length to 8.
Add each address you use, such as http://localhost:5173/ and the live site, to the allowed Redirect URLs.
Open the confirmation link in the same browser to be signed in straight away. In another browser, confirm and then sign in.

## Acceptance checklist

- [ ] Sign-in and error messages work at 360px and on desktop.
- [ ] A new account has the customer role.
- [ ] A wrong password shows a useful error without revealing account details.
- [ ] A signed-in customer stays signed in after refresh.
- [ ] After sign-out, private pages require login again.

## Prompt to give the AI

> Read AGENTS.md and plan Supabase email and password login.
> Check the profile trigger and test sign-out before adding admin screens.
