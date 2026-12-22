import { render, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { getLiveDemo, getLivePoster } from './test/queries'
import denseGpx from './test/fixtures/gpx/dense.gpx?raw'
import incompleteGpx from './test/fixtures/gpx/incomplete.gpx?raw'
import malformedGpx from './test/fixtures/gpx/malformed.gpx?raw'
import multiRouteGpx from './test/fixtures/gpx/multi-route.gpx?raw'
import multiTrackGpx from './test/fixtures/gpx/multi-track.gpx?raw'
import routelessGpx from './test/fixtures/gpx/routeless.gpx?raw'
import trackOnePointRouteGpx from './test/fixtures/gpx/track-one-point-route.gpx?raw'
import validGpx from './test/fixtures/gpx/valid.gpx?raw'

afterEach(() => {
  vi.restoreAllMocks()
})

function gpxFile(name: string, content: string) {
  return new File([content], name, { type: 'application/gpx+xml' })
}

// The route SVG is decorative (aria-hidden), so geometry is read from the
// accessible Poster figure rather than from its internal class names. The path
// is the unfilled stroke; the start marker is the last circle drawn.
function posterRoutePath(poster: HTMLElement): string {
  return poster.querySelector('svg path[fill="none"]')?.getAttribute('d') ?? ''
}

function posterRouteSvg(poster: HTMLElement): Element | null {
  return poster.querySelector('svg')
}

function posterStartDot(poster: HTMLElement): Element | null {
  const circles = poster.querySelectorAll('svg circle')
  return circles[circles.length - 1] ?? null
}

function routePathPoints(path: string) {
  return [...path.matchAll(/[ML] (-?[\d.]+) (-?[\d.]+)/g)].map((match) => ({
    x: Number(match[1]),
    y: Number(match[2]),
  }))
}

describe('Live demo GPX upload', () => {
  it('labels the GPX upload control and says the file stays in the browser', () => {
    render(<App />)

    const demo = getLiveDemo()
    const input = within(demo).getByLabelText(/upload gpx file/i)

    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAccessibleDescription(/stays in your browser/i)
    expect(input).toHaveAccessibleDescription(/never uploaded or saved/i)
    expect(
      within(demo).getByText(/stays in your browser — it is never uploaded or saved/i),
    ).toBeInTheDocument()
  })

  it('replaces the Route and derives stats from a valid GPX file while keeping runner and placement fields', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('network unavailable in tests'))
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem')
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open')
    const formSubmitSpy = vi.spyOn(HTMLFormElement.prototype, 'submit')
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
    await user.clear(within(demo).getByLabelText(/overall placement/i))
    await user.type(within(demo).getByLabelText(/overall placement/i), '73')
    await user.clear(within(demo).getByLabelText(/age-group placement/i))
    await user.type(within(demo).getByLabelText(/age-group placement/i), '11')

    const poster = getLivePoster(demo)
    const samplePath = posterRoutePath(poster)
    expect(samplePath).toMatch(/^M 160 430 C/)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('valid.gpx', validGpx),
    )

    expect(await within(demo).findByText('Imported route · valid.gpx')).toBeInTheDocument()
    expect(within(poster).getAllByText('2.3 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('2.3')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('30:00')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('12:58')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+98')
    expect(within(demo).getByText('12:58/mi')).toBeInTheDocument()
    expect(within(demo).getByText('+98 ft')).toBeInTheDocument()

    const importedPath = posterRoutePath(poster)
    expect(importedPath).not.toBe(samplePath)
    expect(importedPath).toMatch(/^M [\d.]+ [\d.]+ L/)
    const points = routePathPoints(importedPath ?? '')
    expect(points).toHaveLength(5)
    expect(points[0].x).toBeLessThan(points[1].x)
    expect(points[1].y).toBe(points[0].y)
    expect(points[2].y).toBeLessThan(points[1].y)
    const spanX = Math.max(...points.map((point) => point.x)) - Math.min(...points.map((point) => point.x))
    const spanY = Math.max(...points.map((point) => point.y)) - Math.min(...points.map((point) => point.y))
    expect(spanX / spanY).toBeCloseTo(Math.cos((47.605 * Math.PI) / 180), 2)
    const viewBox = posterRouteSvg(poster)?.getAttribute('viewBox')?.split(' ').map(Number)
    expect(viewBox).toEqual([0, 0, 700, 1000])
    expect(Math.min(...points.map((point) => point.x))).toBe(40)
    expect(Math.max(...points.map((point) => point.x))).toBe(660.3)
    expect(Math.min(...points.map((point) => point.y))).toBe(40)
    expect(Math.max(...points.map((point) => point.y))).toBe(960)

    expect(within(demo).getByLabelText(/runner name/i)).toHaveValue('Avery Lin')
    expect(within(demo).getByLabelText(/race name/i)).toHaveValue('Harbor Loop 10K')
    expect(within(demo).getByLabelText(/^date/i)).toHaveValue('2 November 2026')
    expect(within(demo).getByLabelText(/location/i)).toHaveValue('Harbor Loop, OR')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('73')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('11')
    expect(within(demo).getByText('Avery Lin')).toBeInTheDocument()
    expect(within(demo).getByText('Harbor Loop 10K')).toBeInTheDocument()
    expect(within(demo).queryByText('184')).not.toBeInTheDocument()
    expect(within(demo).queryByText('22')).not.toBeInTheDocument()

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(storageSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
    expect(formSubmitSpy).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
  })

  it('uses only the first track when a GPX file has multiple tracks and a route', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('multi-track.gpx', multiTrackGpx),
    )

    expect(await within(demo).findByText('Imported route · multi-track.gpx')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('1.2')
    expect(within(demo).getAllByText('1.2 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('8:00')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('6:55')
    expect(within(demo).getByText('6:55/mi')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+33')
    expect(within(demo).getByText('+33 ft')).toBeInTheDocument()
    expect(posterRoutePath(poster).match(/[ML]/g) ?? []).toHaveLength(3)
  })

  it('uses only the first route when a GPX file has no track and multiple routes', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('multi-route.gpx', multiRouteGpx),
    )

    expect(await within(demo).findByText('Imported route · multi-route.gpx')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('0.8')
    expect(within(demo).getAllByText('0.8 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+33')
    expect(within(demo).getByText('+33 ft')).toBeInTheDocument()
    expect(posterRoutePath(poster).match(/[ML]/g) ?? []).toHaveLength(3)
  })

  it('falls back to the first route when the first track has fewer than two valid points', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('track-one-point-route.gpx', trackOnePointRouteGpx),
    )

    expect(
      await within(demo).findByText('Imported route · track-one-point-route.gpx'),
    ).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('0.8')
    expect(within(demo).getAllByText('0.8 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+33')
    expect(within(demo).getByText('+33 ft')).toBeInTheDocument()
    expect(posterRoutePath(poster).match(/[ML]/g) ?? []).toHaveLength(3)
  })

  it('clears route-derived stats that an incomplete GPX file cannot supply', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)
    const samplePath = posterRoutePath(poster)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('incomplete.gpx', incompleteGpx),
    )

    expect(await within(demo).findByText('Imported route · incomplete.gpx')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('1.6')
    expect(within(demo).getAllByText('1.6 mi').length).toBeGreaterThan(0)
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('')
    expect(within(demo).queryByText('1:42:08')).not.toBeInTheDocument()
    expect(within(demo).queryByText('7:48/mi')).not.toBeInTheDocument()
    expect(within(demo).queryByText('+412 ft')).not.toBeInTheDocument()
    expect(posterRoutePath(poster)).not.toBe(samplePath)

    expect(within(demo).getByLabelText(/runner name/i)).toHaveValue('Maya Chen')
    expect(within(demo).getByLabelText(/race name/i)).toHaveValue('Kestrel Point Half')
    expect(within(demo).getByLabelText(/^date/i)).toHaveValue('18 October 2026')
    expect(within(demo).getByLabelText(/location/i)).toHaveValue('Kestrel Point, WA')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('184')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('22')
  })

  it('shows an inline error for a malformed GPX file and leaves the current Race unchanged', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)
    const samplePath = posterRoutePath(poster)
    const input = within(demo).getByLabelText(/upload gpx file/i)

    await user.upload(input, gpxFile('malformed.gpx', malformedGpx))

    const error = await within(demo).findByRole('alert')
    expect(error).toHaveTextContent(/could not be read as a valid gpx route/i)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(/could not be read as a valid gpx route/i)
    expect(input).toHaveAccessibleDescription(/stays in your browser/i)
    expect(within(demo).getByText('Sample Race route')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
    expect(within(demo).getByLabelText(/runner name/i)).toHaveValue('Maya Chen')
    expect(within(demo).getByLabelText(/overall placement/i)).toHaveValue('184')
    expect(within(demo).getByLabelText(/age-group placement/i)).toHaveValue('22')
    expect(posterRoutePath(poster)).toBe(samplePath)
  })

  it('shows an inline error for a routeless GPX file and leaves the current Race unchanged', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)
    const samplePath = posterRoutePath(poster)
    const input = within(demo).getByLabelText(/upload gpx file/i)

    await user.upload(input, gpxFile('routeless.gpx', routelessGpx))

    const error = await within(demo).findByRole('alert')
    expect(error).toHaveTextContent(/no route points to draw/i)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(/no route points to draw/i)
    expect(within(demo).getByText('Sample Race route')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
    expect(posterRoutePath(poster)).toBe(samplePath)
  })

  it('shows an inline error for an unreadable file and clears the error after a valid import', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const input = within(demo).getByLabelText(/upload gpx file/i)
    const unreadable = gpxFile('unreadable.gpx', validGpx)
    Object.defineProperty(unreadable, 'text', {
      value: () => Promise.reject(new Error('file read failed')),
    })

    await user.upload(input, unreadable)

    expect(await within(demo).findByRole('alert')).toHaveTextContent(/could not be read/i)
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByText('Sample Race route')).toBeInTheDocument()

    await user.upload(input, gpxFile('valid.gpx', validGpx))

    expect(await within(demo).findByText('Imported route · valid.gpx')).toBeInTheDocument()
    expect(within(demo).queryByRole('alert')).not.toBeInTheDocument()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('restores the Sample Race and its route from the reset control after an import', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    const poster = getLivePoster(demo)
    const samplePath = posterRoutePath(poster)

    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('valid.gpx', validGpx),
    )
    expect(await within(demo).findByText('Imported route · valid.gpx')).toBeInTheDocument()

    await user.click(within(demo).getByRole('button', { name: /reset sample race/i }))

    expect(within(demo).getByText('Sample Race route')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('13.1')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('1:42:08')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('7:48')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+412')
    expect(posterRoutePath(poster)).toBe(samplePath)
  })

  it('converts derived stats with the unit switch without drifting', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('valid.gpx', validGpx),
    )
    expect(await within(demo).findByText('Imported route · valid.gpx')).toBeInTheDocument()

    await user.click(within(demo).getByRole('button', { name: /kilometres/i }))
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('3.7')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('8:03')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+30')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('30:00')
    expect(within(demo).getAllByText('3.7 km').length).toBeGreaterThan(0)
    expect(within(demo).getByText('8:03/km')).toBeInTheDocument()
    expect(within(demo).getByText('+30 m')).toBeInTheDocument()

    await user.click(within(demo).getByRole('button', { name: /miles/i }))
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('2.3')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('12:58')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('+98')
  })

  it('keeps a dense GPX route legible, bounded, centred, and oriented like the recording', async () => {
    const user = userEvent.setup()
    render(<App />)

    const demo = getLiveDemo()
    await user.upload(
      within(demo).getByLabelText(/upload gpx file/i),
      gpxFile('dense.gpx', denseGpx),
    )

    expect(await within(demo).findByText('Imported route · dense.gpx')).toBeInTheDocument()
    expect(within(demo).getByLabelText(/distance/i)).toHaveValue('4.7')
    expect(within(demo).getByLabelText(/finish time/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/^pace/i)).toHaveValue('')
    expect(within(demo).getByLabelText(/elevation gain/i)).toHaveValue('')

    const poster = getLivePoster(demo)
    const path = posterRoutePath(poster)
    const commands = path.match(/[ML]/g) ?? []
    expect(commands.length).toBeGreaterThan(20)
    expect(commands.length).toBeLessThanOrEqual(600)

    const svg = posterRouteSvg(poster)
    const viewBox = svg?.getAttribute('viewBox')?.split(' ').map(Number) ?? []
    expect(viewBox).toHaveLength(4)
    const [, , width, height] = viewBox
    expect(width / height).toBeCloseTo(1.16, 1)

    const points = routePathPoints(path)
    const xs = points.map((point) => point.x)
    const ys = points.map((point) => point.y)
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(38)
    expect(Math.max(...xs)).toBeLessThanOrEqual(width - 38)
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(38)
    expect(Math.max(...ys)).toBeLessThanOrEqual(height - 38)
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan((width - 80) * 0.95)
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan((height - 80) * 0.95)

    expect(points[0].x).toBeGreaterThan(Math.max(...xs) - 1)
    expect(Math.min(...ys)).toBeLessThan(points[0].y - 100)
    const startDot = posterStartDot(poster)
    expect(Number(startDot?.getAttribute('cx'))).toBeCloseTo(points[0].x, 0)
    expect(Number(startDot?.getAttribute('cy'))).toBeCloseTo(points[0].y, 0)
  })
})
