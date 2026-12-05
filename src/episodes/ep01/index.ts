import { asset, type Episode, type Hotspot, type Rule } from '../../engine/types.ts'
import { dialogues } from './dialogues.ts'

const objects: Hotspot[] = [
  {id:'sign', name:'청산역 간판', area:[165,89,182,45], approach:[257,229]},
  {id:'door', name:'출입문', area:[223,137,70,79], approach:[260,235]},
  {id:'timetable', name:'열차 시간표', area:[317,145,46,59], approach:[343,229]},
  {id:'bench', name:'벤치', area:[88,174,106,53], approach:[149,239]},
  {id:'master', name:'역무원', area:[376,146,49,88], approach:[365,240], actor:'stationmaster'},
  {id:'ticketGround', name:'떨어진 승차권', area:[228,246,55,38], approach:[236,264], hideAfter:'picked', art:asset('items/ticket.png','ticket.png')},
  {id:'village', name:'마을 방향 표지판', area:[528,153,110,92], approach:[582,241]},
]

const shopObjects: Hotspot[] = [
  {id:'shopLedger',name:'삼천상회 장부',area:[290,143,80,66],approach:[327,237]},
  {id:'shopCounter',name:'가게 계산대',area:[193,155,85,72],approach:[236,242]},
  {id:'shopExit',name:'화물 승강장 길',area:[527,160,105,82],approach:[568,250]},
]
const platformObjects: Hotspot[] = [
  {id:'cargoLog',name:'화물 인계 기록',area:[244,152,88,65],approach:[287,244]},
  {id:'cargoBox',name:'낡은 화물 상자',area:[344,177,88,65],approach:[380,247]},
  {id:'platformMaster',name:'역무원',area:[456,148,52,88],approach:[440,245],actor:'stationmaster'},
]

const rules: Rule[] = [
  {scene:'shop',target:'@ticket',verb:'보기',dialogue:'backDigits',flag:'backRead',points:20},
  {scene:'shop',target:'shopLedger',verb:'보기',dialogue:'shopLedger',flag:'ledgerRead',points:20},
  {scene:'shop',target:'shopCounter',verb:'사용',item:'ticket',requires:['backRead','ledgerRead'],dialogue:'shopMatch',flag:'shopMatched',points:20},
  {scene:'shop',target:'shopExit',verb:'이동',requires:['shopMatched'],dialogue:'platformRoad',sceneTo:'platform',flag:'platformReached'},
  {scene:'shop',target:'shopExit',verb:'이동',dialogue:'cargoEarly'},
  {scene:'platform',target:'cargoLog',verb:'보기',dialogue:'cargoRecord',flag:'recordRead',points:20},
  {scene:'platform',target:'platformMaster',verb:'주기',item:'ticket',requires:['recordRead'],dialogue:'cargoFinish',flag:'cargoSolved',points:20,complete:true,sound:'train'},
  {scene:'platform',target:'platformMaster',verb:'주기',item:'ticket',dialogue:'cargoEarly'},
  {target:'ticketGround', verb:'보기', dialogue:'ticketGround'},
  {target:'ticketGround', verb:'줍기', dialogue:'ticketTake', add:'ticket', flag:'picked', points:15, sound:'item_get'},
  {target:'@ticket', verb:'보기', dialogue:'ticketInspect', flag:'ticketRead', points:15},
  {target:'@map', verb:'사용', dialogue:'mapUse'},
  {target:'village', verb:'사용', item:'map', dialogue:'mapUse'},
  {target:'timetable', verb:'보기', requires:['ticketRead'], dialogue:'timetableClue', flag:'timeChecked', points:20},
  {target:'timetable', verb:'보기', dialogue:'timetable'},
  {target:'master', verb:'대화', requires:['mapFound'], dialogue:'masterAgain'},
  {target:'master', verb:'대화', dialogue:'masterTalk'},
  {target:'master', verb:'보기', dialogue:'masterLook'},
  ...(['주기', '사용'] as const).flatMap(verb => [
    {target:'master', verb, item:'ticket', requires:['ticketRead','timeChecked'], dialogue:'mapShow', add:'map', remove:'ticket', flag:'mapFound', points:30, sound:'item_get'},
    {target:'master', verb, item:'ticket', requires:['ticketRead'], dialogue:'masterTimetable'},
    {target:'master', verb, item:'ticket', dialogue:'masterEarly'},
  ]),
  {target:'master', verb:'주기', item:'coin', dialogue:'coinGive'},
  {target:'master', verb:'주기', item:'map', dialogue:'mapGive'},
  {target:'door', verb:'보기', dialogue:'doorLook'},
  {target:'door', verb:'열기', dialogue:'doorOpen'},
  {target:'door', verb:'닫기', dialogue:'doorClose'},
  {target:'bench', verb:'보기', dialogue:'benchLook'},
  {target:'bench', verb:'밀기', dialogue:'benchPush'},
  {target:'sign', verb:'보기', dialogue:'stationLook'},
  {target:'village', verb:'보기', dialogue:'villageLook'},
  {target:'village', verb:'이동', requires:['mapFound'], dialogue:'villageExit', flag:'villageReached', points:20, complete:true, sound:'train'},
  {target:'village', verb:'이동', dialogue:'villageEarly'},
  {target:'*', verb:'사용', item:'coin', dialogue:'coinUse'},
  {target:'*', verb:'사용', item:'ticket', dialogue:'ticketUse'},
]

