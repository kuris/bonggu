import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { GameScreen } from './components/GameScreen'
import { EpisodeSelect, ModalContent, TitleScreen, type Modal } from './components/Menus'
import { Bitmap } from './components/Art'
import { episodeList, episodes, firstEpisode } from './episodes'
import { AudioManager } from './engine/audio'
import { advanceChapter, begin, chooseChallenge, clampToWalkArea, interact, nextLine } from './engine/game'
import { channels, restore, restoreAll, restoreSettings, save, saveSettings } from './engine/storage'
import { verbs, type Episode, type Hotspot, type Point, type Progress, type Settings, type Verb } from './engine/types'

type Screen = 'title' | 'game' | 'episodes'
const debug = import.meta.env.DEV && new URLSearchParams(location.search).has('debug')

function displayScale(width: number, height: number) {
  const fit = Math.min(width/640,height/480)
  const integer = Math.floor(fit)
  return integer > 0 && fit < integer*1.18 ? integer : fit
}
function makeSentence(verb: Verb, target: string | null, item?: string) {
  if (verb === '주기' && item) return target && target !== item ? target+'에게 '+item+' 주기' : item+' · 줄 대상을 고르세요'
  if (verb === '사용' && item) return target && target !== item ? target+'에 '+item+' 사용' : item+' · 사용할 대상을 고르세요'
  if (!target) return verb+' · 대상을 고르세요'
  return target+({이동:' 방향으로 이동하기', 대화:'와 대화하기', 보기:' 보기', 줍기:' 줍기', 사용:' 사용', 주기:' 주기', 열기:' 열기', 닫기:' 닫기', 밀기:' 밀기'}[verb])
}

