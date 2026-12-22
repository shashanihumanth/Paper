import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

function getLiveDemo() {
  return screen.getByRole('region', { name: /live demo/i })
}

describe('Live demo', () => {
  it('opens with the invented Sample Race and its live Poster', () => {
    render(<App />)

    const demo = getLiveDemo()
    expect(within(demo).getByLabelText(/runner name/i)).toHaveValue('Maya Chen')
    expect(within(demo).getByLabelText(/race name/i)).toHaveValue('Kestrel Point Half')
    expect(within(demo).getByLabelText(/^date/i)).toHaveValue('18 October 2026')
    expect(within(demo).getByLabelText(/location/i)).toHaveValue('Kestrel Point, WA')
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('184')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('22')

    expect(within(demo).getByRole('button', { name: /miles/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(demo).getByText('Maya Chen')).toBeInTheDocument()
    expect(within(demo).getByText('Kestrel Point Half')).toBeInTheDocument()
    expect(within(demo).getAllByText('18 October 2026').length).toBeGreaterThan(0)
    expect(within(demo).getByText('Kestrel Point, WA')).toBeInTheDocument()
    expect(within(demo).getAllByText('13.1 mi').length).toBeGreaterThan(0)
    expect(within(demo).getAllByText('1:42:08').length).toBeGreaterThan(0)
    expect(within(demo).getByText('7:48/mi')).toBeInTheDocument()
    expect(within(demo).getByText('+412 ft')).toBeInTheDocument()
    expect(within(demo).getByText('184')).toBeInTheDocument()
    expect(within(demo).getByText('22')).toBeInTheDocument()

    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings[0]).toHaveTextContent(/recent races/i)
    expect(headings[1]).toHaveTextContent(/live demo/i)
  })

  it('updates the Poster live as every editable field changes without rewriting other stats', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    await user.clear(within(demo).getByLabelText(/runner name/i))
    await user.type(within(demo).getByLabelText(/runner name/i), 'Avery Lin')
    await user.clear(within(demo).getByLabelText(/race name/i))
    await user.type(within(demo).getByLabelText(/race name/i), 'Harbor Loop 10K')
    await user.clear(within(demo).getByLabelText(/^date/i))
    await user.type(within(demo).getByLabelText(/^date/i), '2 November 2026')
    await user.clear(within(demo).getByLabelText(/location/i))
    await user.type(within(demo).getByLabelText(/location/i), 'Harbor Loop, OR')
    await user.clear(within(demo).getByLabelText(/finish time/i))
    await user.type(within(demo).getByLabelText(/finish time/i), '52:14')
    await user.clear(within(demo).getByLabelText(/^pace/i))
    await user.type(within(demo).getByLabelText(/^pace/i), '8:05')
    await user.clear(within(demo).getByLabelText(/elevation gain/i))
    await user.type(within(demo).getByLabelText(/elevation gain/i), '+220')
    await user.clear(within(demo).getByLabelText(/overall placement/i))
    await user.type(within(demo).getByLabelText(/overall placement/i), '73')
    await user.clear(within(demo).getByLabelText(/age-group placement/i))
    await user.type(within(demo).getByLabelText(/age-group placement/i), '11')

    expect(within(demo).getByText('Avery Lin')).toBeInTheDocument()
    expect(within(demo).getByText('Harbor Loop 10K')).toBeInTheDocument()
    expect(within(demo).getByText('2 November 2026')).toBeInTheDocument()
    expect(within(demo).getByText('Harbor Loop, OR')).toBeInTheDocument()
    expect(within(demo).getAllByText('52:14').length).toBeGreaterThan(0)
    expect(within(demo).getByText('8:05/mi')).toBeInTheDocument()
    expect(within(demo).getByText('+220 ft')).toBeInTheDocument()
    expect(within(demo).getByText('73')).toBeInTheDocument()
    expect(within(demo).getByText('11')).toBeInTheDocument()

    await user.clear(within(demo).getByLabelText(/distance/i))
    await user.type(within(demo).getByLabelText(/distance/i), '6.2')

    expect(within(demo).getAllByText('6.2 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('52:14')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('8:05')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+220')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('73')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('11')
  })

  it('marks required fields, shows inline messages with Poster placeholders, and omits empty optional fields', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const runnerName = within(demo).getByLabelText(/runner name/i)
    const raceName = within(demo).getByLabelText(/race name/i)

    expect(runnerName).toBeRequired()
    expect(raceName).toBeRequired()
    expect(within(demo).getByText('Required fields are marked *')).toBeInTheDocument()

    await user.clear(runnerName)
    const runnerError = within(demo).getByRole('alert')
    expect(runnerError).toHaveTextContent(/runner name is required/i)
    expect(runnerName).toHaveAttribute('aria-invalid', 'true')
    expect(runnerName).toHaveAccessibleDescription(/runner name is required/i)
    const poster = within(demo).getByRole('figure', { name: /live poster preview/i })
    expect(within(poster).getByText('Runner name')).toBeInTheDocument()

    await user.type(runnerName, 'Maya Chen')
    expect(within(demo).queryByText(/runner name is required/i)).not.toBeInTheDocument()
    expect(within(poster).queryByText('Runner name')).not.toBeInTheDocument()

    await user.clear(raceName)
    expect(within(demo).getByRole('alert')).toHaveTextContent(/race name is required/i)
    expect(raceName).toHaveAttribute('aria-invalid', 'true')
    expect(within(poster).getByText('Race name')).toBeInTheDocument()
    await user.type(raceName, 'Kestrel Point Half')

    for (const label of [
      /^date/i,
      /location/i,
      /distance/i,
      /finish time/i,
      /^pace/i,
      /elevation gain/i,
      /overall placement/i,
      /age-group placement/i,
    ]) {
      await user.clear(within(demo).getByLabelText(label))
    }

    for (const removed of [
      '18 October 2026',
      'Kestrel Point, WA',
      '13.1 mi',
      '1:42:08',
      '7:48/mi',
      '+412 ft',
      '184',
      '22',
    ]) {
      expect(within(demo).queryByText(removed)).not.toBeInTheDocument()
    }
    expect(within(demo).getByText('Maya Chen')).toBeInTheDocument()
    expect(within(demo).getByText('Kestrel Point Half')).toBeInTheDocument()
  })

  it('accepts only single whole numbers for placements', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const overall = within(demo).getByLabelText(/overall placement/i)
    await user.clear(overall)
    await user.type(overall, '184.5')

    expect(within(demo).getByRole('alert')).toHaveTextContent(/whole number/i)
    expect(overall).toHaveAttribute('aria-invalid', 'true')
    expect(within(demo).queryByText('184.5')).not.toBeInTheDocument()

    await user.clear(overall)
    await user.type(overall, '7')
    expect(within(demo).queryByText(/whole number/i)).not.toBeInTheDocument()
    expect(within(demo).getByText('7')).toBeInTheDocument()
  })

  it('shows Finish Time canonically, rejects invalid text, and keeps the field editable', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const finishTime = within(demo).getByLabelText(/finish time/i)
    const poster = within(demo).getByRole('figure', { name: /live poster preview/i })

    await user.clear(finishTime)
    await user.type(finishTime, '75:00')
    expect(finishTime).toHaveValue('75:00')
    expect(within(poster).getAllByText('1:15:00').length).toBeGreaterThan(0)
    expect(within(poster).queryAllByText('75:00')).toHaveLength(0)

    await user.clear(finishTime)
    await user.type(finishTime, 'not-a-time')
    const error = within(demo).getByRole('alert')
    expect(error).toHaveTextContent(/h:mm:ss or m:ss/i)
    expect(finishTime).toHaveAttribute('aria-invalid', 'true')
    expect(finishTime).toHaveAccessibleDescription(/h:mm:ss or m:ss/i)
    expect(finishTime).toHaveValue('not-a-time')
    expect(within(poster).queryAllByText('not-a-time')).toHaveLength(0)
    expect(within(poster).queryAllByText('1:15:00')).toHaveLength(0)

    await user.clear(finishTime)
    await user.type(finishTime, '52:5')
    expect(within(demo).queryByRole('alert')).not.toBeInTheDocument()
    expect(finishTime).not.toHaveAttribute('aria-invalid')
    expect(within(poster).getAllByText('52:05').length).toBeGreaterThan(0)
  })

  it('formats a pace over 60 minutes as total minutes and seconds in both units', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const pace = within(demo).getByLabelText(/^pace/i)
    const poster = within(demo).getByRole('figure', { name: /live poster preview/i })

    await user.clear(pace)
    await user.type(pace, '75:00')
    expect(pace).toHaveValue('75:00')
    expect(within(poster).getAllByText('75:00/mi').length).toBeGreaterThan(0)

    await user.click(within(demo).getByRole('button', { name: /kilometres/i }))
    expect(pace).toHaveValue('46:36')
    expect(within(poster).getAllByText('46:36/km').length).toBeGreaterThan(0)

    await user.clear(pace)
    await user.type(pace, '75:00')
    expect(pace).toHaveValue('75:00')
    expect(within(poster).getAllByText('75:00/km').length).toBeGreaterThan(0)

    await user.click(within(demo).getByRole('button', { name: /miles/i }))
    expect(pace).toHaveValue('120:42')
    expect(within(poster).getAllByText('120:42/mi').length).toBeGreaterThan(0)
  })

  it('opens in miles, converts unit-dependent stats, and does not drift across repeated toggles', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const miles = within(demo).getByRole('button', { name: /miles/i })
    const kilometres = within(demo).getByRole('button', { name: /kilometres/i })
    expect(miles).toHaveAttribute('aria-pressed', 'true')

    await user.click(kilometres)

    expect(kilometres).toHaveAttribute('aria-pressed', 'true')
    expect(miles).toHaveAttribute('aria-pressed', 'false')
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('21.1')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('4:51')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+126')
    expect(within(demo).getAllByText('21.1 km').length).toBeGreaterThan(0)
    expect(within(demo).getByText('4:51/km')).toBeInTheDocument()
    expect(within(demo).getByText('+126 m')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('184')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('22')

    for (let cycle = 0; cycle < 4; cycle += 1) {
      await user.click(miles)
      expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
      expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
      expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
      await user.click(kilometres)
      expect(within(demo).getByLabelText(/distance/i)).toHaveValue('21.1')
      expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('4:51')
      expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+126')
    }
  })

  it('restores the Sample Race from the reset control', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    await user.clear(within(demo).getByLabelText(/runner name/i))
    await user.type(within(demo).getByLabelText(/runner name/i), 'Avery Lin')
    await user.clear(within(demo).getByLabelText(/distance/i))
    await user.type(within(demo).getByLabelText(/distance/i), '6.2')
    await user.click(within(demo).getByRole('button', { name: /kilometres/i }))

    await user.click(within(demo).getByRole('button', { name: /reset sample race/i }))

    expect(within(demo).getByRole('button', { name: /miles/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(demo).getByLabelText(/runner name/i)).toHaveValue('Maya Chen')
    expect(within(demo).getByLabelText(/race name/i)).toHaveValue('Kestrel Point Half')
    expect(within(demo).getByLabelText(/^date/i)).toHaveValue('18 October 2026')
    expect(within(demo).getByLabelText(/location/i)).toHaveValue('Kestrel Point, WA')
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('184')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('22')
    expect(within(demo).getByText('Maya Chen')).toBeInTheDocument()
    expect(within(demo).getByText('7:48/mi')).toBeInTheDocument()
    expect(within(demo).queryByText('Avery Lin')).not.toBeInTheDocument()
  })

  it('operates the unit and reset controls from the keyboard', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const kilometres = within(demo).getByRole('button', { name: /kilometres/i })
    kilometres.focus()
    await user.keyboard('{Enter}')

    expect(kilometres).toHaveAttribute('aria-pressed', 'true')
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('21.1')

    const reset = within(demo).getByRole('button', { name: /reset sample race/i })
    reset.focus()
    await user.keyboard('{Enter}')

    expect(within(demo).getByRole('button', { name: /miles/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
  })
})
