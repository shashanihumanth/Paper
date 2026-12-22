import type { PosterRace } from '../domain/poster'

export interface SampleRace extends PosterRace {
  id: string
  summary: string
}

export const LANTERN_BAY_10K: SampleRace = {
  id: 'lantern-bay-10k',
  runnerName: 'Priya Raman',
  raceName: 'Lantern Bay 10K',
  date: '12 April 2026',
  location: 'Lantern Bay, OR',
  distance: '6.2 mi',
  finishTime: '48:21',
  pace: '7:48/mi',
  elevationGain: '+210 ft',
  overallPlacement: '61',
  ageGroupPlacement: '8',
  summary: '10K · 48:21',
  route: {
    viewBox: '0 0 100 70',
    path: 'M14 56 C22 42 22 20 38 16 C51 12 54 30 63 30 C74 30 78 18 88 24 C95 29 86 46 74 50 C61 55 59 65 45 62 C32 59 24 66 14 56 Z',
  },
}

export const KESTREL_POINT_HALF: SampleRace = {
  id: 'kestrel-point-half',
  runnerName: 'Maya Chen',
  raceName: 'Kestrel Point Half',
  date: '18 October 2026',
  location: 'Kestrel Point, WA',
  distance: '13.1 mi',
  finishTime: '1:42:08',
  pace: '7:48/mi',
  elevationGain: '+412 ft',
  overallPlacement: '184',
  ageGroupPlacement: '22',
  summary: 'Half marathon · 1:42:08',
  route: {
    viewBox: '0 0 1020 522',
    path: 'M 160 430 C 120 380 140 312 196 286 C 236 266 236 196 288 164 C 334 136 390 164 420 214 C 448 260 508 276 550 226 C 592 176 650 150 704 186 C 752 220 742 286 788 320 C 834 354 900 332 924 382 C 950 436 904 478 844 480 C 782 482 730 444 678 452 C 624 460 606 506 548 512 C 494 518 450 490 398 492 C 334 494 280 474 226 470 C 192 468 172 452 160 430 Z',
    start: { x: 160, y: 430, radius: 11, dot: 3.5 },
  },
}

export const ALDER_RIDGE_MARATHON: SampleRace = {
  id: 'alder-ridge-marathon',
  runnerName: 'Daniel Okafor',
  raceName: 'Alder Ridge Marathon',
  date: '3 May 2026',
  location: 'Alder Ridge, CO',
  distance: '26.2 mi',
  finishTime: '3:58:44',
  pace: '9:07/mi',
  elevationGain: '+1,840 ft',
  overallPlacement: '412',
  ageGroupPlacement: '47',
  summary: '26.2 mi · 3:58:44',
  route: {
    viewBox: '0 0 100 70',
    path: 'M12 20 C30 10 35 32 50 24 C64 17 66 8 84 16 C98 23 88 42 76 44 C65 46 66 62 51 60 C38 58 42 44 30 43 C16 42 4 33 12 20 Z',
  },
}

export const RECENT_RACES: readonly SampleRace[] = [
  LANTERN_BAY_10K,
  KESTREL_POINT_HALF,
  ALDER_RIDGE_MARATHON,
]
