import type { MouseEvent } from 'react'
import { verbs, type Episode, type Hotspot, type Line, type Point, type Progress, type Scene, type Verb } from '../engine/types'
import { visibleObjects } from '../engine/game'
import { Bitmap, Sprite } from './Art'
import { ThreeStation } from './ThreeStation'

const speaker = (line:Line) => line.speaker ? <b className={line.speaker === '봉구' ? 'bonggu-name' : ''}>{line.speaker}</b> : null

export function GameScreen({episode, scene, state, position, moving, facing, verb, selected, target, sentence, guide, debug, onVerb, onItem, onObject, onWalk, onHover, onNext}: {
  episode:Episode; scene:Scene; state:Progress; position:Point; moving:boolean; facing:1|-1;
  verb:Verb; selected:string|null; target:string|null; sentence:string; guide?:{target:string; instruction:string}; debug:boolean;
  onVerb:(verb:Verb)=>void; onItem:(item:string)=>void; onObject:(object:Hotspot)=>void; onWalk:(event:MouseEvent<HTMLDivElement>)=>void;
  onHover:(name:string|null)=>void; onNext:()=>void
}) {
  const objects = visibleObjects(scene, state)
  const line = state.dialogue?.lines[state.dialogue.index] ?? state.lastLine
  const scaleForY = (y:number) => scene.perspective
    ? scene.perspective.far + ((Math.max(214, Math.min(299,y)) - 214) / 85) * (scene.perspective.near - scene.perspective.far)
    : 1
  return <>
    <div className={'scene' + (scene.foreground ? ' clay-scene' : '')} aria-label={scene.name} onClick={onWalk}>
      {scene.model ? <ThreeStation position={position} moving={moving} facing={facing}/> : <Bitmap className="scene-back" art={scene.background}/>}
      {objects.map(object => {
        const [left,top,width,height] = object.area
        const person = object.actor ? episode.actors[object.actor] : null
        return <div key={object.id}>
          {person && !scene.model && <Sprite actor={person} position={[left+width/2, top+height+2]}
            facing={position[0] < left+width/2 ? -1 : 1}
            zIndex={2}
            scale={scaleForY(top+height+2)}
            mode={state.dialogue?.actor === object.actor && line.speaker !== '봉구' ? 'talk' : 'idle'}/>}
          <button className={'hotspot' + (object.art ? ' ground-art' : '') + (left+width > 580 ? ' label-right' : '') + (guide?.target === object.id ? ' guided-target' : '')}
            aria-label={object.name} type="button" style={{left,top,width,height}}
            onPointerEnter={() => onHover(object.name)} onPointerLeave={() => onHover(null)}
            onFocus={() => onHover(object.name)} onBlur={() => onHover(null)}
            onClick={event => {event.stopPropagation(); onObject(object)}}>
            {object.art && <Bitmap className="object-art" art={object.art}/>}
            <span className="hotspot-label">{object.name}</span>
          </button>
        </div>
      })}
      {!scene.model && <Sprite actor={episode.player} position={position} facing={facing} zIndex={position[1] > 230 ? 3 : 1}
        scale={scaleForY(position[1])}
        mode={moving ? 'walk' : state.dialogue && line.speaker === '봉구' ? 'talk' : 'idle'}/>}
      {scene.foreground && <Bitmap className="scene-foreground" art={scene.foreground}/>}
      {debug && <svg className="debug-walk" viewBox="0 0 640 320" aria-hidden="true"><polygon points={scene.walkArea.map(point => point.join(',')).join(' ')}/></svg>}
    </div>
    <div className="dialogue">
      <div className="dialogue-line" aria-live="polite">{speaker(line)}<span>{line.text}</span></div>
      {state.dialogue && <button className="dos dialogue-next" onClick={onNext}>계속</button>}
    </div>
    <div className="controls">
      <div className={guide ? "sentence guided-sentence" : "sentence"} aria-live="polite"><span className="prompt-mark" aria-hidden="true">■</span>{guide ? guide.instruction : (target || selected) ? sentence : verb + ' · 대상을 고르세요'}</div>
      <div className="verb-grid" aria-label="행동 명령">
        {verbs.map((action,index) => <button type="button" className="dos verb" key={action} aria-pressed={verb === action}
          title={`${action} (${index+1})`} onClick={() => onVerb(action)}><small>{index+1}</small>{action}</button>)}
      </div>
      <div className="inventory" aria-label="인벤토리">
        {Array.from({length:6},(_,index) => {
          const id = state.inventory[index]
          const item = episode.items[id]
          return <button type="button" key={index} className={guide?.target === '@'+id ? "slot guided-slot" : "slot"} aria-label={item?.name ?? `빈 슬롯 ${index+1}`} disabled={!item}
            title={item?.name} aria-pressed={id ? selected === id : undefined}
            onFocus={() => item && onHover(item.name)} onBlur={() => onHover(null)}
            onPointerEnter={() => item && onHover(item.name)} onPointerLeave={() => onHover(null)}
            onClick={() => onItem(id)}>
            {item && <Bitmap art={item.art}/>}<small>{String(index+1).padStart(2,'0')}</small>
          </button>
        })}
      </div>
    </div>
  </>
}
