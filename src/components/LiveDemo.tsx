import { useRef, useState, type ChangeEvent } from 'react'
import Poster from './Poster'
import Section, { SectionHead } from './Section'
import { KESTREL_POINT_HALF } from '../data/sampleRaces'
import {
  formatClock,
  formatDistance,
  formatDistanceInput,
  formatElevation,
  formatElevationInput,
  formatPace,
  formatPaceInput,
  parseDistanceInput,
  parseElevationInput,
  parseFinishTimeInput,
  parsePaceInput,
  parsePlacement,
  type QuantityState,
  type RaceState,
  type UnitSystem,
} from '../domain/raceState'
import { parseGpx, type GpxError } from '../domain/gpx'
import { describePosterRace, type PosterRace } from '../domain/poster'
import './LiveDemo.css'

function createSampleState(unit: UnitSystem = 'mi'): RaceState {
  const sample = KESTREL_POINT_HALF
  const distance = parseDistanceInput(sample.distance?.replace(/\s*mi$/, '') ?? '', 'mi')
  const pace = parsePaceInput(sample.pace?.replace(/\/mi$/, '') ?? '', 'mi')
  const elevation = parseElevationInput(sample.elevationGain?.replace(/\s*ft$/, '') ?? '', 'mi')

  return {
    runnerName: sample.runnerName,
    raceName: sample.raceName,
    date: sample.date ?? '',
    location: sample.location ?? '',
    finishTime: sample.finishTime ?? '',
    overallPlacement: sample.overallPlacement ?? '',
    ageGroupPlacement: sample.ageGroupPlacement ?? '',
    distance: {
      canonical: distance,
      text: distance === null ? '' : formatDistanceInput(distance, unit),
    },
    pace: {
      canonical: pace,
      text: pace === null ? '' : formatPaceInput(pace, unit),
    },
    elevation: {
      canonical: elevation,
      text: elevation === null ? '' : formatElevationInput(elevation, unit),
    },
    route: sample.route,
  }
}

function quantityFrom(
  canonical: number | null,
  unit: UnitSystem,
  format: (canonical: number, unit: UnitSystem) => string,
): QuantityState {
  if (canonical === null) return { canonical: null, text: '' }
  return { canonical, text: format(canonical, unit) }
}

function gpxErrorMessage(error: GpxError): string {
  switch (error) {
    case 'routeless':
      return 'That GPX file has no route points to draw. Choose a file with a track or route.'
    case 'malformed':
      return 'That GPX file could not be read as a valid GPX route. Check the file and try again.'
  }
}

