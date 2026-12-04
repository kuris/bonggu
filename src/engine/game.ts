import type { Episode, Hotspot, Line, Point, Progress, Rule, Scene, Verb } from './types.ts'

export const visibleObjects = (scene: Scene, progress: Progress) => scene.objects.filter(object =>
  !object.hideAfter || !progress.flags.includes(object.hideAfter)
)

export function begin(episode: Episode): Progress {
  const lines = episode.dialogues[episode.opening] ?? []
  return {
    version: 2, episode: episode.id, scene: episode.start, position: episode.scenes[episode.start].spawn,
    facing: 1, inventory: [...episode.initialItems], flags: [], score: 0, complete: false,
    chapter: 0, chapterScores: [], episodeComplete: false,
    dialogue: lines.length ? {id:episode.opening, lines, index:0} : null,
    lastLine: lines.at(-1) ?? {text:''},
  }
}

export function nextLine(state: Progress): Progress {
  const dialogue = state.dialogue
  if (!dialogue) return state
  const index = dialogue.index + 1
  return {...state, dialogue: index < dialogue.lines.length ? {...dialogue, index} : null}
}

export function advanceChapter(episode: Episode, state: Progress): Progress {
  const next = episode.chapters?.[state.chapter + 1]
  if (!state.complete || !next || state.dialogue) return state
  const scene = episode.scenes[next.start]
  if (!scene) return state
  const lines = next.opening ? episode.dialogues[next.opening] ?? [] : []
  const inventory = [...new Set([...state.inventory,...(next.grant ?? [])])].slice(0,6)
  return {...state, chapter:state.chapter+1, scene:next.start, position:scene.spawn,
    inventory, score:0, complete:false, episodeComplete:false,
    dialogue:lines.length ? {id:next.opening!,lines,index:0} : null,
    lastLine:lines.at(-1) ?? {text:`${scene.name}에 도착했다.`}}
}

function matchingRule(episode: Episode, state: Progress, verb: Verb, target: string, item?: string) {
  const available = (rule: Rule) => (
    (!rule.scene || rule.scene === state.scene) && rule.verb === verb &&
    (!rule.item || rule.item === item) &&
    (rule.requires ?? []).every(flag => state.flags.includes(flag)) &&
    (rule.unless ?? []).every(flag => !state.flags.includes(flag)) &&
    (!rule.add || state.inventory.includes(rule.add) || state.inventory.length - Number(Boolean(rule.remove && state.inventory.includes(rule.remove))) < 6)
  )
  return episode.rules.find(rule => rule.target === target && available(rule)) ??
    episode.rules.find(rule => rule.target === '*' && available(rule))
}

const responses: Record<Verb, string> = {
  이동:'거기로는 갈 수 없다.', 보기:'한 번 더 봐도 딱히 별일은 없다.',
  대화:'대답이 없다. 들었으면 좀 무서울 뻔했다.', 줍기:'심부름 가방에 들어갈 크기가 아니다.',
  사용:'지금 여기에 쓸 물건은 아닌 것 같다.', 주기:'받아 줄 기색이 없다.',
  열기:'손잡이도 없는데 뭘 열지?', 닫기:'닫을 만한 데가 없다.', 밀기:'밀어 봤다. 내가 뒤로 밀렸다.',
}

function withDialogue(state: Progress, id: string, lines: Line[], actor?: string): Progress {
  if (!lines.length) return state
  return {
    ...state, lastLine: lines.at(-1)!,
    dialogue: lines.length > 1 || state.complete ? {id, lines, index:0, actor} : null,
  }
}

