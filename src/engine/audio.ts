import type { Channel, Settings } from './types'

export class AudioManager {
  private settings: Settings
  private unlocked = false
  private activeMusic?: {path: string; audio: HTMLAudioElement}
  private currentVoice?: HTMLAudioElement
  private effects = new Set<HTMLAudioElement>()
  private failures = new Set<string>()
  private lastEffect = new Map<string, number>()

  constructor(settings: Settings) { this.settings = settings }

  configure(settings: Settings) {
    this.settings = settings
    if (this.activeMusic) this.apply(this.activeMusic.audio, 'music')
    if (this.currentVoice) this.apply(this.currentVoice, 'voice')
    for (const effect of this.effects) this.apply(effect, 'sfx')
  }
  private apply(audio: HTMLAudioElement, channel: Channel) {
    audio.volume = this.settings.volume[channel] / 100
    audio.muted = this.settings.muted[channel]
  }
  private clip(channel: Channel, url: string, fallback?: string, loop = false) {
    const audio = new Audio()
    audio.loop = loop
    this.apply(audio, channel)
    const start = () => { void audio.play().catch(() => {}) }
    const hasFailed = this.failures.has(url)
    audio.addEventListener('error', () => {
      this.failures.add(url)
      if (fallback && !hasFailed && audio.getAttribute('src') === url) {
        audio.src = fallback
        start()
      } else {
        this.effects.delete(audio)
      }
    })
    audio.src = (hasFailed && fallback) || url
    start()
    return audio
  }
  unlock() { this.unlocked = true }

  music(path: string) {
    if (!this.unlocked || this.activeMusic?.path === path) return
    this.stop(this.activeMusic?.audio)
    this.activeMusic = {path, audio:this.clip('music', path, '/assets/fallback/' + path.split('/').pop(), true)}
  }
  effect(name: string) {
    if (!this.unlocked || this.settings.muted.sfx) return
    const now = performance.now()
    const gap = name === 'footsteps' ? 190 : name === 'click' ? 65 : name === 'train' ? 2000 : 120
    if (now - (this.lastEffect.get(name) ?? -Infinity) < gap) return
    this.lastEffect.set(name,now)
    const audio = this.clip('sfx', '/assets/sfx/' + name + '.ogg', '/assets/fallback/' + name + '.ogg')
    this.effects.add(audio)
    audio.addEventListener('ended', () => this.effects.delete(audio), {once:true})
  }
  voice(path?: string) {
    this.stop(this.currentVoice)
    this.currentVoice = this.unlocked && path ? this.clip('voice', path) : undefined
  }
  private stop(audio?: HTMLAudioElement) {
    if (!audio) return
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
}
