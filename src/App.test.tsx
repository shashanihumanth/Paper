import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App', () => {
  it('renders the app shell on the main landmark', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('renders the launch first viewport with the header, hero, sample Poster, and Recent races', () => {
    render(<App />)

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'Paceprint' })).toHaveAttribute(
      'href',
      '#main',
    )
    expect(within(header).getByRole('navigation', { name: 'Sections' })).toBeInTheDocument()
    expect(within(header).getByRole('link', { name: 'Join waitlist' })).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { level: 1, name: /your race, worth framing/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/turn your gps route and race stats/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /recent races/i })).toBeInTheDocument()
    expect(
      screen.getByText('Invented sample races · illustrative posters'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Maya Chen').length).toBeGreaterThan(0)
    expect(screen.getAllByText('+412 ft').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/from \$55/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/demo only — no email is stored/i).length).toBeGreaterThan(0)
    expect(
      within(screen.getByRole('contentinfo')).getByText(
        /paceprint is a concept project; no posters are currently for sale/i,
      ),
    ).toBeInTheDocument()

    for (const raceName of ['Lantern Bay 10K', 'Kestrel Point Half', 'Alder Ridge Marathon']) {
      expect(screen.getAllByText(raceName).length).toBeGreaterThan(0)
    }
  })

  it('shows a validation message when the waitlist email is invalid', async () => {
    const user = userEvent.setup()
    render(<App />)

    const hero = screen.getByRole('region', { name: /your race, worth framing/i })
    const email = within(hero).getByLabelText(/join the waitlist/i)
    await user.type(email, 'not-an-email')
    await user.click(within(hero).getByRole('button', { name: /join the waitlist/i }))

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent(/valid email/i)
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(/valid email/i)
  })

  it('asks for an email when the waitlist is submitted empty', async () => {
    const user = userEvent.setup()
    render(<App />)

    const hero = screen.getByRole('region', { name: /your race, worth framing/i })
    const email = within(hero).getByLabelText(/join the waitlist/i)
    await user.click(within(hero).getByRole('button', { name: /join the waitlist/i }))

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent(/enter your email/i)
    expect(email).toHaveAttribute('aria-invalid', 'true')
  })

  it('accepts a valid email locally, shows success, and never sends or stores it', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('network unavailable in tests'))
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem')
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open')
    const formSubmitSpy = vi.spyOn(HTMLFormElement.prototype, 'submit')
    const user = userEvent.setup()
    render(<App />)

    const hero = screen.getByRole('region', { name: /your race, worth framing/i })
    const email = within(hero).getByLabelText(/join the waitlist/i)
    await user.type(email, 'runner@example.com')
    await user.click(within(hero).getByRole('button', { name: /join the waitlist/i }))

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent(/no email was sent or stored/i)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(storageSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
    expect(formSubmitSpy).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
  })

  it('moves focus to the waitlist form from the header waitlist control', async () => {
    const user = userEvent.setup()
    render(<App />)

    const headerControl = screen.getByRole('link', { name: /join waitlist/i })
    expect(headerControl).toHaveAttribute('href', '#waitlist')

    await user.click(headerControl)

    const hero = screen.getByRole('region', { name: /your race, worth framing/i })
    expect(within(hero).getByLabelText(/join the waitlist/i)).toHaveFocus()
  })

  it('moves focus to the success panel after a valid waitlist submit', async () => {
    const user = userEvent.setup()
    render(<App />)

    const hero = screen.getByRole('region', { name: /your race, worth framing/i })
    const email = within(hero).getByLabelText(/join the waitlist/i)
    await user.type(email, 'runner@example.com')
    const button = within(hero).getByRole('button', { name: /join the waitlist/i })
    button.focus()
    await user.keyboard('{Enter}')

    const status = await screen.findByRole('status')
    expect(status).toHaveFocus()
  })
})
