import type { Episode, Progress, Settings } from './types.ts'

export const channels = ['music', 'sfx', 'voice'] as const
export const defaultSettings: Settings = {
  crt:false, guided:true, volume:{music:32, sfx:52, voice:80}, muted:{music:false, sfx:false, voice:false},
}
const legacyKey = 'bonggu77.progress.v1'
const progressKey = (episode:string) => `bonggu77.progress.v2.${episode}`
const latestKey = 'bonggu77.latest.v2'
const settingsKey = 'bonggu77.settings.v1'

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') }
  catch { return null }
}
function present(key:string):boolean {
  try { return localStorage.getItem(key) !== null }
  catch { return false }
}
function write(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true }
  catch { return false }
}
export function save(state: Progress): boolean {
  const saved = write(progressKey(state.episode),state)
  if (saved) write(latestKey,state.episode)
  return saved
}
export const saveSettings = (settings: Settings) => write(settingsKey, settings)

function validate(data: Progress, episodes: Record<string, Episode>): Progress | null {
  const episode = data && episodes[data.episode]
  if (!data || data.version !== 2 || !episode || !episode.scenes[data.scene] ||
      !Array.isArray(data.position) || data.position.length !== 2 || !data.position.every(Number.isFinite) ||
      !Array.isArray(data.inventory) || !Array.isArray(data.flags) || !Number.isFinite(data.score) ||
      !Number.isInteger(data.chapter) || data.chapter < 0 || data.chapter >= (episode.chapters?.length ?? 1) ||
      !Array.isArray(data.chapterScores) || typeof data.complete !== 'boolean' ||
      typeof data.episodeComplete !== 'boolean' || !data.lastLine ||
      (data.dialogue && (!Array.isArray(data.dialogue.lines) || !data.dialogue.lines[data.dialogue.index]))) return null
  return {...data, inventory:data.inventory.filter(id => Object.hasOwn(episode.items,id)).slice(0,6)}
}

function legacy(episodes: Record<string, Episode>): Progress | null {
  const data = read(legacyKey) as (Omit<Progress,'version'|'chapter'|'chapterScores'|'episodeComplete'> & {version:1}) | null
  if (!data || data.version !== 1 || !episodes[data.episode]?.scenes[data.scene] ||
      !Array.isArray(data.position) || !Array.isArray(data.inventory) ||
      !Array.isArray(data.flags) || !Number.isFinite(data.score) || !data.lastLine) return null
  const migrated: Progress = {...data,version:2,chapter:0,
    chapterScores:data.complete?[data.score]:[],episodeComplete:data.complete && (episodes[data.episode].chapters?.length ?? 1) === 1}
  return validate(migrated,episodes)
}

export function restore(episodes: Record<string, Episode>, id?:string): Progress | null {
  const key = id ?? read(latestKey)
  if (typeof key === 'string') {
    if (present(progressKey(key))) return validate(read(progressKey(key)) as Progress,episodes)
  }
  if (!id || id === 'ep01') {
    const migrated = legacy(episodes)
    if (migrated && !present(progressKey(migrated.episode))) save(migrated)
    return migrated
  }
  return null
}
export function restoreAll(episodes:Record<string,Episode>):Record<string,Progress> {
  return Object.fromEntries(Object.keys(episodes).flatMap(id => {
    const state = restore(episodes,id)
    return state ? [[id,state]] : []
  }))
}
export function restoreSettings(): Settings {
  const data = read(settingsKey) as Partial<Settings> | null
  return {
    crt: data?.crt === true,
    guided: data?.guided !== false,
    volume: Object.fromEntries(channels.map(channel => {
      const volume = data?.volume?.[channel]
      return [channel, typeof volume === 'number' && Number.isFinite(volume) ?
        Math.round(Math.max(0, Math.min(100, volume))) : defaultSettings.volume[channel]]
    })) as Settings['volume'],
    muted: Object.fromEntries(channels.map(channel => [channel, data?.muted?.[channel] === true])) as Settings['muted'],
  }
}
