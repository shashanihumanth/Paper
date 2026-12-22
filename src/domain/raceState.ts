import type { PosterRoute } from './poster'

export type UnitSystem = 'mi' | 'km'

export interface QuantityState {
  text: string
  canonical: number | null
}

export interface RaceState {
  runnerName: string
  raceName: string
  date: string
  location: string
  finishTime: string
  overallPlacement: string
  ageGroupPlacement: string
  distance: QuantityState
  pace: QuantityState
  elevation: QuantityState
  route: PosterRoute
}

export const MILES_TO_KILOMETRES = 1.609344
export const FEET_TO_METRES = 0.3048

const DECIMAL_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/

export function parseDecimal(raw: string): number | null {
  const normalized = raw.trim()
  if (!DECIMAL_PATTERN.test(normalized)) return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

function parseNumber(raw: string): number | null {
  return parseDecimal(raw.replace(/,/g, ''))
}

function formatDecimal(value: number, decimals: number): string {
  return String(Number(value.toFixed(decimals)))
}

function distanceIn(miles: number, unit: UnitSystem): number {
  return unit === 'mi' ? miles : miles * MILES_TO_KILOMETRES
}

function paceIn(secondsPerMile: number, unit: UnitSystem): number {
  return unit === 'mi' ? secondsPerMile : secondsPerMile / MILES_TO_KILOMETRES
}

function elevationIn(feet: number, unit: UnitSystem): number {
  return unit === 'mi' ? feet : feet * FEET_TO_METRES
}

export function formatClock(totalSeconds: number): string {
  const whole = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const seconds = whole % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function parseColonClock(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const parts = trimmed.split(':')
  if (parts.length < 2 || parts.length > 3) return null
  if (!parts.every((part) => /^\d+$/.test(part))) return null

  let seconds: number
  if (parts.length === 2) {
    const [minutes, secs] = parts.map(Number)
    if (secs >= 60) return null
    seconds = minutes * 60 + secs
  } else {
    const [hours, minutes, secs] = parts.map(Number)
    if (minutes >= 60 || secs >= 60) return null
    seconds = hours * 3600 + minutes * 60 + secs
  }

  return seconds > 0 ? seconds : null
}

export function parseFinishTimeInput(raw: string): number | null {
  return parseColonClock(raw)
}

function formatPaceSeconds(totalSeconds: number): string {
  const whole = Math.max(0, Math.round(totalSeconds))
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function formatDistanceInput(miles: number, unit: UnitSystem): string {
  return formatDecimal(distanceIn(miles, unit), 1)
}

export function formatDistance(miles: number, unit: UnitSystem): string {
  return `${formatDistanceInput(miles, unit)} ${unit}`
}

export function formatPaceInput(secondsPerMile: number, unit: UnitSystem): string {
  return formatPaceSeconds(paceIn(secondsPerMile, unit))
}

export function formatPace(secondsPerMile: number, unit: UnitSystem): string {
  return `${formatPaceInput(secondsPerMile, unit)}/${unit}`
}

function formatElevationNumber(feet: number, unit: UnitSystem): string {
  const rounded = Math.round(elevationIn(feet, unit))
  const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : ''
  return `${sign}${Math.abs(rounded).toLocaleString('en-US')}`
}

export function formatElevationInput(feet: number, unit: UnitSystem): string {
  return formatElevationNumber(feet, unit)
}

export function formatElevation(feet: number, unit: UnitSystem): string {
  return `${formatElevationNumber(feet, unit)} ${unit === 'mi' ? 'ft' : 'm'}`
}

export function parseDistanceInput(raw: string, unit: UnitSystem): number | null {
  const value = parseNumber(raw)
  if (value === null || value < 0) return null
  return unit === 'mi' ? value : value / MILES_TO_KILOMETRES
}

export function parsePaceInput(raw: string, unit: UnitSystem): number | null {
  const seconds = parseColonClock(raw)
  if (seconds === null) return null
  return unit === 'mi' ? seconds : seconds * MILES_TO_KILOMETRES
}

export function parseElevationInput(raw: string, unit: UnitSystem): number | null {
  const value = parseNumber(raw)
  if (value === null) return null
  return unit === 'mi' ? value : value / FEET_TO_METRES
}

export function parsePlacement(raw: string): string | null {
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const value = Number(trimmed)
  if (!Number.isSafeInteger(value) || value < 1) return null
  return String(value)
}
