import type { Channel, Episode, Progress, Settings } from '../engine/types'
import { channels } from '../engine/storage'
import { Bitmap } from './Art'

export type Modal = 'settings' | 'credits' | 'hint' | 'restart' | 'return' | null
export const channelNames: Record<Channel,string> = {music:'배경 음악', sfx:'효과음', voice:'음성'}

export function TitleScreen({episode, resume, onStart, onResume, onEpisodes, onModal}: {
  episode:Episode; resume:boolean; onStart:()=>void; onResume:()=>void; onEpisodes:()=>void; onModal:(modal:Modal)=>void;
}) {
  return <>
    <div className="title-art landing-hero">
      <Bitmap art={episode.scenes[episode.start].background} className="scene-back"/>
      <div className="title-dim"/>
      <div className="landing-fog landing-fog-a"/>
      <div className="landing-fog landing-fog-b"/>
      <div className="landing-stars" aria-hidden="true">✦　·　✧　　·　✦　　·　✧</div>
      <div className="landing-brand"><span className="brand-mark">BG</span><span>BONGGU ADVENTURE / LOCAL ENGINE</span></div>
      <div className="title-layout">
        <div className="title-year">A SMALL NIGHT ADVENTURE</div>
        <h1><span>77년생</span><strong>김봉구</strong></h1>
        <p className="title-lead">낡은 역, 자정에 출발하는 열차,<br/>그리고 할머니가 숨겨 둔 마지막 심부름.</p>
        <div className="episode-title"><span>EP.{episode.number} / {episode.year} · {episode.date}</span><b>{episode.title}</b></div>
        <p className="title-copy">1988년 9월 16일 저녁. 봉구는 청산역에서 이상한 승차권 한 장을 줍는다. 시간표에는 없는 자정 열차의 흔적을 따라, 역무원과 삼천상회의 비밀을 찾아가자.</p>
      </div>
      <div className="landing-media" aria-label="EP01 장면 미리보기">
        <div className="media-window">
          <Bitmap art={episode.scenes[episode.start].background} />
          <div className="media-caption"><span>SCENE 01</span><b>{episode.scenes[episode.start].name}</b></div>
          <div className="media-play">▶</div>
        </div>
        <div className="media-thumbs">
          {(['station','shop','platform'] as const).map((id,index) => <div className={'media-thumb '+(index === 0 ? 'selected' : '')} key={id}>
            <Bitmap art={episode.scenes[id].background}/><span>{String(index+1).padStart(2,'0')}</span>
          </div>)}
        </div>
        <div className="music-card"><span className="music-disc">◉</span><span><b>LOCAL MUSIC</b><small>청산역의 밤 · title.ogg</small></span><i>♪</i></div>
      </div>
    </div>
    <div className="title-controls">
      <div className="title-menu">
        <button type="button" className="dos primary" onClick={onStart}><span>새로운 게임</span><small>EP.01 시작</small></button>
        <button type="button" className="dos" onClick={onResume} disabled={!resume}><span>이어하기</span><small>{resume ? '저장된 이야기' : '저장 없음'}</small></button>
        <button type="button" className="dos" onClick={onEpisodes}><span>에피소드 선택</span><small>전체 이야기 보기</small></button>
        <button type="button" className="dos utility-menu" onClick={() => onModal('settings')}>⚙ 설정</button>
        <button type="button" className="dos utility-menu" onClick={() => onModal('credits')}>ⓘ 제작 정보</button>
      </div>
      <p className="title-footnote">표시된 대상을 누르거나 명령어를 직접 고르세요 · 대화/음악/효과음은 모두 로컬 자산으로 재생됩니다</p>
    </div>
  </>
}

