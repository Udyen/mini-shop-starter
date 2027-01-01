# Cart

## Goal

Let buyers change their selection before paying.

## Screens

Cart Sheet and empty cart

## Data used

Product IDs and quantities in React state, plus current catalogue data

## Rules

Combine repeated additions into one line.
Use QuantityStepper for whole numbers from one to available stock.
Provide a separate Remove button.
Calculate the estimated total in paisa.
An empty cart says "Your cart is empty. Add a bag you like and it will wait here."

## Acceptance checklist

- [ ] Quantity, Remove and Close controls work at 360px and on desktop.
- [ ] Adding the same item twice increases its quantity if stock allows.
- [ ] Sold-out items cannot be added.
- [ ] Changing a quantity updates CartSummary immediately.
- [ ] Removing the last item shows the empty state.
- [ ] Closing and reopening the Sheet keeps the items.

## Prompt to give the AI

> Read AGENTS.md and plan a cart Sheet for the catalogue.
> Use React state and stop before checkout.
