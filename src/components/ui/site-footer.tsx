const link =
  'inline-flex min-h-11 items-center rounded-md underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-hero-foreground'

type SiteFooterProps = {
  deliveryFee: string
  subBrands: { name: string; href: string }[]
}

export function SiteFooter({ deliveryFee, subBrands }: SiteFooterProps) {
  return (
    <footer className="bg-ink text-hero-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-2 lg:grid-cols-4 md:px-8">
        <div className="flex flex-col gap-2">
          <p className="font-display text-2xl uppercase">Jhola Ghar</p>
          <p>Bags for school, work and every day.</p>
        </div>
        {subBrands.length > 0 && (
          <nav aria-label="Sub-brands in the footer">
            <h2 className="font-semibold">Our sub-brands</h2>
            <ul>
              {subBrands.map(({ name, href }) => (
                <li key={href}>
                  <a href={href} className={link}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label="Footer">
          <h2 className="font-semibold">Shop</h2>
          <ul>
            <li>
              <a href="#/category/all" className={link}>
                All bags
              </a>
            </li>
            <li>
              <a href="#/orders" className={link}>
                My orders
              </a>
            </li>
            <li>
              <a href="#/account" className={link}>
                My account
              </a>
            </li>
          </ul>
        </nav>
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Delivery</h2>
          <p>{deliveryFee} to Kathmandu, Lalitpur or Bhaktapur.</p>
          <p>Pay in cash when your bag arrives.</p>
        </div>
      </div>
    </footer>
  )
}
