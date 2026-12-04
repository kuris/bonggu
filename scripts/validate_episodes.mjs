import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { episodeList } from '../src/episodes/index.ts'
import { clampToWalkArea } from '../src/engine/game.ts'

const failures = []
const ids = new Set()

const checkPublicAsset = (ctx, assetPath) => {
  if (!assetPath) return
  const rel = assetPath.replace(/^\/+/, '')
  const full = join(process.cwd(), 'public', rel)
  if (!existsSync(full) || statSync(full).size === 0) {
    failures.push(`${ctx}: missing or empty asset public/${rel}`)
  }
}

for (const ep of episodeList) {
  if (ids.has(ep.id)) failures.push(`duplicate episode ${ep.id}`)
  ids.add(ep.id)
  if (!ep.scenes[ep.start]) failures.push(`${ep.id}: missing start`)
  if (!ep.dialogues[ep.opening]) failures.push(`${ep.id}: missing opening dialogue`)

  checkPublicAsset(`${ep.id}/player.idle`, ep.player.idle.path)
  checkPublicAsset(`${ep.id}/player.talk`, ep.player.talk?.path)
  checkPublicAsset(`${ep.id}/player.walk`, ep.player.walk?.path)
  for (const [actorId, actor] of Object.entries(ep.actors)) {
    checkPublicAsset(`${ep.id}/actor/${actorId}.idle`, actor.idle.path)
    checkPublicAsset(`${ep.id}/actor/${actorId}.talk`, actor.talk?.path)
  }
  for (const [itemId, item] of Object.entries(ep.items)) {
    checkPublicAsset(`${ep.id}/item/${itemId}`, item.art.path)
  }

  for (const chapter of ep.chapters ?? []) {
    if (!ep.scenes[chapter.start]) failures.push(`${ep.id}: missing chapter scene ${chapter.start}`)
    if (chapter.opening && !ep.dialogues[chapter.opening]) failures.push(`${ep.id}: missing chapter opening ${chapter.opening}`)
    if (!chapter.ending.title || !chapter.ending.text) failures.push(`${ep.id}: incomplete chapter ending`)
    for (const item of chapter.grant ?? []) if (!ep.items[item]) failures.push(`${ep.id}: missing granted item ${item}`)
  }
  for (const item of ep.initialItems) if (!ep.items[item]) failures.push(`${ep.id}: missing initial item ${item}`)

  for (const [dlgId, lines] of Object.entries(ep.dialogues)) {
    if (!lines.length) failures.push(`${ep.id}: empty dialogue ${dlgId}`)
    for (const [idx, line] of lines.entries()) {
      if (!line.text.trim()) failures.push(`${ep.id}: blank line ${dlgId}[${idx}]`)
      if (line.voice) checkPublicAsset(`${ep.id}/dialogue/${dlgId}[${idx}]`, line.voice)
    }
  }

  for (const [key, scene] of Object.entries(ep.scenes)) {
    checkPublicAsset(`${ep.id}/${key}/background`, scene.background.path)
    checkPublicAsset(`${ep.id}/${key}/music`, scene.music)
    if (scene.walkArea.length < 3) failures.push(`${ep.id}/${key}: walkArea needs >= 3 points`)
    for (const [wx, wy] of scene.walkArea) {
      if (wx < 0 || wx > 640 || wy < 0 || wy > 320) failures.push(`${ep.id}/${key}: walkArea point out of bounds [${wx},${wy}]`)
    }
    const objectIds = new Set()
    for (const object of scene.objects) {
      if (objectIds.has(object.id)) failures.push(`${ep.id}/${key}: duplicate object ${object.id}`)
      objectIds.add(object.id)
      const [x, y, w, h] = object.area
      if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 640 || y + h > 320) failures.push(`${ep.id}/${key}: invalid area ${object.id}`)
      const clamped = clampToWalkArea(object.approach, scene.walkArea)
      if (Math.hypot(clamped[0] - object.approach[0], clamped[1] - object.approach[1]) > 1)
        failures.push(`${ep.id}/${key}: unreachable approach ${object.id}`)
      if (object.actor && !ep.actors[object.actor]) failures.push(`${ep.id}/${key}: missing actor ${object.actor}`)
      if (object.art) checkPublicAsset(`${ep.id}/${key}/${object.id}`, object.art.path)
    }
    const spawn = clampToWalkArea(scene.spawn, scene.walkArea)
    if (Math.hypot(spawn[0] - scene.spawn[0], spawn[1] - scene.spawn[1]) > 1)
      failures.push(`${ep.id}/${key}: invalid spawn`)
  }

  const ruleFlags = new Set()
  const allObjectIds = new Set(Object.values(ep.scenes).flatMap(s => s.objects.map(o => o.id)))
  for (const rule of ep.rules) {
    if (rule.flag) ruleFlags.add(rule.flag)
    if (!ep.dialogues[rule.dialogue]) failures.push(`${ep.id}: missing dialogue ${rule.dialogue}`)
    if (rule.scene && !ep.scenes[rule.scene]) failures.push(`${ep.id}: missing rule scene ${rule.scene}`)
    if (rule.sceneTo && !ep.scenes[rule.sceneTo]) failures.push(`${ep.id}: missing destination ${rule.sceneTo}`)
    if (rule.add && !ep.items[rule.add]) failures.push(`${ep.id}: missing added item ${rule.add}`)
    if (rule.remove && !ep.items[rule.remove]) failures.push(`${ep.id}: missing removed item ${rule.remove}`)
    if (rule.item && !ep.items[rule.item]) failures.push(`${ep.id}: missing rule item ${rule.item}`)
    if (rule.points && !rule.flag) failures.push(`${ep.id}: points without idempotence flag`)
    if (rule.challenge && !ep.challenges?.[rule.challenge]) failures.push(`${ep.id}: missing challenge ${rule.challenge}`)
    const possible = allObjectIds.has(rule.target)
    if (rule.target !== '*' && !rule.target.startsWith('@') && !possible) failures.push(`${ep.id}: missing target ${rule.target}`)
    if (rule.target.startsWith('@') && !ep.items[rule.target.slice(1)]) failures.push(`${ep.id}: missing item target ${rule.target}`)
  }

  for (const hint of ep.hints) {
    if (!ruleFlags.has(hint.until)) failures.push(`${ep.id}: hint until unknown flag ${hint.until}`)
    if (hint.guide) {
      const t = hint.guide.target
      if (t.startsWith('@')) {
        if (!ep.items[t.slice(1)]) failures.push(`${ep.id}: hint guide missing item target ${t}`)
      } else if (!allObjectIds.has(t)) {
        failures.push(`${ep.id}: hint guide missing target ${t}`)
      }
      if (hint.guide.item && !ep.items[hint.guide.item]) failures.push(`${ep.id}: hint guide missing item ${hint.guide.item}`)
    }
  }

  const chapterCount = ep.chapters?.length ?? 1
  for (let index = 0; index < chapterCount; index++) {
    const sceneKeys = index === 0 && ep.chapters?.length ? new Set(['station']) : index === 1 && ep.id === 'ep01' ? new Set(['shop', 'platform']) : new Set(Object.keys(ep.scenes))
    const flags = new Set()
    let total = 0
    for (const rule of ep.rules) {
      if (!rule.points || !rule.flag || flags.has(rule.flag)) continue
      if (rule.scene && !sceneKeys.has(rule.scene)) continue
      if (!rule.scene && ep.id === 'ep01' && index === 1) continue
      flags.add(rule.flag); total += rule.points
    }
    if (total !== 100) failures.push(`${ep.id} chapter ${index}: ${total} point rules`)
  }
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(`Validated ${episodeList.length} episodes, ${episodeList.reduce((n, e) => n + Object.keys(e.scenes).length, 0)} scenes, and all referenced assets`)
