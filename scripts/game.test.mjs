import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceChapter, begin, chooseChallenge, clampToWalkArea, interact, nextLine, visibleObjects } from '../src/engine/game.ts'
import { restore, restoreSettings, save, saveSettings, defaultSettings } from '../src/engine/storage.ts'
import { episodeList, episodes } from '../src/episodes/index.ts'

const ep01 = episodes.ep01

const scene = ep01.scenes.station
const hotspot = id => scene.objects.find(object => object.id === id)
const click = (state, verb, target, item) => interact(ep01, state, verb, hotspot(target) ?? target, item).state

test('승차권 조사와 시간표 대조를 거쳐 100점으로 청산역을 떠난다', () => {
  let state = begin(ep01)
  state = click(state,'이동','village')
  assert.equal(state.complete,false)
  state = click(state,'보기','timetable')
  assert.equal(state.score,0)
  state = click(state,'줍기','ticketGround')
  assert.deepEqual(state.inventory,['coin','ticket'])
  assert.equal(visibleObjects(scene,state).some(object => object.id === 'ticketGround'),false)
  state = click(state,'주기','master','ticket')
  assert.match(state.lastLine.text,/읽어 봐/)
  assert.equal(state.inventory.includes('map'),false)
  state = click(state,'보기','@ticket')
  state = click(state,'주기','master','ticket')
  assert.match(state.lastLine.text,/시간표/)
  state = click(state,'보기','timetable')
  state = click(state,'보기','timetable')
  assert.equal(state.score,50)
  state = click(state,'주기','master','ticket')
  assert.deepEqual(state.inventory,['coin','map'])
  assert.equal(state.score,80)
  assert.equal(state.dialogue.index,0)
  while (state.dialogue) state = nextLine(state)
  state = click(state,'이동','village')
  assert.equal(state.complete,true)
  assert.equal(state.score,100)
  assert.equal(nextLine(state).dialogue,null)
})

test('대화, 잘못된 행동, 없는 아이템 및 이동 경계', () => {
  const state = begin(ep01)
  assert.match(click(state,'주기','master','coin').lastLine.text,/뇌물/)
  assert.match(click(state,'밀기','bench').lastLine.text,/움직이지/)
  assert.equal(click(state,'대화','master').dialogue.lines.length,4)
  assert.match(click(state,'주기','master','ticket').lastLine.text,/먼저 골라야/)
  assert.deepEqual(clampToWalkArea([280,250],scene.walkArea),[280,250])
  assert.deepEqual(clampToWalkArea([280,120],scene.walkArea),[280,214])
  assert.deepEqual(clampToWalkArea([280,310],scene.walkArea),[280,299])
})

test('대화의 현재 줄과 설정을 저장하며 깨진 저장본은 건너뛴다', () => {
  const memory = new Map()
  globalThis.localStorage = {getItem:key => memory.get(key), setItem:(key,value) => memory.set(key,value)}
  const state = nextLine(begin(ep01))
  save(state)
  const settings = {...defaultSettings, crt:true, muted:{...defaultSettings.muted,music:true}}
  saveSettings(settings)
  assert.deepEqual(restore(episodes),state)
  assert.deepEqual(restoreSettings(),settings)
  memory.set('bonggu77.progress.v2.ep01','broken data')
  assert.equal(restore(episodes),null)
  assert.equal(memory.get('bonggu77.progress.v2.ep01'),'broken data')
})

test('청산역 완료 화면 다음에 삼천상회와 화물 승강장 사건을 해결한다', () => {
  let state=begin(ep01)
  state=click(state,'줍기','ticketGround')
  state=click(state,'보기','@ticket')
  state=click(state,'보기','timetable')
  state=click(state,'주기','master','ticket')
  state=click(state,'이동','village')
  while(state.dialogue)state=nextLine(state)
  assert.equal(state.score,100)
  assert.equal(state.complete,true)
  state=advanceChapter(ep01,state)
  assert.equal(state.scene,'shop')
  assert.deepEqual(state.chapterScores,[100])
  assert.equal(state.inventory.includes('ticket'),true)
  state=click(state,'보기','@ticket')
  state=click(state,'보기','shopLedger')
  state=click(state,'사용','shopCounter','ticket')
  state=click(state,'이동','shopExit')
  state=click(state,'보기','cargoLog')
  state=click(state,'주기','platformMaster','ticket')
  assert.equal(state.episodeComplete,true)
  assert.equal(state.score,100)
  assert.deepEqual(state.chapterScores,[100,100])
})

test('나머지 여덟 편을 독립적으로 100점 엔딩까지 진행하고 중복 지급을 막는다', () => {
  for(const ep of episodeList.slice(1)){
    const obj=(scene,id)=>ep.scenes[scene].objects.find(item=>item.id===id)
    const play=(state,verb,scene,id,item)=>interact(ep,state,verb,obj(scene,id)??id,item).state
    let state=begin(ep)
    state=play(state,'보기','first','clue')
    state=play(state,'줍기','first','item')
    const before=state.score
    state=play(state,'줍기','first','item')
    assert.equal(state.score,before,ep.id)
    if(ep.id==='ep02'){
      state=play(state,'줍기','first','fragment')
      state=play(state,'사용','first','@fragment','evidence')
      assert.equal(state.inventory.includes('combined'),true)
    }else state=play(state,'사용','first','use','evidence')
    state=play(state,'이동','first','exit')
    assert.equal(state.scene,'second',ep.id)
    state=play(state,'보기','second','clue2')
    state=play(state,'주기','second','npc',ep.id==='ep02'?'combined':'evidence')
    if(ep.id==='ep06'){
      assert.equal(state.challenge.id,'tv_tune')
      state=chooseChallenge(ep,state,0).state
      assert.equal(state.challenge.step,0)
      for(const answer of [1,1,1])state=chooseChallenge(ep,state,answer).state
    }
    assert.equal(state.episodeComplete,true,ep.id)
    assert.equal(state.score,100,ep.id)
    assert.deepEqual(state.chapterScores,[100],ep.id)
  }
})

test('v1 완료 저장을 마이그레이션하고 편별 저장을 격리한다', () => {
  const memory=new Map()
  globalThis.localStorage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)}
  const old=begin(ep01)
  const legacy={...old,version:1,complete:true,score:100}
  delete legacy.chapter
  delete legacy.chapterScores
  delete legacy.episodeComplete
  memory.set('bonggu77.progress.v1',JSON.stringify(legacy))
  const migrated=restore(episodes,'ep01')
  assert.equal(migrated.version,2)
  assert.deepEqual(migrated.chapterScores,[100])
  const other=begin(episodes.ep02)
  save(other)
  assert.deepEqual(restore(episodes,'ep01'),migrated)
  assert.deepEqual(restore(episodes,'ep02'),other)
  assert.equal(restore(episodes).episode,'ep02')
})
