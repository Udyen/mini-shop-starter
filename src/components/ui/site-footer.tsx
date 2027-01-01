const link =
  'inline-flex min-h-11 items-center rounded-md underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-hero-foreground'

export function SiteFooter({ deliveryFee }: { deliveryFee: string }) {
  return (
    <footer className="bg-ink text-hero-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div className="flex flex-col gap-2">
          <p className="font-display text-2xl uppercase">Jhola Ghar</p>
          <p>Bags for school, work and every day.</p>
        </div>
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