export default function App() {
  const [progress, setProgress] = useState(() => restore(episodes))
  const [saved, setSaved] = useState(() => restoreAll(episodes))
  const [settings, setSettings] = useState(restoreSettings)
  const [screen, setScreen] = useState<Screen>('title')
  const [modal, setModal] = useState<Modal>(null)
  const [hintStage, setHintStage] = useState(0)
  const [verb, setVerb] = useState<Verb>('이동')
  const [manualCommand, setManualCommand] = useState(false)
  const [selected, setSelected] = useState<string|null>(null)
  const [hover, setHover] = useState<string|null>(null)
  const [lastTarget, setLastTarget] = useState<string|null>(null)
  const [moving, setMoving] = useState(false)
  const [position, setPosition] = useState<Point>(progress?.position ?? [0,0])
  const [facing, setFacing] = useState<1|-1>(progress?.facing ?? 1)
  const [scale, setScale] = useState(1)
  const [full, setFull] = useState(false)
  const [fullError, setFullError] = useState(false)
  const [saveStatus, setSaveStatus] = useState('자동 저장')
  const [restartEpisode, setRestartEpisode] = useState<Episode>(firstEpisode)
  const [audio] = useState(() => new AudioManager(settings))
  const viewport = useRef<HTMLElement>(null)
  const modalBox = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const currentPosition = useRef(position)
  const currentFacing = useRef(facing)
  const [spoken, setSpoken] = useState(false)

  const episode = (progress && episodes[progress.episode]) || firstEpisode
  const scene = episode.scenes[progress?.scene ?? episode.start]
  const completed = Boolean(progress?.complete && !progress.dialogue && screen === 'game')
  const dialogue = screen === 'game' ? progress?.dialogue : undefined
  const voice = dialogue?.lines[dialogue.index]?.voice ??
    (completed ? `/assets/voices/${episode.id}/${episode.chapters?.length ? `chapter-${progress!.chapter}` : 'ending'}.ogg` : undefined)
  const activeHint = episode.hints.find(hint => !progress?.flags.includes(hint.until))
  const guide = settings.guided && !manualCommand && !dialogue ? activeHint?.guide : undefined

  useLayoutEffect(() => {
    if (!viewport.current) return
    const observer = new ResizeObserver(([entry]) => {
      setScale(displayScale(entry.contentRect.width, entry.contentRect.height))
    })
    observer.observe(viewport.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange',onChange)
    return () => document.removeEventListener('fullscreenchange',onChange)
  }, [])

  useEffect(() => { saveSettings(settings); audio.configure(settings) }, [settings,audio])
  useEffect(() => {
    if (spoken) audio.music(screen === 'title' || completed ? '/assets/music/title.ogg' : scene.music)
  }, [audio,screen,completed,scene.music,spoken])
  useEffect(() => { audio.voice(voice) }, [audio,voice,spoken])
  useEffect(() => {
    if (!modal) return
    const previous = document.activeElement as HTMLElement | null
    modalBox.current?.querySelector('button')?.focus()
    return () => { if (previous?.isConnected) previous.focus() }
  }, [modal])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function activate() {
    if (!spoken) {
      audio.unlock()
      audio.music(screen === 'title' || completed ? '/assets/music/title.ogg' : scene.music)
      setSpoken(true)
    }
  }
  function store(next: Progress) {
    setProgress(next)
    const ok = save(next)
    setSaveStatus(ok ? '저장됨' : '저장 실패 · 현재 탭에서 계속 가능')
    if (ok) setSaved(previous => ({...previous,[next.episode]:next}))
  }
  function stopMovement() {
    cancelAnimationFrame(frame.current)
    setMoving(false)
  }
  function coordinates(point: Point, direction = currentFacing.current) {
    currentPosition.current = point
    currentFacing.current = direction
    setPosition(point)
    setFacing(direction)
  }
  function go(to: Point, arrived: (point:Point, direction:1|-1)=>void) {
    cancelAnimationFrame(frame.current)
    const destination = clampToWalkArea(to, scene.walkArea)
    const from = currentPosition.current
    const distance = Math.hypot(destination[0]-from[0], destination[1]-from[1])
    if (distance < 4) {
      setMoving(false)
      arrived(from,currentFacing.current)
      return
    }
    const direction = Math.abs(destination[0]-from[0]) < 3 ? currentFacing.current : destination[0] > from[0] ? 1 : -1
    const duration = Math.min(1900, Math.max(110,distance*4.5))
    const start = performance.now()
    let lastStep = -200
    setMoving(true)
    const step = (now:number) => {
      const elapsed = now-start
      const fraction = Math.min(elapsed/duration,1)
      // Ease into and out of a walk so the character does not snap to a
      // constant-speed stop when the destination is reached.
      const eased = fraction < 0.5
        ? 4*fraction*fraction*fraction
        : 1-Math.pow(-2*fraction+2,3)/2
      const point: Point = [from[0]+(destination[0]-from[0])*eased, from[1]+(destination[1]-from[1])*eased]
      coordinates(point,direction)
      if (fraction < 1) {
        if (elapsed-lastStep > 250) {
          audio.effect('footsteps')
          lastStep = elapsed
        }
        frame.current = requestAnimationFrame(step)
      } else {
        setMoving(false)
        arrived(destination,direction)
      }
    }
    frame.current = requestAnimationFrame(step)
  }
  useEffect(() => {
    if (screen !== 'game' || !progress || progress.complete || !scene.model || progress.dialogue || modal) return
    const onKey = (event:KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const delta:Point = key === 'arrowleft' || key === 'a' ? [-10,0] : key === 'arrowright' || key === 'd' ? [10,0] : key === 'arrowup' || key === 'w' ? [0,-8] : key === 'arrowdown' || key === 's' ? [0,8] : [0,0]
      if (!delta[0] && !delta[1]) return
      event.preventDefault()
      const current = currentPosition.current
      go([current[0]+delta[0],current[1]+delta[1]], (point,direction) => store({...progress,position:point,facing:direction}))
    }
    window.addEventListener('keydown',onKey)
    return () => window.removeEventListener('keydown',onKey)
  }, [screen,progress,scene.model,modal])

  function beginScreen(next: Progress) {
    stopMovement()
    setModal(null)
    setScreen('game')
    setVerb('이동')
    setManualCommand(false)
    setSelected(null)
    setLastTarget(null)
    setHover(null)
    coordinates(next.position,next.facing)
    store(next)
  }
  function askStart() {
    if (saved[firstEpisode.id]) {setRestartEpisode(firstEpisode); open('restart')}
    else beginScreen(begin(firstEpisode))
  }
  function startEpisode(next: Episode) {
    if (saved[next.id]) {setRestartEpisode(next); open('restart')}
    else beginScreen(begin(next))
  }
  function resumeEpisode(next: Episode) {
    const state = saved[next.id]
    if (state) beginScreen(state)
  }
  function returnToTitle() {
    stopMovement()
    if (progress) store({...progress, position:currentPosition.current, facing:currentFacing.current})
    setModal(null)
    setScreen('title')
  }
  function nextChapter() {
    if (progress) beginScreen(advanceChapter(episode,progress))
  }
  function nextEpisode() {
    const next = episodeList[episodeList.findIndex(item => item.id === episode.id)+1]
    if (next) beginScreen(begin(next))
    else setScreen('episodes')
  }
  function open(which: Modal) {
    stopMovement()
    if (progress && screen === 'game') store({...progress, position:currentPosition.current, facing:currentFacing.current})
    setModal(which)
    if (which === 'hint') setHintStage(0)
  }
  function changeVerb(action:Verb) {
    if (moving && progress) {
      stopMovement()
      store({...progress, position:currentPosition.current, facing:currentFacing.current})
    }
    setVerb(action)
    setManualCommand(true)
    setSelected(null)
    setLastTarget(null)
    audio.effect('click')
  }
  function execute(target: Hotspot|string, item: string|null, point=currentPosition.current, direction=currentFacing.current, action=verb) {
    if (!progress) return
    const result = interact(episode,{...progress,position:point,facing:direction,dialogue:null},action,target,item ?? undefined)
    if (settings.guided) {
      setManualCommand(false)
      setVerb('이동')
      setSelected(null)
    }
    if (result.sound) audio.effect(result.sound)
    if (result.state.scene !== progress.scene) coordinates(result.state.position)
    if (item && !result.state.inventory.includes(item)) setSelected(null)
    store(result.state)
  }
  function objectClick(object:Hotspot) {
    if (!progress || progress.complete) return
    setLastTarget(object.name)
    const assisted = guide?.target === object.id ? guide : undefined
    const action = assisted?.verb ?? verb
    const item = assisted?.item ?? selected
    if (action === '보기' || ((action === '사용' || action === '주기') && !item)) {
      stopMovement()
      execute(object,item,undefined,undefined,action)
    } else {
      go(object.approach,(point,direction) => execute(object,item,point,direction,action))
    }
  }
  function itemClick(item:string) {
    if (!progress || progress.complete) return
    stopMovement()
    setLastTarget(episode.items[item].name)
    audio.effect('click')
    if (guide?.target === '@'+item) {
      execute('@'+item,guide.item ?? null,undefined,undefined,guide.verb)
    } else if (verb === '사용' || verb === '주기') {
      if (selected && selected !== item) execute('@'+item,selected)
      else setSelected(selected === item ? null : item)
    } else if (verb === '이동') {
      setSelected(item)
      const result = interact(episode,{...progress,position:currentPosition.current,facing:currentFacing.current,dialogue:null},'보기','@'+item)
      store(result.state)
    } else {
      setSelected(item)
      execute('@'+item,null)
    }
  }
  function walkClick(event:MouseEvent<HTMLDivElement>) {
    if (!progress || progress.complete) return
    const rect = event.currentTarget.getBoundingClientRect()
    const to: Point = [(event.clientX-rect.left)*640/rect.width,(event.clientY-rect.top)*320/rect.height]
    setLastTarget(null)
    go(to,(point,direction) => store({...progress,position:point,facing:direction}))
  }
  function advance() {
    if (progress?.dialogue) {
      stopMovement()
      store(nextLine({...progress,position:currentPosition.current,facing:currentFacing.current}))
    }
  }
  function chooseMiniGame(choice:number) {
    if (!progress) return
    const result=chooseChallenge(episode,progress,choice)
    if (result.sound) audio.effect(result.sound)
    store(result.state)
  }
  function mute() {
    const next = !channels.every(channel => settings.muted[channel])
    setSettings({...settings, muted:{music:next,sfx:next,voice:next}})
  }
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {})
    } else if (viewport.current?.requestFullscreen) {
      try { await viewport.current.requestFullscreen() }
      catch { setFullError(true) }
    } else {
      setFullError(true)
    }
    if (fullError) setFullError(false)
  }
  function keyDown(event:React.KeyboardEvent<HTMLElement>) {
    activate()
    if (modal && event.key === 'Tab') {
      const candidates = [...(modalBox.current?.querySelectorAll<HTMLElement>('button, input') ?? [])]
      const [first,last] = [candidates[0],candidates.at(-1)]
      if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus()}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus()}
    }
    if (event.key === 'Escape') {
      if (modal) setModal(null)
      else if (progress?.challenge) store({...progress,challenge:undefined})
      else if (screen === 'game') open('return')
      return
    }
    if (modal || event.ctrlKey || event.metaKey || event.altKey) return
    if (progress?.challenge) return
    const key = event.key.toLowerCase()
    if (key === 'f') {event.preventDefault(); void fullscreen()}
    if (key === 'm') mute()
    if (screen !== 'game' || completed) return
    if (key === 'h') open('hint')
    if (/^[1-9]$/.test(key)) changeVerb(verbs[Number(key)-1])
    if (key === 'enter' && dialogue && !(event.target as HTMLElement).closest('.dialogue-next')) {
      event.preventDefault()
      advance()
    }
  }

  const target = hover ?? lastTarget
  const muted = channels.every(channel => settings.muted[channel])
  const modernEpisode = episode.id === 'ep01'
  const clayScene = modernEpisode && scene.name === '청산역'

  return <main className="cabinet" ref={viewport} onPointerDownCapture={activate} onKeyDown={keyDown}>
    <div className="game-wrap" style={{width:640*scale,height:480*scale}}>
      <div className={`monitor ${modernEpisode?'modern-episode':''} ${clayScene?'clay-episode':''} ${settings.crt?'crt':''} ${debug?'debug':''}`} style={{transform:`scale(${scale})`}}>
        <div className="game-base" inert={Boolean(modal)}>
          <header className="status">
            <div className="status-copy">{screen === 'title' ? <strong>BONGGU 77</strong> : <><time>{episode.date}</time><span className="status-location">{scene.name}</span></>}</div>
            <div className="utilities">
              {screen === 'game' && <><span className="score">{String(progress?.score ?? 0).padStart(3,'0')}/100</span>
                {!completed && <button className="utility" type="button" onClick={() => open('hint')}>힌트</button>}</>}
              <button className="utility" type="button" aria-pressed={muted} onClick={mute}>{muted?'무음':'소리'}</button>
              <button className="utility" type="button" onClick={() => open('settings')}>설정</button>
              <button className="utility" type="button" aria-pressed={full} onClick={() => void fullscreen()}>{full?'확대 해제':'전체 화면'}</button>
              {screen === 'game' && <button className="utility" type="button" onClick={() => open('return')}>메뉴</button>}
            </div>
          </header>
          {screen === 'title' && <TitleScreen episode={firstEpisode} resume={Boolean(progress)} onStart={askStart}
            onResume={() => progress && beginScreen(progress)} onEpisodes={() => setScreen('episodes')} onModal={open}/>}
          {screen === 'episodes' && <EpisodeSelect episodes={episodeList} saved={saved} onStart={startEpisode}
            onResume={resumeEpisode} onBack={() => setScreen('title')}/>}
          {screen === 'game' && progress && !completed && <GameScreen episode={episode} scene={scene} state={progress}
            position={position} facing={facing} moving={moving} verb={guide?.verb ?? verb} selected={selected} target={target} guide={guide} debug={debug}
            sentence={makeSentence(verb,target,selected ? episode.items[selected]?.name : undefined)}
            onVerb={changeVerb} onItem={itemClick} onObject={objectClick} onWalk={walkClick} onHover={setHover} onNext={advance}/>}
          {screen === 'game' && progress?.challenge && episode.challenges?.[progress.challenge.id] && <div className="challenge-layer">
            <div className="challenge-panel" role="group" aria-label="미니게임">
              <h2>{episode.challenges[progress.challenge.id].title}</h2>
              <p>{episode.challenges[progress.challenge.id].steps[progress.challenge.step]?.prompt}</p>
              <div>{episode.challenges[progress.challenge.id].steps[progress.challenge.step]?.choices.map((choice,index) =>
                <button className="dos" key={choice} onClick={() => chooseMiniGame(index)}>{choice}</button>)}</div>
              <small>{progress.challenge.message ?? '맞는 순서로 골라 보자.'}</small>
              <button className="utility" onClick={() => store({...progress,challenge:undefined})}>나가기</button>
            </div>
          </div>}
          {completed && <section className="ending" aria-label="챕터 완료">
            <Bitmap art={scene.background} className="scene-back"/>
            <div className="ending-panel">
              <div className="overline">EP.{episode.number} · {progress?.episodeComplete ? '사건 해결' : '챕터 완료'}</div>
              <h2>{(episode.chapters?.[progress!.chapter].ending ?? episode.ending).title}</h2>
              <p>{(episode.chapters?.[progress!.chapter].ending ?? episode.ending).text}</p>
              <p className="ending-quote">{(episode.chapters?.[progress!.chapter].ending ?? episode.ending).foot}</p>
              <div className="ending-score">{progress?.score} / 100{progress!.chapterScores.length > 1 &&
                <small> · 편 평균 {Math.round(progress!.chapterScores.reduce((a,b)=>a+b,0)/progress!.chapterScores.length)}</small>}</div>
              <div className="ending-buttons">
                {episode.chapters?.[progress!.chapter+1] ?
                  <button type="button" className="dos primary" onClick={nextChapter}>다음 챕터</button> :
                  <button type="button" className="dos primary" onClick={nextEpisode}>다음 편</button>}
                <button type="button" className="dos" onClick={() => setScreen('episodes')}>에피소드 목록</button>
              </div>
            </div>
          </section>}
        </div>
        {fullError && <button type="button" className="fullscreen-note" onClick={() => setFullError(false)}>이 브라우저에서는 전체 화면을 사용할 수 없어요. 닫기 ×</button>}
        {modal && <div className="modal-layer" onClick={() => setModal(null)}>
          <div className="modal" ref={modalBox} role="dialog" aria-modal="true" aria-label={modal === 'hint' ? '힌트' : modal === 'settings' ? '환경설정' : '게임 메뉴'}
            onClick={event => event.stopPropagation()}>
            <ModalContent modal={modal} settings={settings} hint={activeHint?.text} hintStage={hintStage}
              onHint={() => setHintStage(1)} onSettings={setSettings} onClose={() => setModal(null)}
              onConfirm={() => modal === 'restart' ? beginScreen(begin(restartEpisode)) : returnToTitle()}/>
          </div>
        </div>}
      </div>
    </div>
    <p className="rotate-tip">가로로 돌리면 게임 화면을 더 크게 볼 수 있어요. {saveStatus}</p>
  </main>
}
