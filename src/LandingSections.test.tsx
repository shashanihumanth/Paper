import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.restoreAllMocks()
})

// The route SVG is decorative (aria-hidden), so its presence is read from the
// accessible Poster figure rather than from internal class names. The route is
// the unfilled stroke path, which must carry a non-empty path data string.
function posterHasRoute(poster: HTMLElement): boolean {
  const routePath = poster.querySelector('svg path[fill="none"]')
  const d = routePath?.getAttribute('d')?.trim() ?? ''
  return d.length > 0
}

describe('Landing page sections', () => {
  it('renders how it works as three ordered steps reached from the header', async () => {
    const user = userEvent.setup()
    render(<App />)

    const header = screen.getByRole('banner')
    const navLink = within(header).getByRole('link', { name: /how it works/i })
    expect(navLink).toHaveAttribute('href', '#how-it-works')

    const section = screen.getByRole('region', { name: /how it works/i })
    expect(section).toHaveAttribute('id', 'how-it-works')

    const steps = within(section).getAllByRole('listitem')
    expect(steps).toHaveLength(3)
    expect(steps[0]).toHaveTextContent(/load your route/i)
    expect(steps[0]).toHaveTextContent(/never uploaded or saved/i)
    expect(steps[1]).toHaveTextContent(/race details/i)
    expect(steps[1]).toHaveTextContent(/race stats/i)
    expect(steps[2]).toHaveTextContent(/preview the poster/i)
    expect(steps[2]).toHaveTextContent(/updates live/i)

    await user.click(navLink)
    expect(navLink).toHaveAttribute('href', '#how-it-works')
  })

  it('shows the invented Sample Races in the single Poster composition and links the Recent races strip into the gallery', () => {
    render(<App />)

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: /samples/i })).toHaveAttribute(
      'href',
      '#examples',
    )

    const gallery = screen.getByRole('region', { name: /examples/i })
    expect(gallery).toHaveAttribute('id', 'examples')

    const expected = [
      { name: 'Lantern Bay 10K', id: 'example-lantern-bay-10k' },
      { name: 'Kestrel Point Half', id: 'example-kestrel-point-half' },
      { name: 'Alder Ridge Marathon', id: 'example-alder-ridge-marathon' },
    ]
    const posters = within(gallery).getAllByRole('figure')
    expect(posters).toHaveLength(3)

    expected.forEach((race, index) => {
      const poster = posters[index]
      expect(poster).toHaveAccessibleName(new RegExp(`Sample Poster for ${race.name}`))
      expect(within(poster).getByText(race.name)).toBeInTheDocument()
      expect(posterHasRoute(poster)).toBe(true)
      expect(within(gallery).getAllByText(race.name).length).toBeGreaterThan(0)
      expect(gallery.querySelector(`#${race.id}`)).not.toBeNull()
    })
    expect(within(gallery).getAllByText(/invented sample race/i).length).toBeGreaterThanOrEqual(3)

    const recent = screen.getByRole('region', { name: /recent races/i })
    for (const race of expected) {
      const link = within(recent).getByRole('link', { name: race.name })
      expect(link).toHaveAttribute('href', `#${race.id}`)
    }
  })

  it('states the illustrative offer with sizes, price, shipping, and no checkout', () => {
    render(<App />)

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'Offer' })).toHaveAttribute('href', '#offer')

    const offer = screen.getByRole('region', { name: /offer/i })
    expect(offer).toHaveAttribute('id', 'offer')
    expect(offer).toHaveTextContent(/unframed posters/i)
    expect(within(offer).getByText('18×24 in, 24×36 in, A2')).toBeInTheDocument()
    expect(offer).toHaveTextContent(/from \$55/i)
    expect(offer).toHaveTextContent(/frame not included/i)
    expect(offer).toHaveTextContent(/ships worldwide/i)
    expect(offer).toHaveTextContent(/no checkout/i)

    expect(within(offer).queryByRole('button')).not.toBeInTheDocument()
    expect(within(offer).queryByRole('link')).not.toBeInTheDocument()
  })

  it('answers the FAQ topics without promising a launch date or notifications', async () => {
    const user = userEvent.setup()
    render(<App />)

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '#faq')

    const faq = screen.getByRole('region', { name: /faq/i })
    expect(faq).toHaveAttribute('id', 'faq')

    const questions = [
      /what happens to (my|a) gpx file/i,
      /what counts as a race/i,
      /what input can i use/i,
      /what sizes and shipping/i,
      /can i order a poster/i,
    ]
    const details = Array.from(faq.querySelectorAll('details'))
    expect(details).toHaveLength(5)
    questions.forEach((question, index) => {
      expect(within(details[index]).getByText(question)).toBeInTheDocument()
    })

    expect(faq).toHaveTextContent(/stays in your browser/i)
    expect(faq).toHaveTextContent(/never uploaded, saved, or sent/i)
    expect(faq).toHaveTextContent(/one completed, organized running race/i)
    expect(faq).toHaveTextContent(/gpx file with track or route points/i)
    expect(faq).toHaveTextContent(/18×24 in, 24×36 in, and A2/i)
    expect(faq).toHaveTextContent(/ships worldwide/i)
    expect(faq).toHaveTextContent(/no posters are currently for sale/i)
    expect(faq).toHaveTextContent(/no checkout/i)

    expect(faq.textContent).not.toMatch(
      /launch date|coming soon|notify|we['’]ll email|we will email|hear from us|email you/i,
    )

    const firstSummary = within(details[0]).getByText(questions[0])
    const wasOpen = details[0].hasAttribute('open')
    await user.click(firstSummary)
    expect(details[0].hasAttribute('open')).toBe(!wasOpen)
  })

  it('closes the page with a working demo-only waitlist form that keeps unique labels', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('network unavailable in tests'))
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem')
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open')
    const formSubmitSpy = vi.spyOn(HTMLFormElement.prototype, 'submit')
    const user = userEvent.setup()
    render(<App />)

    const closing = screen.getByRole('region', { name: /join the waitlist/i })
    expect(closing).toHaveAttribute('id', 'closing')

    const email = within(closing).getByLabelText(/email address/i)
    const button = within(closing).getByRole('button', { name: /join the waitlist/i })
    expect(email.id).not.toBe('waitlist-email')
    expect(document.querySelectorAll(`#${email.id}`)).toHaveLength(1)
    expect(email).toHaveAccessibleDescription(/demo only — no email is stored/i)
    expect(within(closing).getByText(/demo only — no email is stored/i)).toBeInTheDocument()

    await user.type(email, 'not-an-email')
    await user.click(button)
    const error = await within(closing).findByRole('alert')
    expect(error).toHaveTextContent(/valid email/i)
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(/valid email/i)

    await user.clear(email)
    await user.type(email, 'runner@example.com')
    await user.click(button)

    const status = await within(closing).findByRole('status')
    expect(status).toHaveTextContent(/no email was sent or stored/i)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(storageSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
    expect(formSubmitSpy).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')

    await user.click(within(closing).getByRole('button', { name: /use a different email/i }))
    expect(within(closing).getByLabelText(/email address/i)).toHaveFocus()
  })

  it('focuses FAQ summaries and operates the closing waitlist from the keyboard', async () => {
    const user = userEvent.setup()
    render(<App />)

    const faq = screen.getByRole('region', { name: /faq/i })
    const details = faq.querySelectorAll('details')[1]
    const summary = details.querySelector('summary') as HTMLElement | null
    expect(summary).not.toBeNull()
    expect(within(details).getByText(/what counts as a race/i)).toBeInTheDocument()
    summary?.focus()
    expect(summary).toHaveFocus()

    const closing = screen.getByRole('region', { name: /join the waitlist/i })
    const email = within(closing).getByLabelText(/email address/i)
    await user.type(email, 'runner@example.com')
    const button = within(closing).getByRole('button', { name: /join the waitlist/i })
    button.focus()
    await user.keyboard('{Enter}')
    expect(await within(closing).findByRole('status')).toHaveTextContent(
      /no email was sent or stored/i,
    )
  })
})
