export interface PosterRoute {
  viewBox: string
  path: string
  start?: { x: number; y: number; radius?: number; dot?: number }
}

export interface PosterRace {
  runnerName: string
  raceName: string
  date?: string
  location?: string
  distance?: string
  finishTime?: string
  pace?: string
  elevationGain?: string
  overallPlacement?: string
  ageGroupPlacement?: string
  route: PosterRoute
}

export function describePosterRace(race: PosterRace): string {
  const parts = [`Sample Poster for ${race.raceName}`]
  if (race.runnerName) parts.push(`runner ${race.runnerName}`)
  if (race.date) parts.push(race.date)
  if (race.location) parts.push(race.location)
  if (race.distance) parts.push(race.distance)
  if (race.finishTime) parts.push(`finish time ${race.finishTime}`)
  if (race.pace) parts.push(`pace ${race.pace}`)
  if (race.elevationGain) parts.push(`elevation gain ${race.elevationGain}`)
  if (race.overallPlacement) parts.push(`overall place ${race.overallPlacement}`)
  if (race.ageGroupPlacement) parts.push(`age-group place ${race.ageGroupPlacement}`)
  return parts.join(' · ')
}
