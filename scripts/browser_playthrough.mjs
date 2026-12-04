// Browser QA fallback when BrowserOS neo and CUA are unavailable.
// Requires a local playwright-core installation; set PLAYWRIGHT_CORE_PATH if elsewhere.
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const path=process.env.PLAYWRIGHT_CORE_PATH ??
  '/Users/mywellplus_release/Desktop/golden-line-master/node_modules/playwright-core/index.mjs'
const {chromium}=await import(pathToFileURL(path).href)
const browser=await chromium.launch({
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],
})
const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1})
const problems=[]
page.on('pageerror',error=>problems.push(error.message))
page.on('response',response=>{
  if(response.status()>=400&&response.url().includes('/assets/'))problems.push(`${response.status()} ${response.url()}`)
})
mkdirSync('screenshots/qa',{recursive:true})
const origin='http://127.0.0.1:5173/'
const drain=async()=>{
  for(let n=0;n<15;n++){
    const button=page.locator('.dialogue-next')
    if(!await button.count())break
    await button.click()
  }
}
const score=async n=>{
  await page.waitForFunction(expected=>document.querySelector('.score')?.textContent?.split('/')[0]===String(expected).padStart(3,'0'),n)
}
const object=async(name,n)=>{
  await page.getByRole('button',{name,exact:true}).click()
  if(n!==undefined)await score(n)
}
const inventory=async(name,n)=>{
  await page.getByRole('button',{name,exact:true}).click()
  if(n!==undefined)await score(n)
}
await page.goto(origin)
await page.getByRole('heading',{name:'77년생 김봉구'}).waitFor()
await page.screenshot({path:'screenshots/qa/title.png'})
await page.getByRole('button',{name:'새로운 게임'}).click()
await drain()
await page.screenshot({path:'screenshots/qa/station.png'})
await object('떨어진 승차권',15)
await inventory('승차권',30)
await object('열차 시간표',50)
await object('역무원',80)
await drain()
await object('마을 방향 표지판',100)
await drain()
console.log('station complete UI',await page.locator('h2').allTextContents(),await page.locator('.dialogue-next').count())
await page.screenshot({path:'screenshots/qa/station-after-click.png'})
await page.getByRole('heading',{name:'청산역의 마지막 승차권'}).waitFor()
await page.screenshot({path:'screenshots/qa/station-ending.png'})
await page.getByRole('button',{name:'다음 챕터'}).click()
await drain()
await inventory('승차권',20)
await object('삼천상회 장부',40)
await object('가게 계산대',60)
await object('화물 승강장 길')
await page.getByText('옛 화물 승강장',{exact:true}).first().waitFor()
await object('화물 인계 기록',80)
await object('역무원',100)
await drain()
await page.getByRole('heading',{name:'자정 표의 주인'}).waitFor()
await page.screenshot({path:'screenshots/qa/ep01-ending.png'})
for(let n=2;n<=9;n++){
  await page.getByRole('button',{name:'다음 편'}).click()
  await drain()
  // The guided highlight names the scene-specific clue.
  const clue=page.locator('.hotspot.guided-target')
  await clue.click()
  await score(20)
  await page.locator('.hotspot.guided-target').click()
  await score(40)
  if(n===2){
    await page.locator('.hotspot.guided-target').click()
    await page.locator('.slot.guided-slot').click()
  }else{
    await page.locator('.hotspot.guided-target').click()
  }
  await score(60)
  const oldScene=await page.locator('.status-location').textContent()
  await page.locator('.hotspot.guided-target').click()
  await page.waitForFunction(previous=>document.querySelector('.status-location')?.textContent!==previous,oldScene)
  await page.locator('.hotspot.guided-target').click()
  await score(80)
  await page.locator('.hotspot.guided-target').click()
  if(n===6){
    await page.getByRole('group',{name:'미니게임'}).waitFor()
    for(const answer of ['− 표시를 스프링 쪽','노란 테이프','7번']){
      await page.getByRole('button',{name:answer,exact:true}).click()
    }
  }
  await score(100)
  await drain()
  await page.locator('.ending h2').waitFor()
  const title=await page.locator('.ending h2').textContent()
  console.log(`EP.${String(n).padStart(2,'0')} ending: ${title}`)
}
await page.getByRole('button',{name:'에피소드 목록'}).click()
await page.getByRole('heading',{name:'에피소드 선택'}).waitFor()
await page.screenshot({path:'screenshots/qa/episodes.png'})
const completed=await page.locator('.episode-row small').allTextContents()
if(completed.filter(text=>text.includes('완료')).length!==9)
  problems.push('Nine completed episodes not visible in selector')
await page.setViewportSize({width:390,height:844})
await page.screenshot({path:'screenshots/qa/mobile-episodes.png'})
const monitor=await page.locator('.game-wrap').boundingBox()
if(!monitor||monitor.x<0||monitor.x+monitor.width>390||monitor.y<0||monitor.y+monitor.height>844)
  problems.push('Mobile layout clipped')
await browser.close()
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log('Browser playthrough completed; screenshots in screenshots/qa')
