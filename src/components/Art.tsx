import { useEffect, useState, type CSSProperties } from 'react'
import type { Actor, Asset, Point } from '../engine/types'

const chosen = new Map<string, Promise<string | undefined>>()

function check(asset: Asset) {
  let request = chosen.get(asset.path)
  if (!request) {
    request = new Promise(resolve => {
      const img = new Image()
      img.onload = () => resolve(asset.path)
      img.onerror = () => resolve(asset.fallback)
      img.src = asset.path
    })
    chosen.set(asset.path, request)
  }
  return request
}
export function Bitmap({art, className, style}: {art:Asset; className?:string; style?:CSSProperties}) {
  const [resolved, setResolved] = useState<{path:string; url?:string}>()
  useEffect(() => {
    let active = true
    void check(art).then(url => { if (active) setResolved({path:art.path, url}) })
    return () => { active = false }
  }, [art])
  const url = resolved?.path === art.path ? resolved.url : art.fallback
  return url ? <img src={url} aria-hidden="true" alt="" draggable={false} className={className} style={style}/> : null
}
export function Sprite({actor, position, mode, facing=1, zIndex, scale}: {
  actor:Actor; position:Point; mode:'walk'|'idle'|'talk'; facing?:1|-1; zIndex:number; scale?:number;
}) {
  const [frame, setFrame] = useState(0)
  const frames = mode === 'walk' && actor.walk ? actor.frames ?? 1 : 1
  useEffect(() => {
    if (frames <= 1) return
    const timer = window.setInterval(() => setFrame(frame => (frame+1)%frames),130)
    return () => window.clearInterval(timer)
  }, [frames])
  const art = actor[mode] ?? actor.idle
  const moving = mode === 'walk'
  return <div className={`sprite${moving ? ' sprite-moving' : ''}`} style={{left:position[0], top:position[1], width:actor.size[0], height:actor.size[1], zIndex, '--sprite-scale': scale ?? 1} as CSSProperties}>
    <div className="sprite-shadow"/>
    <div className={`sprite-sheet face-${facing === 1 ? 'right' : 'left'}`}>
      <Bitmap art={art} style={{width:`${frames*100}%`, height:'100%', left:`${-(frame%frames)*100}%`}}/>
    </div>
  </div>
}
