export const verbs = ['이동', '보기', '대화', '줍기', '사용', '주기', '열기', '닫기', '밀기'] as const
export type Verb = typeof verbs[number]
export type Point = [number, number]
export type Area = [number, number, number, number]
export type Channel = 'music' | 'sfx' | 'voice'
export type Line = { speaker?: string; text: string; voice?: string }
export type Asset = { path: string; fallback?: string }
export type Item = { name: string; art: Asset; description: string }
export type Actor = { idle: Asset; walk?: Asset; talk?: Asset; frames?: number; size: Point }
export type Hotspot = { id: string; name: string; area: Area; approach: Point; hideAfter?: string; actor?: string; art?: Asset }
export type Scene = {
  name: string
  background: Asset
  foreground?: Asset
  model?: Asset
  music: string
  spawn: Point
  walkArea: Point[]
  objects: Hotspot[]
  perspective?: {far: number; near: number}
}
export type Rule = {
  scene?: string; target: string; verb: Verb; item?: string
  requires?: string[]; unless?: string[]
  dialogue: string
  flag?: string; points?: number; add?: string; remove?: string
  sound?: string; sceneTo?: string; complete?: boolean
  challenge?: string
}
export type Challenge = {title:string; steps:{prompt:string; choices:string[]; answer:number}[]; retry:string}
export type Guide = {target: string; verb: Verb; item?: string; instruction: string}
export type Episode = {
  id: string; number: string; year: string; title: string; date: string; start: string
  opening: string; ending: { title: string; text: string; foot: string }
  initialItems: string[]; player: Actor; actors: Record<string, Actor>
  scenes: Record<string, Scene>; items: Record<string, Item>
  dialogues: Record<string, Line[]>; rules: Rule[]
  hints: { until: string; text: [string, string]; guide?: Guide }[]
  chapters?: {start:string; opening?:string; grant?:string[]; ending:{title:string; text:string; foot:string}}[]
  challenges?: Record<string,Challenge>
}
export type ActiveDialogue = { id: string; lines: Line[]; index: number; actor?: string }
export type Progress = {
  version: 2; episode: string; scene: string; position: Point; facing: 1 | -1
  inventory: string[]; flags: string[]; score: number; complete: boolean
  chapter: number; chapterScores: number[]; episodeComplete: boolean
  challenge?: {id:string; step:number; message?:string}
  dialogue: ActiveDialogue | null; lastLine: Line
}
export type Settings = { crt: boolean; guided: boolean; volume: Record<Channel, number>; muted: Record<Channel, boolean> }

export function asset(path: string, fallback?: string): Asset {
  return {path: '/assets/' + path, fallback: fallback ? '/assets/fallback/' + fallback : undefined}
}
