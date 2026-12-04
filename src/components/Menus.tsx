import type { Channel, Episode, Progress, Settings } from '../engine/types'
import { channels } from '../engine/storage'
import { Bitmap } from './Art'

export type Modal = 'settings' | 'credits' | 'hint' | 'restart' | 'return' | null
export const channelNames: Record<Channel,string> = {music:'배경 음악', sfx:'효과음', voice:'음성'}

export function TitleScreen({episode, resume, onStart, onResume, onEpisodes, onModal}: {
  episode:Episode; resume:boolean; onStart:()=>void; onResume:()=>void; onEpisodes:()=>void; onModal:(modal:Modal)=>void;
}) {
  return <>
    <div className="title-art">
      <Bitmap art={episode.scenes[episode.start].background} className="scene-back"/>
      <div className="title-dim"/>
      <div className="title-layout">
        <div className="title-year">BONGGU 77</div>
        <h1><span>77년생</span><strong>김봉구</strong></h1>
        <div className="episode-title"><span>EP.{episode.number} / {episode.year}</span><b>{episode.title}</b></div>
      </div>
      <span className="title-location">{episode.date} · {episode.scenes[episode.start].name}</span>
    </div>
    <div className="title-controls">
      <div className="title-menu">
        <button type="button" className="dos primary" onClick={onStart}>새로운 게임</button>
        <button type="button" className="dos" onClick={onResume} disabled={!resume}>이어하기</button>
        <button type="button" className="dos" onClick={onEpisodes}>에피소드 선택</button>
        <button type="button" className="dos" onClick={() => onModal('settings')}>환경설정</button>
        <button type="button" className="dos" onClick={() => onModal('credits')}>제작 정보</button>
      </div>
      <p>표시된 대상을 누르거나, 명령어를 직접 고르세요.</p>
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
