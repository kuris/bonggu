import { asset, type Episode, type Hotspot, type Rule } from '../engine/types.ts'

type Story = {
  id:string; number:string; year:string; date:string; title:string
  first:string; second:string; clue:string; clueText:string
  item:string; itemText:string; use:string; useText:string
  secondClue:string; secondText:string; finish:string; finishText:string
  opening:string; wrong:string; ending:string; foot:string
}

const stories:Story[] = [
  {id:'ep02',number:'02',year:'1992',date:'1992.08.08',title:'오락실의 제왕',
   first:'동네 오락실',second:'수리 가게',clue:'순위 사진',clueText:'1등 기계의 흠집은 왼쪽 아래. 사진 속 기록판은 오른쪽 기계 것이다.',
   item:'사진 조각',itemText:'기록판 번호가 잘린 사진 조각이다.',use:'찢어진 사진',useText:'두 조각을 붙였다. 기록판 번호 204가 선명하다.',
   secondClue:'수리표',secondText:'204번 기계는 결승 전날 수리 가게로 옮겨졌다.',finish:'수리공',finishText:'수리공이 204번 기록판을 돌려줬다. 최고점은 지워진 게 아니라 다른 기계에 있었다.',
   opening:'결승 직전 최고점 기록이 사라졌다! 두 대의 기계부터 구분해야 한다.',wrong:'동전을 주먹으로 넣어도 최고점은 돌아오지 않는다.',
   ending:'제왕의 기록판',foot:'봉구의 이름은 2등에 남았다. 꽤 괜찮은 결과다.'},
  {id:'ep03',number:'03',year:'1995',date:'1995.11.07',title:'첫사랑과 수능',
   first:'교실',second:'문방구',clue:'쪽지',clueText:'쪽지에는 문방구 뒤편에서 만나자는 말과 필통 주인의 별명이 적혀 있다.',
   item:'바뀐 필통',itemText:'봉구 것과 똑같이 생겼지만 안쪽에 작은 별 스티커가 있다.',use:'자리표',useText:'자리표의 별명과 쪽지를 대조했다. 필통 주인이 누구인지 알겠다.',
   secondClue:'문방구 영수증',secondText:'별 스티커는 오늘 그 친구가 문방구에서 샀다.',finish:'필통 주인',finishText:'필통을 돌려주고 직접 물었다. 쪽지는 봉구에게 쓴 것이 아니었다.',
   opening:'필통 하나가 바뀌었다. 그 속의 쪽지가 오해를 키우기 전에 주인을 찾자.',wrong:'수능 답을 외워도 필통 주인은 알 수 없다.',
   ending:'쪽지의 진짜 주인',foot:'봉구는 고백 대신 영수증을 내밀었다.'},
  {id:'ep04',number:'04',year:'1997',date:'1997.12.12',title:'아버지의 비밀 통장',
   first:'봉구의 집',second:'청산 시장',clue:'통장 기록',clueText:'매달 12일 같은 금액이 입금됐다. 출처는 적히지 않았다.',
   item:'낡은 영수증',itemText:'시장 상인 이름과 날짜가 12일로 적힌 영수증이다.',use:'가계부',useText:'영수증과 가계부의 날짜가 맞는다. 아버지는 시장에 다녀오셨다.',
   secondClue:'시장 메모',secondText:'메모에는 동네 아이들 학용품 공동 구매라고 적혀 있다.',finish:'시장 상인',finishText:'아버지가 모은 돈은 어려운 이웃의 학용품을 위한 것이었다. 가족에게도 이제 말하기로 했다.',
   opening:'아버지의 통장에 수상한 입금 메모가 남았다. 날짜부터 맞춰 보자.',wrong:'통장을 흔들어도 비밀은 떨어지지 않는다.',
   ending:'통장의 비밀',foot:'가족은 그날 시장에서 연필 한 묶음을 더 샀다.'},
  {id:'ep05',number:'05',year:'2001',date:'2001.06.21',title:'수상한 야간근무',
   first:'야간 근무실',second:'창고',clue:'교대 일지',clueText:'아무도 기억하지 못하는 서명은 매번 00:15에 나타났다.',
   item:'창고 열쇠',itemText:'인수인계 서랍 속 오래된 창고 열쇠다.',use:'교대표',useText:'교대표와 일지를 겹치니 서명이 물품 점검 시간과 맞는다.',
   secondClue:'물품 위치표',secondText:'밤마다 바뀐 물품은 아침 배송을 위해 앞으로 옮겨졌다.',finish:'동료',finishText:'보이지 않던 서명의 주인은 새벽 배송을 돕던 계약직 동료였다.',
   opening:'야간 일지에 낯선 서명이 있다. 유령보다 무서운 건 빠진 인수인계다.',wrong:'문을 세게 두드려도 야간 수당은 늘지 않는다.',
   ending:'열다섯 분의 근무자',foot:'다음 일지에는 그 동료의 이름을 또박또박 적었다.'},
  {id:'ep06',number:'06',year:'2002',date:'2002.06.18',title:'월드컵 대소동',
   first:'동네 호프집',second:'전파사',clue:'TV 모델표',clueText:'화면 뒤에는 모델명 한빛 88이라고 적혀 있다.',
   item:'건전지',itemText:'자판기 옆에서 찾은 새 AA 건전지 두 개다.',use:'낡은 리모컨',useText:'건전지를 넣었지만 버튼 배열이 다르다. 전파사에서 맞는 리모컨을 찾자.',
   secondClue:'리모컨 목록',secondText:'한빛 88에 맞는 리모컨은 노란 테이프가 붙은 것이다.',finish:'전파사 주인',finishText:'맞는 리모컨을 받아 채널을 켰다. 동네 사람들이 첫 장면을 함께 봤다.',
   opening:'경기 시작까지 몇 분 안 남았다. TV와 리모컨부터 확인하자.',wrong:'응원 함성만으로 채널은 바뀌지 않는다.',
   ending:'화면이 켜진 순간',foot:'봉구의 만세는 중계보다 반 박자 빨랐다.'},
  {id:'ep07',number:'07',year:'2005',date:'2005.03.04',title:'퇴근의 비밀',
   first:'사무실',second:'당직실',clue:'출력 대기표',clueText:'빠진 문서는 마지막이 아니라 두 번째로 출력됐다.',
   item:'바뀐 문서철',itemText:'퇴근 직전 누군가 바꿔 놓은 낡은 문서철이다.',use:'프린터',useText:'출력 순서대로 종이를 맞추니 문서는 버려진 게 아니라 당직실로 갔다.',
   secondClue:'당직 기록',secondText:'매일 같은 동료가 남아 책상과 문서철을 정리했다.',finish:'동료',finishText:'문서를 찾았다. 동료는 남몰래 부서의 뒷정리를 하고 있었다.',
   opening:'퇴근 직전 문서 한 장이 사라졌다. 프린터가 마지막으로 뱉은 종이를 보자.',wrong:'프린터를 밀어도 야근은 빨리 끝나지 않는다.',
   ending:'퇴근 뒤의 한 사람',foot:'다음 날 봉구는 당직실에 커피를 한 잔 놓았다.'},
  {id:'ep08',number:'08',year:'2009',date:'2009.05.16',title:'사라진 결혼반지',
   first:'예식장 대기실',second:'사진관',clue:'리본 사진',clueText:'반지 상자 사진에는 파란 리본이 묶여 있다.',
   item:'접수표',itemText:'사진관과 예식장의 두 이름이 뒤바뀐 접수표다.',use:'빈 상자',useText:'접수표와 리본 색을 맞췄다. 상자 두 개가 서로 바뀌었다.',
   secondClue:'사진 원본',secondText:'원본 사진에 진짜 상자 주인의 이름표가 보인다.',finish:'사진사',finishText:'사진사와 함께 두 상자를 주인에게 돌려줬다. 봉구 혼자서는 못 찾았을 것이다.',
   opening:'식 시작 전에 반지 상자가 바뀌었다. 사진과 접수표부터 찾자.',wrong:'빈 상자를 흔들어도 반지는 생기지 않는다.',
   ending:'두 상자의 주인',foot:'반지는 제시간에 도착했고 봉구는 한숨을 늦게 쉬었다.'},
  {id:'ep09',number:'09',year:'2026',date:'2026.09.16',title:'인생은 아직 진행 중',
   first:'봉구의 집',second:'옛 청산역',clue:'낡은 승차권',clueText:'1988년의 자정 승차권. 뒷면의 0312가 아직도 보인다.',
   item:'옛 약도',itemText:'삼천상회로 가는 손그림 약도. 종이만 낡고 길은 남아 있다.',use:'현재 지도',useText:'약도를 현재 지도에 겹치니 옛 역의 화물 승강장 자리가 보인다.',
   secondClue:'역사 안내판',secondText:'옛 승강장은 마을 기억 전시실이 되었다. 0312번 배달 기록도 보관 중이다.',finish:'전시실 관리인',finishText:'봉구는 할머니의 이야기를 다시 읽었다. 그 밤은 끝났고, 기다린 사람들의 삶은 계속됐다.',
   opening:'마흔아홉의 봉구가 낡은 표를 다시 발견했다. 그때의 약도와 지금 지도를 맞춰 보자.',wrong:'세월은 밀어도 돌아가지 않는다.',
   ending:'아직 끝나지 않은 이야기',foot:'봉구는 새 종이에 다음 목적지를 적었다.'},
]

