import type { ComponentType } from 'react'
import Chopin from './chopin'

export interface Essay {
  slug: string
  title: string
  date: string
  description: string
  Component: ComponentType
}

// Register a trusted React article here. No inline scripts or HTML from the filesystem.
export const essays: Essay[] = [
  {
    slug: 'how-even-is-chopin',
    title: 'How even is even?',
    date: '2026-12-13',
    description:
      'How evenly do pianists play Chopin’s fast sixteenth notes? Listen in slow motion and compare the timing in 17 competition recordings.',
    Component: Chopin,
  },
]