export function EpisodeSelect({episodes,saved,onStart,onResume,onBack}: {
  episodes:Episode[]; saved:Record<string,Progress>;
  onStart:(episode:Episode)=>void; onResume:(episode:Episode)=>void; onBack:()=>void;
}) {
  return <section className="episode-select" aria-label="에피소드 선택">
    <header><h2>에피소드 선택</h2><button className="dos" onClick={onBack}>타이틀로</button></header>
    <div className="episode-list">{episodes.map(episode => {
      const state = saved[episode.id]
      return <div className="episode-row" key={episode.id}>
        <div><b>EP.{episode.number} · {episode.year} — {episode.title}</b>
          <small>{state ? state.episodeComplete ? `완료 · ${state.chapterScores.length > 1 ? Math.round(state.chapterScores.reduce((a,b)=>a+b,0)/state.chapterScores.length) : state.score}점` : `진행 중 · ${episode.scenes[state.scene]?.name ?? ''}` : '새 이야기'}</small></div>
        {state && <button className="dos" onClick={() => onResume(episode)}>이어하기</button>}
        <button className="dos" onClick={() => onStart(episode)}>{state ? '처음부터' : '시작'}</button>
      </div>
    })}</div>
  </section>
}

export function ModalContent({modal, settings, hint, hintStage, onHint, onSettings, onClose, onConfirm}: {
  modal:Exclude<Modal,null>; settings:Settings; hint?:[string,string]; hintStage:number;
  onHint:()=>void; onSettings:(next:Settings)=>void; onClose:()=>void; onConfirm:()=>void;
}) {
  const titles = {settings:'환경설정', credits:'제작 정보', hint:'힌트', restart:'새로운 게임', return:'타이틀로 이동'}
  return <>
    <header><h2>{titles[modal]}</h2><button type="button" className="dos close" onClick={onClose} aria-label="닫기">×</button></header>
    {modal === 'settings' && <div className="modal-content settings">
      {channels.map(channel => <div className="volume-line" key={channel}>
        <label htmlFor={channel}>{channelNames[channel]}</label>
        <input id={channel} type="range" min="0" max="100" value={settings.volume[channel]}
          onChange={event => onSettings({...settings, volume:{...settings.volume,[channel]:Number(event.target.value)}})}/>
        <output>{settings.volume[channel]}</output>
        <button className="dos" type="button" aria-label={channelNames[channel]+' 음소거'} aria-pressed={settings.muted[channel]}
          onClick={() => onSettings({...settings,muted:{...settings.muted,[channel]:!settings.muted[channel]}})}>{settings.muted[channel] ? '음소거' : '켜짐'}</button>
      </div>)}
      <div className="setting-tail"><label><input type="checkbox" checked={settings.guided}
        onChange={event => onSettings({...settings,guided:event.target.checked})}/> 길잡이 · 대상과 다음 행동 표시</label><label><input type="checkbox" checked={settings.crt}
        onChange={event => onSettings({...settings,crt:event.target.checked})}/> CRT 주사선 효과</label>
      <p>숫자 1–9 명령 · Enter 다음 대사 · H 힌트 · F 전체 화면 · M 음소거 · Esc 메뉴</p></div>
    </div>}
    {modal === 'credits' && <div className="modal-content"><p><b>77년생 김봉구</b> · BONGGU 77</p>
      <p>1988년 가상의 마을 청산리를 배경으로 한 한국형 포인트 앤 클릭 어드벤처입니다.</p><p>청산역 시범판 · 오리지널 픽셀 그래픽과 합성 사운드</p></div>}
    {modal === 'hint' && <div className="modal-content"><p>{hint?.[hintStage] ?? '청산역에서 할 일을 모두 마쳤다.'}</p>
      {hint && hintStage === 0 && <button className="dos primary" type="button" onClick={onHint}>더 자세히</button>}</div>}
    {modal === 'restart' && <div className="modal-content"><p>처음부터 시작하면 기존 진행 기록을 덮어씁니다.</p>
      <button className="dos primary" type="button" onClick={onConfirm}>처음부터 시작</button></div>}
    {modal === 'return' && <div className="modal-content"><p>진행 기록을 자동 저장했습니다.</p>
      <button className="dos primary" type="button" onClick={onConfirm}>타이틀로</button></div>}
  </>
}
