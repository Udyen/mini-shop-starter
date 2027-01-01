import type { Category } from '../types'

export type SubBrand = {
  name: string
  /** The name in Nepali script. */
  nepali: string
  meaning: string
  tagline: string
  story: string
  /** What the sub-brand sells, such as "school bags". */
  bags: string
  /** Background class for its own colour. White text is readable on all four. */
  fill: string
}

/** Each category is sold under its own Jhola Ghar sub-brand. */
export const subBrands: Record<Category, SubBrand> = {
  school: {
    name: 'Pathshala',
    nepali: 'पाठशाला',
    meaning: 'School',
    tagline: 'First bell to last bus.',
    story: 'Backpacks with room for books, lunch and everything you forgot to take out yesterday.',
    bags: 'school bags',
    fill: 'bg-brand-pathshala',
  },
  work: {
    name: 'Daftar',
    nepali: 'दफ्तर',
    meaning: 'Office',
    tagline: 'Ready for the meeting.',
    story: 'Neat bags that carry your laptop and papers from the morning ride to the last email.',
    bags: 'work bags',
    fill: 'bg-brand-daftar',
  },
  party: {
    name: 'Utsav',
    nepali: 'उत्सव',
    meaning: 'Celebration',
    tagline: 'Dressed for the evening.',
    story: 'Small bags for weddings, festivals and nights out.',
    bags: 'party bags',
    fill: 'bg-brand-utsav',
  },
  casual: {
    name: 'Ghumgham',
    nepali: 'घुमघाम',
    meaning: 'Outings',
    tagline: 'Grab it and go.',
    story: 'Light, bright bags for shopping, coffee and wandering around the Valley.',
    bags: 'casual bags',
    fill: 'bg-brand-ghumgham',
  },
}

/** The full name, such as "Jhola Ghar Pathshala". */
export function subBrandName(category: Category) {
  return `Jhola Ghar ${subBrands[category].name}`
}
