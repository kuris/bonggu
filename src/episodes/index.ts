import { ep01 } from './ep01/index.ts'
import { seriesEpisodes } from './series.ts'
import { attachVoices } from './voice.ts'
export const episodeList = [ep01,...seriesEpisodes].map(attachVoices)
export const episodes = Object.fromEntries(episodeList.map(episode => [episode.id,episode]))
export const firstEpisode = episodeList[0]