const player = (id:string):Episode['player'] => ({
  idle:asset(`characters/${id}/bonggu-idle.png`,'bonggu-idle.png'),
  talk:asset(`characters/${id}/bonggu-talk.png`,'bonggu-talk.png'),
  walk:asset(`characters/${id}/bonggu-walk.png`,'bonggu-walk.png'),
  frames:4,size:[52,66],
})
const npc = {idle:asset('characters/stationmaster/idle.png','master-idle.png'),
  talk:asset('characters/stationmaster/talk.png','master-talk.png'),size:[49,80] as [number,number]}
const walkArea:[[number,number],[number,number],[number,number],[number,number]] =
  [[30,214],[610,214],[624,299],[18,299]]

function josa(word:string, pair:'으로/로'|'을/를'|'과/와') {
  const ch = word.trim().at(-1)
  const code = ch ? ch.charCodeAt(0) - 0xAC00 : -1
  const jong = code >= 0 && code <= 11171 ? code % 28 : 0
  if (pair === '으로/로') return word + (jong > 0 && jong !== 8 ? '으로' : '로')
  if (pair === '을/를') return word + (jong > 0 ? '을' : '를')
  return word + (jong > 0 ? '과' : '와')
}

function build(s:Story):Episode {
  const photoPuzzle = s.id === 'ep02'
  const finalItem = photoPuzzle ? 'combined' : 'evidence'
  const firstObjects:Hotspot[] = [
    {id:'clue',name:s.clue,area:[78,156,108,66],approach:[145,242]},
    {id:'item',name:s.item,area:[222,184,60,42],approach:[251,244],hideAfter:'itemTaken',
      art:asset(`items/${s.id}/item.png`,'ticket.png')},
    {id:'use',name:s.use,area:[318,151,105,78],approach:[361,242]},
    {id:'exit',name:s.second+' 방향',area:[526,155,102,88],approach:[567,248]},
    ...(photoPuzzle ? [{id:'fragment',name:'나머지 사진 조각',area:[440,184,60,42] as [number,number,number,number],approach:[464,244] as [number,number],hideAfter:'fragmentTaken',art:asset('items/ep02/fragment.png','ticket.png')}] : []),
  ]
  const secondObjects:Hotspot[] = [
    {id:'clue2',name:s.secondClue,area:[95,157,112,72],approach:[149,243]},
    {id:'npc',name:s.finish,area:[395,144,62,90],approach:[379,244],actor:'helper'},
  ]
  const dialogues:Episode['dialogues'] = {
    opening:[{speaker:'봉구',text:s.opening}], clue:[{speaker:'봉구',text:s.clueText}],
    taken:[{speaker:'봉구',text:s.itemText}], use:[{speaker:'봉구',text:s.useText}],
    fragment:[{speaker:'봉구',text:'나머지 사진 조각을 찾았다. 두 조각의 찢어진 선이 맞는다.'}],
    exit:[{speaker:'봉구',text:josa(s.second,'으로/로')+' 가자.'}],
    early:[{speaker:'봉구',text:'먼저 '+josa(s.clue,'과/와')+' '+josa(s.item,'을/를')+' 확인해야겠다.'}],
    clue2:[{speaker:'봉구',text:s.secondText}],
    finish:[{speaker:s.finish,text:s.finishText},{speaker:'봉구',text:'이제야 사건의 앞뒤가 맞는다.'}],
    finalEarly:[{speaker:'봉구',text:s.secondClue+'부터 살펴봐야 한다.'}],
    wrong:[{speaker:'봉구',text:s.wrong}],
    needItem:[{speaker:'봉구',text:'가방에서 사용할 물건을 먼저 고르자.'}],
  }
  const rules:Rule[] = [
    {scene:'first',target:'clue',verb:'보기',dialogue:'clue',flag:'clueRead',points:20},
    {scene:'first',target:'item',verb:'줍기',dialogue:'taken',flag:'itemTaken',points:20,add:'evidence',sound:'item_get'},
    ...(photoPuzzle ? [
      {scene:'first',target:'fragment',verb:'줍기',dialogue:'fragment',flag:'fragmentTaken',add:'fragment',sound:'item_get'},
      {scene:'first',target:'@fragment',verb:'사용',item:'evidence',requires:['clueRead','fragmentTaken'],dialogue:'use',flag:'firstSolved',points:20,add:'combined',remove:'evidence'},
    ] as Rule[] : [
      {scene:'first',target:'use',verb:'사용',item:'evidence',requires:['clueRead'],dialogue:'use',flag:'firstSolved',points:20},
      {scene:'first',target:'use',verb:'사용',item:'evidence',dialogue:'early'},
    ] as Rule[]),
    {scene:'first',target:'exit',verb:'이동',requires:['firstSolved'],dialogue:'exit',sceneTo:'second',flag:'secondReached'},
    {scene:'first',target:'exit',verb:'이동',dialogue:'early'},
    {scene:'second',target:'clue2',verb:'보기',dialogue:'clue2',flag:'secondRead',points:20},
    {scene:'second',target:'npc',verb:'주기',item:finalItem,requires:['secondRead'],dialogue:'finish',flag:'solved',points:20,complete:true,
      ...(s.id==='ep06'?{challenge:'tv_tune'}:{})},
    {scene:'second',target:'npc',verb:'주기',item:finalItem,dialogue:'finalEarly'},
    {target:'use',verb:'밀기',dialogue:'wrong'},
    {target:'npc',verb:'밀기',dialogue:'wrong'},
  ]
  const guide = (target:string,verb:Rule['verb'],instruction:string,item?:string) =>
    ({target,verb,instruction,...(item?{item}:{})})
  const photoHints:Episode['hints'] = photoPuzzle ? [
    {until:'fragmentTaken',guide:guide('fragment','줍기','나머지 사진 조각을 챙기자.'),text:['다른 사진 조각도 있다.','두 번째 조각을 줍자.']},
  ] : []
  return {
    id:s.id,number:s.number,year:s.year,title:s.title,date:s.date,start:'first',opening:'opening',
    ending:{title:s.ending,text:s.finishText,foot:s.foot},
    initialItems:[],player:player(s.id),actors:{helper:npc},
    scenes:{
      first:{name:s.first,background:asset(`backgrounds/${s.id}/first.png`,'station.png'),
        music:`/assets/music/${s.id}.ogg`,spawn:[80,269],walkArea,objects:firstObjects},
      second:{name:s.second,background:asset(`backgrounds/${s.id}/second.png`,'station.png'),
        music:`/assets/music/${s.id}.ogg`,spawn:[80,269],walkArea,objects:secondObjects},
    },
    items:{evidence:{name:s.item,art:asset(`items/${s.id}/item.png`,'ticket.png'),description:s.itemText},
      ...(photoPuzzle ? {fragment:{name:'나머지 사진 조각',art:asset('items/ep02/fragment.png','ticket.png'),description:'사진의 오른쪽 조각.'},
        combined:{name:'완성된 순위 사진',art:asset('items/ep02/combined.png','map.png'),description:s.useText}} : {})},
    dialogues,rules,
    ...(s.id==='ep06' ? {challenges:{tv_tune:{title:'TV 신호 맞추기',retry:'지직! 조합이 맞지 않는다. 다시 해 보자.',steps:[
      {prompt:'건전지를 어느 방향으로 넣을까?',choices:['+ 표시를 스프링 쪽','− 표시를 스프링 쪽'],answer:1},
      {prompt:'한빛 88에 맞는 리모컨은?',choices:['빨간 스티커','노란 테이프','파란 끈'],answer:1},
      {prompt:'중계가 나오는 채널을 찾자.',choices:['3번','7번','11번'],answer:1},
    ]}}} : {}),
    hints:[
      {until:'clueRead',guide:guide('clue','보기',josa(s.clue,'을/를')+' 살펴보자.'),text:[s.clue+'에 단서가 있다.','‘보기’로 '+josa(s.clue,'을/를')+' 누르자.']},
      {until:'itemTaken',guide:guide('item','줍기',josa(s.item,'을/를')+' 챙기자.'),text:[s.item+'을(를) 가져갈 수 있다.','‘줍기’로 '+josa(s.item,'을/를')+' 누르자.']},
      ...photoHints,
      {until:'firstSolved',guide:guide(photoPuzzle?'@fragment':'use','사용',photoPuzzle?'두 사진 조각을 붙이자.':s.use+'에 '+josa(s.item,'을/를')+' 사용하자.','evidence'),text:[josa(s.use,'과/와')+' 단서를 연결하자.',photoPuzzle?'사진 조각을 고르고 다른 조각에 사용하자.':'가방의 '+josa(s.item,'을/를')+' 고르고 '+s.use+'에 사용하자.']},
      {until:'secondReached',guide:guide('exit','이동',josa(s.second,'으로/로')+' 이동하자.'),text:[s.second+'에서 나머지를 확인하자.','오른쪽 출구를 눌러 이동하자.']},
      {until:'secondRead',guide:guide('clue2','보기',josa(s.secondClue,'을/를')+' 살펴보자.'),text:[s.secondClue+'에 마지막 단서가 있다.','‘보기’로 '+josa(s.secondClue,'을/를')+' 누르자.']},
      {until:'solved',guide:guide('npc','주기',s.finish+'에게 '+josa(s.item,'을/를')+' 보여주자.',finalItem),text:[s.finish+'에게 증거를 보여주자.','가방의 '+josa(s.item,'을/를')+' 고르고 '+s.finish+'에게 주자.']},
    ],
  }
}

export const seriesEpisodes = stories.map(build)
