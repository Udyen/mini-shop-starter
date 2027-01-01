# Shop style

Jhola Ghar uses teal with orange buttons, large photos and short, heavy headlines.
The shop always opens in light mode so bag photos look their best.
The dark colours are kept for later, but nothing turns them on.

- TODO - Choose a logo or use the shop name as text.

## Colour tokens

A token gives a colour a job.
Define these CSS variables once in src/index.css.
Use :root for light mode and .dark for dark mode.

| Job | shadcn variable | Light | Dark | Tailwind class |
| --- | --- | --- | --- | --- |
| Page | --background | #FFFFFF | #0F172A | bg-background |
| Surface | --card | #FFFFFF | #1E293B | bg-card |
| Text | --foreground | #0F172A | #F8FAFC | text-foreground |
| Primary | --primary | #115E59 | #5EEAD4 | bg-primary |
| Text on primary | --primary-foreground | #FFFFFF | #042F2E | text-primary-foreground |
| Muted fill | --muted | #F1F5F9 | #334155 | bg-muted |
| Muted text | --muted-foreground | #475569 | #CBD5E1 | text-muted-foreground |
| Main button | --accent | #C2410C | #FDBA74 | bg-accent |
| Main button label | --accent-foreground | #FFFFFF | #431407 | text-accent-foreground |
| Banner | --hero | #134E4A | #134E4A | bg-hero |
| Text on banner, tiles and footer | --hero-foreground | #FFFFFF | #FFFFFF | text-hero-foreground |
| Footer and photo shade | --ink | #1C1917 | #0C0A09 | bg-ink |
| Warm section | --warm | #FDF6F0 | #1E293B | bg-warm |
| Pathshala | --brand-pathshala | #3730A3 | #3730A3 | bg-brand-pathshala |
| Daftar | --brand-daftar | #134E4A | #134E4A | bg-brand-daftar |
| Ghumgham | --brand-ghumgham | #9A3412 | #9A3412 | bg-brand-ghumgham |
| Utsav | --brand-utsav | #701A75 | #701A75 | bg-brand-utsav |
| Decorative line | --border | #CBD5E1 | #475569 | border-border |
| Form control edge | --input | #64748B | #94A3B8 | border-input |
| Success text | --success | #166534 | #86EFAC | text-success |
| Error text | --destructive | #991B1B | #FCA5A5 | text-destructive |

Match --card-foreground to --foreground and --ring to --primary.
Keep shadcn's Tailwind mappings and add any missing roles.
For Tailwind 4, map each variable in `@theme inline` like this.

```css
@theme inline {
  --color-success: var(--success);
  --color-card: var(--card);
}
```

## Type and layout

- The shop name, banner and tile titles use font-display (Arial Black or the device's heaviest font) in capitals.
- Other headings and body text use --font-sans (system-ui, sans-serif).
- Start body text at 16px and headings at 24px. Use 18px for product card titles.
- Use 4px for tiny gaps and multiples of 8px for larger spaces.
- Use gap-1, gap-2, gap-4, gap-6 and gap-8 for 4, 8, 16, 24 and 32px.
- Set --radius to 12px for rounded-lg cards and use rounded-md controls.
- Use shadow-sm on cards and shadow-lg on floating panels.

## Shop details

- Show prices as NPR with two decimals, such as NPR 800.00.
- Show ratings as stars in the primary colour with the number beside them, such as "4 out of 5".
- Make each star a labelled button of at least 44 by 44px when choosing a rating.
- Let the category filters wrap on small phones.

## Do

- Design at 360-412px first with one column and bottom navigation.
- At 768px (tablet), try two columns.
- At 1024px (desktop), move navigation to the top and try three columns.
- Keep tap targets at least 44 by 44px.
- Label inputs, describe product images and show a visible keyboard focus ring.
- Check contrast in both themes (4.5 to 1 for body text, 3 to 1 for large text).

## Don't

- Don't use raw colour codes or palette classes in components.
- Don't rely on colour alone to explain stock or errors.
- Don't hide actions behind hover or force sideways scrolling.