export default function LiveDemo() {
  const [unit, setUnit] = useState<UnitSystem>('mi')
  const [race, setRace] = useState<RaceState>(() => createSampleState('mi'))
  const [routeLabel, setRouteLabel] = useState('Sample Race route')
  const [gpxError, setGpxError] = useState<string | null>(null)
  const gpxInputRef = useRef<HTMLInputElement>(null)
  const gpxRequestRef = useRef(0)

  function updateField<Key extends keyof RaceState>(
    key: Key,
    value: RaceState[Key],
  ) {
    setRace((current) => ({ ...current, [key]: value }))
  }

  function updateQuantity(key: 'distance' | 'pace' | 'elevation', quantity: QuantityState) {
    setRace((current) => ({ ...current, [key]: quantity }))
  }

  function switchUnit(nextUnit: UnitSystem) {
    if (nextUnit === unit) return
    setUnit(nextUnit)
    setRace((current) => ({
      ...current,
      distance: quantityFrom(current.distance.canonical, nextUnit, formatDistanceInput),
      pace: quantityFrom(current.pace.canonical, nextUnit, formatPaceInput),
      elevation: quantityFrom(current.elevation.canonical, nextUnit, formatElevationInput),
    }))
  }

  function resetSampleRace() {
    gpxRequestRef.current += 1
    setUnit('mi')
    setRace(createSampleState('mi'))
    setRouteLabel('Sample Race route')
    setGpxError(null)
    if (gpxInputRef.current) gpxInputRef.current.value = ''
  }

  async function handleGpxFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    const requestId = gpxRequestRef.current + 1
    gpxRequestRef.current = requestId
    setGpxError(null)

    let text: string
    try {
      text = await file.text()
    } catch {
      if (requestId !== gpxRequestRef.current) return
      setGpxError('That GPX file could not be read. Try choosing it again.')
      input.value = ''
      return
    }
    if (requestId !== gpxRequestRef.current) return
    input.value = ''

    const result = parseGpx(text)
    if (!result.ok) {
      setGpxError(gpxErrorMessage(result.error))
      return
    }

    const derived = result.race
    setRace((current) => ({
      ...current,
      finishTime: derived.finishTime ?? '',
      distance: quantityFrom(derived.distanceMiles, unit, formatDistanceInput),
      pace: quantityFrom(derived.paceSecondsPerMile, unit, formatPaceInput),
      elevation: quantityFrom(derived.elevationGainFeet, unit, formatElevationInput),
      route: derived.route,
    }))
    setRouteLabel(`Imported route · ${file.name}`)
  }

  const runnerError = race.runnerName.trim() === '' ? 'Runner name is required.' : null
  const raceNameError = race.raceName.trim() === '' ? 'Race name is required.' : null
  const overallPlacementInvalid =
    race.overallPlacement.trim() !== '' && parsePlacement(race.overallPlacement) === null
  const ageGroupPlacementInvalid =
    race.ageGroupPlacement.trim() !== '' && parsePlacement(race.ageGroupPlacement) === null
  const finishTimeSeconds = parseFinishTimeInput(race.finishTime)
  const finishTimeInvalid = race.finishTime.trim() !== '' && finishTimeSeconds === null

  const posterRace: PosterRace = {
    runnerName: race.runnerName.trim(),
    raceName: race.raceName.trim(),
    date: race.date.trim() || undefined,
    location: race.location.trim() || undefined,
    distance:
      race.distance.canonical === null
        ? undefined
        : formatDistance(race.distance.canonical, unit),
    finishTime: finishTimeSeconds === null ? undefined : formatClock(finishTimeSeconds),
    pace: race.pace.canonical === null ? undefined : formatPace(race.pace.canonical, unit),
    elevationGain:
      race.elevation.canonical === null
        ? undefined
        : formatElevation(race.elevation.canonical, unit),
    overallPlacement: parsePlacement(race.overallPlacement) ?? undefined,
    ageGroupPlacement: parsePlacement(race.ageGroupPlacement) ?? undefined,
    route: race.route,
  }

  return (
    <Section id="demo" labelledBy="demo-title" className="demo">
      <SectionHead
        id="demo-title"
        title="Live demo"
        note="Invented Sample Race · live Poster preview"
      />
      <div className="demo__body">
        <form
          className="demo__form"
          aria-label="Sample Race editor"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          <p className="demo__hint">Required fields are marked *</p>

          <fieldset className="demo__group">
            <legend className="demo__legend">Race details</legend>
            <div className="demo__grid">
              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-runner-name">
                  Runner name
                  <span className="demo__required" aria-hidden="true">
                    {' '}
                    *
                  </span>
                </label>
                <input
                  id="demo-runner-name"
                  className="demo__input"
                  type="text"
                  value={race.runnerName}
                  required
                  onChange={(event) => updateField('runnerName', event.target.value)}
                  aria-invalid={runnerError ? true : undefined}
                  aria-describedby={runnerError ? 'demo-runner-name-error' : undefined}
                />
                {runnerError ? (
                  <p id="demo-runner-name-error" className="demo__error" role="alert">
                    {runnerError}
                  </p>
                ) : null}
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-race-name">
                  Race name
                  <span className="demo__required" aria-hidden="true">
                    {' '}
                    *
                  </span>
                </label>
                <input
                  id="demo-race-name"
                  className="demo__input"
                  type="text"
                  value={race.raceName}
                  required
                  onChange={(event) => updateField('raceName', event.target.value)}
                  aria-invalid={raceNameError ? true : undefined}
                  aria-describedby={raceNameError ? 'demo-race-name-error' : undefined}
                />
                {raceNameError ? (
                  <p id="demo-race-name-error" className="demo__error" role="alert">
                    {raceNameError}
                  </p>
                ) : null}
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-date">
                  Date
                </label>
                <input
                  id="demo-date"
                  className="demo__input"
                  type="text"
                  value={race.date}
                  onChange={(event) => updateField('date', event.target.value)}
                />
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-location">
                  Location
                </label>
                <input
                  id="demo-location"
                  className="demo__input"
                  type="text"
                  value={race.location}
                  onChange={(event) => updateField('location', event.target.value)}
                />
              </div>

              <div className="demo__field demo__field--wide">
                <span className="demo__label">
                  Route
                  <span className="demo__required" aria-hidden="true">
                    {' '}
                    *
                  </span>
                </span>
                <span className="demo__route-value">{routeLabel}</span>
              </div>

              <div className="demo__field demo__field--wide">
                <label className="demo__label" htmlFor="demo-gpx-file">
                  Upload GPX file
                </label>
                <input
                  id="demo-gpx-file"
                  ref={gpxInputRef}
                  className="demo__file"
                  type="file"
                  accept=".gpx,application/gpx+xml,application/xml,text/xml"
                  onChange={handleGpxFileChange}
                  aria-invalid={gpxError ? true : undefined}
                  aria-describedby={
                    gpxError ? 'demo-gpx-note demo-gpx-error' : 'demo-gpx-note'
                  }
                />
                <p id="demo-gpx-note" className="demo__hint">
                  Your GPX file stays in your browser — it is never uploaded or saved.
                </p>
                {gpxError ? (
                  <p id="demo-gpx-error" className="demo__error" role="alert">
                    {gpxError}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          <fieldset className="demo__group">
            <legend className="demo__legend">Race Stats</legend>
            <div className="demo__units-row">
              <span className="demo__units-label" id="demo-units-label">
                Units
              </span>
              <div
                className="demo__units"
                role="group"
                aria-labelledby="demo-units-label"
              >
                <button
                  type="button"
                  className="demo__unit"
                  aria-pressed={unit === 'mi'}
                  onClick={() => switchUnit('mi')}
                >
                  Miles
                </button>
                <button
                  type="button"
                  className="demo__unit"
                  aria-pressed={unit === 'km'}
                  onClick={() => switchUnit('km')}
                >
                  Kilometres
                </button>
              </div>
            </div>

            <div className="demo__grid">
              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-distance">
                  Distance ({unit})
                </label>
                <input
                  id="demo-distance"
                  className="demo__input"
                  type="text"
                  inputMode="decimal"
                  value={race.distance.text}
                  onChange={(event) =>
                    updateQuantity('distance', {
                      text: event.target.value,
                      canonical: parseDistanceInput(event.target.value, unit),
                    })
                  }
                />
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-finish-time">
                  Finish time
                </label>
                <input
                  id="demo-finish-time"
                  className="demo__input"
                  type="text"
                  value={race.finishTime}
                  onChange={(event) => updateField('finishTime', event.target.value)}
                  aria-invalid={finishTimeInvalid ? true : undefined}
                  aria-describedby={finishTimeInvalid ? 'demo-finish-time-error' : undefined}
                />
                {finishTimeInvalid ? (
                  <p id="demo-finish-time-error" className="demo__error" role="alert">
                    Finish time must be in H:MM:SS or M:SS format.
                  </p>
                ) : null}
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-pace">
                  Pace (per {unit})
                </label>
                <input
                  id="demo-pace"
                  className="demo__input"
                  type="text"
                  inputMode="numeric"
                  placeholder="7:48"
                  value={race.pace.text}
                  onChange={(event) =>
                    updateQuantity('pace', {
                      text: event.target.value,
                      canonical: parsePaceInput(event.target.value, unit),
                    })
                  }
                />
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-elevation">
                  Elevation gain ({unit === 'mi' ? 'ft' : 'm'})
                </label>
                <input
                  id="demo-elevation"
                  className="demo__input"
                  type="text"
                  inputMode="decimal"
                  value={race.elevation.text}
                  onChange={(event) =>
                    updateQuantity('elevation', {
                      text: event.target.value,
                      canonical: parseElevationInput(event.target.value, unit),
                    })
                  }
                />
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-overall-place">
                  Overall placement
                </label>
                <input
                  id="demo-overall-place"
                  className="demo__input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={race.overallPlacement}
                  onChange={(event) => updateField('overallPlacement', event.target.value)}
                  aria-invalid={overallPlacementInvalid ? true : undefined}
                  aria-describedby={
                    overallPlacementInvalid ? 'demo-overall-place-error' : undefined
                  }
                />
                {overallPlacementInvalid ? (
                  <p id="demo-overall-place-error" className="demo__error" role="alert">
                    Overall placement must be a whole number.
                  </p>
                ) : null}
              </div>

              <div className="demo__field">
                <label className="demo__label" htmlFor="demo-age-group-place">
                  Age-group placement
                </label>
                <input
                  id="demo-age-group-place"
                  className="demo__input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={race.ageGroupPlacement}
                  onChange={(event) => updateField('ageGroupPlacement', event.target.value)}
                  aria-invalid={ageGroupPlacementInvalid ? true : undefined}
                  aria-describedby={
                    ageGroupPlacementInvalid ? 'demo-age-group-place-error' : undefined
                  }
                />
                {ageGroupPlacementInvalid ? (
                  <p id="demo-age-group-place-error" className="demo__error" role="alert">
                    Age-group placement must be a whole number.
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          <div className="demo__actions">
            <button type="button" className="demo__reset" onClick={resetSampleRace}>
              Reset Sample Race
            </button>
            <p className="demo__note">Preview only — edits are not saved or downloaded.</p>
          </div>
        </form>

        <figure className="demo__preview">
          <div className="wall">
            <div className="wall__shadow" aria-hidden="true" />
            <div className="frame">
              <Poster race={posterRace} label="Live Poster preview" />
            </div>
          </div>
          <figcaption className="visually-hidden">
            {describePosterRace(posterRace)}
          </figcaption>
        </figure>
      </div>
    </Section>
  )
}
