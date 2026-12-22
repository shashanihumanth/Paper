import { screen, within } from '@testing-library/react'

export function getLiveDemo() {
  return screen.getByRole('region', { name: /live demo/i })
}

export function getLivePoster(demo: HTMLElement) {
  return within(demo).getByRole('figure', { name: /live poster preview/i })
}
