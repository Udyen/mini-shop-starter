import type { ReactNode } from 'react'

const promises: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: 'Pay cash on delivery',
    text: 'Pay when your bag arrives.',
    icon: (
      <>
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M6 12h.01M18 12h.01" />
      </>
    ),
  },
  {
    title: 'Delivery across the Valley',
    text: 'Kathmandu, Lalitpur and Bhaktapur.',
    icon: (
      <>
        <path d="M2 5h12v12H2zM14 9h4l4 4v4h-8z" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="18" r="2" />
      </>
    ),
  },
  {
    title: 'Reviews from real buyers',
    text: 'Only people who bought a bag can review it.',
    icon: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.200-.9z" />,
  },
]

export function ShopPromises() {
  return (
    <ul className="grid gap-8 md:grid-cols-3">
      {promises.map(({ title, text, icon }) => (
        <li key={title} className="flex flex-col items-center gap-2 text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-10 text-primary"
          >
            {icon}
          </svg>
          <p className="font-semibold">{title}</p>
          <p className="text-muted-foreground">{text}</p>
        </li>
      ))}
    </ul>
  )
}
