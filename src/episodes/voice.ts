import type { Episode } from '../engine/types.ts'

// One stable filename per written line keeps subtitles and generated audio in sync.
export function attachVoices(episode:Episode):Episode {
  const dialogues = Object.fromEntries(Object.entries(episode.dialogues).map(([id,lines]) =>
    [id,lines.map((line,index) => ({
      ...line, voice:line.voice ?? `/assets/voices/${episode.id}/${id}-${index}.ogg`,
    }))]))
  return {...episode,dialogues}
}