export function interact(episode: Episode, state: Progress, verb: Verb, target: Hotspot | string, item?: string) {
  const id = typeof target === 'string' ? target : target.id
  const actor = typeof target === 'string' ? undefined : target.actor
  if (state.complete || (id.startsWith('@') && !state.inventory.includes(id.slice(1)))) return {state}
  const held = item && state.inventory.includes(item) ? item : undefined
  const needsItem = (verb === '사용' || verb === '주기') && !held && !id.startsWith('@')
  const rule = !needsItem ? matchingRule(episode, state, verb, id, held) : undefined
  if (!rule) {
    const normal = id.startsWith('@') && verb === '보기' ? episode.items[id.slice(1)]?.description : undefined
    const lines = needsItem ? episode.dialogues.needItem ?? [{text:'인벤토리에서 물건을 먼저 고르자.'}] :
      [{speaker:'봉구', text:normal ?? responses[verb]}]
    return {state: withDialogue(state, 'response', lines, actor)}
  }
  if (rule.challenge && episode.challenges?.[rule.challenge] &&
      (state.challenge?.id !== rule.challenge || state.challenge.step !== episode.challenges[rule.challenge].steps.length)) {
    return {state:{...state,challenge:{id:rule.challenge,step:0}}}
  }
  const inventory = state.inventory.filter(id => id !== rule.remove)
  if (rule.add && !inventory.includes(rule.add)) inventory.push(rule.add)
  const newlySolved = rule.flag && !state.flags.includes(rule.flag)
  const scene = rule.sceneTo && episode.scenes[rule.sceneTo] ? rule.sceneTo : state.scene
  const completed = state.complete || Boolean(rule.complete)
  const score = Math.min(100, state.score + (newlySolved ? rule.points ?? 0 : 0))
  const chapterScores = completed && !state.complete ?
    Object.assign([...state.chapterScores], {[state.chapter]:score}) : state.chapterScores
  const updated = {
    ...state, inventory, scene, position: scene === state.scene ? state.position : episode.scenes[scene].spawn,
    flags: newlySolved ? [...state.flags, rule.flag!] : state.flags,
    complete: completed, score, chapterScores, challenge:undefined,
    episodeComplete: completed && state.chapter >= (episode.chapters?.length ?? 1)-1,
  }
  return {state:withDialogue(updated, rule.dialogue, episode.dialogues[rule.dialogue] ?? [], actor), sound:rule.sound}
}

export function chooseChallenge(episode:Episode,state:Progress,choice:number) {
  const active=state.challenge
  const challenge=active && episode.challenges?.[active.id]
  if (!active || !challenge || state.complete) return {state}
  const step=challenge.steps[active.step]
  if (!step) return {state}
  if (choice !== step.answer) return {state:{...state,challenge:{...active,message:challenge.retry}}}
  if (active.step+1 < challenge.steps.length)
    return {state:{...state,challenge:{id:active.id,step:active.step+1}}}
  const rule=episode.rules.find(rule => rule.challenge===active.id &&
    (!rule.scene || rule.scene===state.scene) &&
    (rule.requires??[]).every(flag=>state.flags.includes(flag)))
  if (!rule) return {state:{...state,challenge:undefined}}
  return interact(episode,{...state,challenge:{id:active.id,step:challenge.steps.length}},
    rule.verb,rule.target,rule.item)
}

// A convex walk polygon keeps paths inside the walkable area even when input is redirected mid-step.
export function clampToWalkArea(point: Point, polygon: Point[]): Point {
  const edges = polygon.map((a,i) => [a, polygon[(i+1)%polygon.length]])
  const cross = edges.map(([a,b]) => (b[0]-a[0])*(point[1]-a[1]) - (b[1]-a[1])*(point[0]-a[0]))
  if (cross.every(x => x >= 0) || cross.every(x => x <= 0)) return point
  let nearest = polygon[0]
  let distance = Infinity
  for (const [a,b] of edges) {
    const dx = b[0]-a[0]
    const dy = b[1]-a[1]
    const projection = ((point[0]-a[0])*dx + (point[1]-a[1])*dy) / (dx*dx+dy*dy)
    const length = Math.max(0, Math.min(1, projection))
    const candidate: Point = [a[0]+dx*length, a[1]+dy*length]
    const gap = Math.hypot(point[0]-candidate[0], point[1]-candidate[1])
    if (gap < distance) {
      nearest = candidate
      distance = gap
    }
  }
  return nearest
}
