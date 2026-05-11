import type { DeathCategory } from '../types'

export const DEATH_CATEGORY_LABELS: Record<DeathCategory, string> = {
  BAD_MECHANICS: 'Bad mechanics',
  BAD_POSITIONING: 'Bad positioning',
  LACK_OF_INFORMATION: 'Lack of information',
  PANIC_OR_MENTAL_ERROR: 'Panic / mental error',
  BAD_AIM_POSITIONING: 'Bad aim / crosshair',
  UNSAFE_UTILITY_USAGE: 'Unsafe utility usage',
  OVEREXPOSURE: 'Overexposure',
  POOR_TIMING: 'Poor timing',
  ISOLATED_FIGHT: 'Isolated fight',
  TEAMPLAY_ERROR: 'Teamplay error',
  OTHER: 'Other',
}

export const DEATH_CATEGORIES: DeathCategory[] = [
  'BAD_POSITIONING', 'OVEREXPOSURE', 'LACK_OF_INFORMATION',
  'PANIC_OR_MENTAL_ERROR', 'BAD_AIM_POSITIONING', 'UNSAFE_UTILITY_USAGE',
  'BAD_MECHANICS', 'POOR_TIMING', 'ISOLATED_FIGHT', 'TEAMPLAY_ERROR',
]

export const MAPS = [
  'Haven', 'Bind', 'Split', 'Ascent', 'Icebox',
  'Breeze', 'Fracture', 'Pearl', 'Lotus', 'Sunset', 'Abyss',
]

export const AGENTS = [
  'Sova', 'Jett', 'Reyna', 'Phoenix', 'Sage', 'Omen', 'Brimstone',
  'Viper', 'Cypher', 'Killjoy', 'Breach', 'Skye', 'KAY/O', 'Fade',
  'Neon', 'Yoru', 'Chamber', 'Harbor', 'Gekko', 'Deadlock', 'Iso',
  'Clove', 'Vyse',
]

export const ROLES = ['Duelist', 'Initiator', 'Controller', 'Sentinel']

export const RANKS = [
  'Iron', 'Bronze', 'Silver', 'Gold', 'Platinum',
  'Diamond', 'Ascendant', 'Immortal', 'Radiant',
]

export const CHART_COLORS = {
  red: '#E24B4A',
  redLight: '#F09595',
  green: '#639922',
  blue: '#378ADD',
  amber: '#BA7517',
  purple: '#7F77DD',
  gray: '#888780',
  teal: '#1D9E75',
}

export const DEATH_COLORS: Partial<Record<DeathCategory, string>> = {
  BAD_POSITIONING: '#E24B4A',
  OVEREXPOSURE: '#D85A30',
  LACK_OF_INFORMATION: '#BA7517',
  PANIC_OR_MENTAL_ERROR: '#D4537E',
  BAD_AIM_POSITIONING: '#7F77DD',
  UNSAFE_UTILITY_USAGE: '#378ADD',
  BAD_MECHANICS: '#1D9E75',
  POOR_TIMING: '#888780',
  ISOLATED_FIGHT: '#534AB7',
  TEAMPLAY_ERROR: '#3B6D11',
}