export const ep01: Episode = {
  id:'ep01', number:'01', year:'1988', title:'사라진 마지막 열차',
  date:'1988.09.16', start:'station', opening:'arrival',
  ending:{title:'청산역의 마지막 승차권', text:'약도를 챙긴 봉구는 삼천상회가 있는 마을로 향했다.', foot:'그날 자정, 청산역에는 열차가 왔을까?'},
  initialItems:['coin'],
  player:{idle:asset('characters/ep01-modern/bonggu.png','bonggu-idle.png'), walk:asset('characters/ep01-modern/bonggu-walk.png','bonggu-walk.png'), talk:asset('characters/ep01-modern/bonggu.png','bonggu-talk.png'), frames:4, size:[78,122]},
  actors:{stationmaster:{idle:asset('characters/ep01-modern/stationmaster.png','master-idle.png'), talk:asset('characters/ep01-modern/stationmaster.png','master-talk.png'), size:[82,142]}},
  scenes:{station:{
    name:'청산역', background:asset('backgrounds/ep01/clay/station-clay.png','station.png'),
    foreground:asset('backgrounds/ep01/clay/station-foreground.svg'), model:asset('3d/ep01/chungsan-station.glb'), perspective:{far:.82,near:1.08},
    music:'/assets/music/station.ogg', spawn:[164,271], walkArea:[[51,214],[578,214],[614,299],[26,299]], objects,
  },shop:{name:'삼천상회',background:asset('backgrounds/ep01/modern/shop.png','station.png'),
    music:'/assets/music/station.ogg',spawn:[110,270],walkArea:[[30,216],[612,216],[628,299],[19,299]],objects:shopObjects},
  platform:{name:'옛 화물 승강장',background:asset('backgrounds/ep01/modern/platform.png','station.png'),
    music:'/assets/music/station.ogg',spawn:[92,270],walkArea:[[30,216],[612,216],[628,299],[19,299]],objects:platformObjects}},
  items:{
    ticket:{name:'승차권', art:asset('items/ticket.png','ticket.png'), description:'청산역에서 발견한 낡은 종이 승차권.'},
    coin:{name:'100원 동전', art:asset('items/coin.png','coin.png'), description:'할머니가 잔돈으로 남겨 준 100원이다.'},
    map:{name:'삼천상회 약도', art:asset('items/map.png','map.png'), description:'전봇대 두 개를 지나 오른쪽. 동그라미 친 곳은 삼천상회다.'},
  },
  dialogues, rules,
  chapters:[
    {start:'station',ending:{title:'청산역의 마지막 승차권',text:'약도를 챙긴 봉구는 삼천상회가 있는 마을로 향했다.',foot:'그날 자정, 청산역에는 열차가 왔을까?'}},
    {start:'shop',opening:'shopArrival',grant:['ticket'],ending:{title:'자정 표의 주인',text:'0312번은 여객표가 아니라 오래된 화물 인계 번호였다. 역무원은 봉구의 할머니를 기다리고 있었다.',foot:'집에 가면 할머니에게 그날 밤 이야기를 물어봐야겠다.'}},
  ],
  hints:[
    {until:'picked', guide:{target:'ticketGround',verb:'줍기',instruction:'발밑의 승차권을 눌러 주워 보자.'}, text:['봉구 발밑 근처에 종이 한 장이 있다.', '‘줍기’를 고르고 역 앞 승차권을 누르자.']},
    {until:'ticketRead', guide:{target:'@ticket',verb:'보기',instruction:'가방에 넣은 승차권을 눌러 적힌 시각을 읽자.'}, text:['주운 물건에 적힌 글씨를 읽어 보자.', '‘보기’를 고르고 인벤토리의 승차권을 누르자.']},
    {until:'timeChecked', guide:{target:'timetable',verb:'보기',instruction:'출입문 오른쪽 시간표에서 자정 열차를 찾아보자.'}, text:['자정에 출발하는 열차가 실제로 있는지 확인하자.', '‘보기’를 고르고 출입문 오른쪽 열차 시간표를 누르자.']},
    {until:'mapFound', guide:{target:'master',verb:'주기',item:'ticket',instruction:'역무원을 눌러 자정 승차권을 보여주자.'}, text:['역무원에게 이상한 승차권을 보여주자.', '‘주기’ → 인벤토리 승차권 → 역무원 순으로 누르자.']},
    {until:'villageReached', guide:{target:'village',verb:'이동',instruction:'오른쪽 마을 표지판을 눌러 삼천상회로 가자.'}, text:['약도를 받았으니 삼천상회로 갈 차례다.', '‘이동’을 고르고 오른쪽의 마을 방향 표지판을 누르자.']},
    {until:'backRead',guide:{target:'@ticket',verb:'보기',instruction:'돌려받은 승차권의 뒷면을 살펴보자.'},text:['표 뒷면에 작은 숫자가 보인다.','인벤토리 승차권을 눌러 뒷면 숫자를 확인하자.']},
    {until:'ledgerRead',guide:{target:'shopLedger',verb:'보기',instruction:'삼천상회 장부의 같은 번호를 찾자.'},text:['가게 장부에 숫자가 적혀 있다.','계산대 옆 장부를 눌러 번호를 대조하자.']},
    {until:'shopMatched',guide:{target:'shopCounter',verb:'사용',item:'ticket',instruction:'승차권을 계산대의 장부와 대조하자.'},text:['표와 장부를 직접 대조하자.','승차권을 고른 뒤 계산대에 사용하자.']},
    {until:'platformReached',guide:{target:'shopExit',verb:'이동',instruction:'화물 승강장으로 가 보자.'},text:['표의 숫자를 확인했으니 옛 승강장으로 가자.','오른쪽의 화물 승강장 길을 눌러 이동하자.']},
    {until:'recordRead',guide:{target:'cargoLog',verb:'보기',instruction:'화물 승강장의 인계 기록을 읽자.'},text:['옛 승강장에 남은 기록을 찾아보자.','화물 인계 기록을 눌러 받는 사람을 확인하자.']},
    {until:'cargoSolved',guide:{target:'platformMaster',verb:'주기',item:'ticket',instruction:'역무원에게 기록과 표를 함께 보여주자.'},text:['기록을 확인했으니 역무원에게 묻자.','승차권을 고르고 역무원에게 주자.']},
  ],
}
