import { writeFileSync } from 'node:fs'
import { episodeList } from '../src/episodes/index.ts'

const model = 'mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit'
const voices = {
  narrator:{instruct:'Korean-speaking adult narrator, calm clear storytelling voice with a trace of warm mystery, natural pacing.',seed:7701},
  bonggu_child:{instruct:'Korean-speaking curious 11 to 15 year-old boy, light youthful male voice, lively questions and comic sincerity, natural Korean speech.',seed:7711},
  bonggu_teen:{instruct:'Korean-speaking teenage boy about 18 years old, bright slightly awkward male voice, quick thoughts and sincere emotion, natural Korean speech.',seed:7718},
  bonggu_adult:{instruct:'Korean-speaking adult man in his late twenties or thirties, everyday conversational male voice, dry humor, observant and warm, natural Korean speech.',seed:7730},
  bonggu_middle:{instruct:'Korean-speaking middle-aged man aged 49, thoughtful warm male voice, a little weathered, subtle humor and nostalgia, natural Korean speech.',seed:7749},
  stationmaster:{instruct:'Korean-speaking middle-aged male rural railway stationmaster in 1988, low dry matter-of-fact voice, reserved and slightly gruff, hints at a secret, short careful pauses, natural Korean speech.',seed:7788},
  helper:{instruct:'Korean-speaking adult local resident, distinct friendly conversational voice with practical confidence, natural Korean speech.',seed:7790},
}
function voiceFor(ep,line) {
  if (!line.speaker) return 'narrator'
  if (line.speaker === '역무원') return 'stationmaster'
  if (line.speaker === '봉구') {
    const age = Number(ep.year)-1977
    return age < 17 ? 'bonggu_child' : age < 21 ? 'bonggu_teen' : age < 45 ? 'bonggu_adult' : 'bonggu_middle'
  }
  return 'helper'
}
const clips = episodeList.flatMap(ep => Object.entries(ep.dialogues).flatMap(([id,lines]) =>
  lines.map((line,index) => ({
    id:`${ep.id}_${id}_${index}`,
    voice:voiceFor(ep,line),fx:'clean',
    out:'public'+line.voice,
    text:line.text,
  }))))
for (const ep of episodeList) clips.push({
  id:`${ep.id}_ending`,voice:'narrator',fx:'clean',
  out:`public/assets/voices/${ep.id}/ending.ogg`,text:ep.ending.text,
})
for (const ep of episodeList) ep.chapters?.forEach((chapter,index) => clips.push({
  id:`${ep.id}_chapter_${index}`,voice:'narrator',fx:'clean',
  out:`public/assets/voices/${ep.id}/chapter-${index}.ogg`,text:chapter.ending.text,
}))
writeFileSync(new URL('./voice_manifest.json',import.meta.url),
  JSON.stringify({project:'bonggu77',model,language:'Korean',voices,clips},null,2)+'\n')
console.log(`Wrote ${clips.length} spoken lines across ${episodeList.length} episodes`)
