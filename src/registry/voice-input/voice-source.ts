export interface VoiceListener {
  /** The language to listen for, like "en-GB". */
  lang: string
  /** Stops it: Done, Cancel, or the page going away. */
  signal: AbortSignal
  /** Everything said so far, not only what's new. */
  onWords: (words: string) => void
  /** How loud it is, from 0 to 1. */
  onLevel: (level: number) => void
}

/**
 * Listens until it's stopped or it ends by itself. To say what went wrong, reject as getUserMedia does: with a
 * NotAllowedError when the microphone is off, and a NotFoundError or a NotSupportedError when there's nothing to listen with.
 */
export type VoiceSource = (listener: VoiceListener) => Promise<void>

// TypeScript doesn't know the browser's speech recognition.
interface Recognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  abort: () => void
}
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }

const REASONS: Record<string, string> = {
  "not-allowed": "NotAllowedError",
  "service-not-allowed": "NotAllowedError",
  "audio-capture": "NotFoundError",
  "language-not-supported": "NotSupportedError",
}

/** The microphone's loudness, from a whisper to a loud voice. */
async function followLoudness({ signal, onLevel }: VoiceListener) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const audio = new AudioContext()
  const stop = () => {
    for (const track of stream.getTracks()) track.stop()
    void audio.close()
  }
  if (signal.aborted) return stop()
  const ear = audio.createAnalyser()
  audio.createMediaStreamSource(stream).connect(ear)
  const samples = new Float32Array(ear.fftSize)
  const beat = window.setInterval(() => {
    ear.getFloatTimeDomainData(samples)
    const loud = 20 * Math.log10(Math.max(1e-5, Math.hypot(...samples) / Math.sqrt(samples.length)))
    onLevel((loud + 50) / 40)
  }, 50)
  signal.addEventListener("abort", () => {
    window.clearInterval(beat)
    stop()
  })
}

/** The browser's own speech recognition. The first time, it asks to use the microphone. */
export const browserSpeech: VoiceSource = (listener) =>
  new Promise((resolve, reject) => {
    const { lang, signal, onWords, onLevel } = listener
    const Speech = (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition
    if (!Speech) return reject(new DOMException("This browser has no speech recognition.", "NotSupportedError"))

    const ear = new Speech()
    ear.lang = lang
    ear.continuous = true
    ear.interimResults = true
    let heard = false
    let problem = ""
    let voice = 0
    const quiet = () => window.clearInterval(voice)

    ear.addEventListener("audiostart", () => {
      // Only Chrome and Edge on a computer share the microphone. A phone would take it from the recognition.
      const { userAgentData } = navigator as Navigator & { userAgentData?: { mobile: boolean } }
      if (userAgentData?.mobile === false) followLoudness(listener).catch(() => {})
    })
    // Everywhere else the browser says that it hears a voice, not how loud it is.
    ear.addEventListener("speechstart", () => {
      quiet()
      voice = window.setInterval(() => onLevel(0.3 + Math.random() * 0.4), 120)
    })
    ear.addEventListener("speechend", quiet)
    ear.addEventListener("result", (event) => {
      const { results } = event as Event & { results: ArrayLike<ArrayLike<{ transcript: string }>> }
      let all = ""
      for (const result of Array.from(results)) {
        const words = result[0]?.transcript.trim() ?? ""
        // On Android, each result says everything again.
        all = words.toLowerCase().startsWith(all.toLowerCase()) ? words : `${all} ${words}`
      }
      heard ||= all !== ""
      onWords(all)
    })
    ear.addEventListener("error", (event) => {
      problem = (event as Event & { error: string }).error
    })
    ear.addEventListener("end", () => {
      quiet()
      if (signal.aborted || heard) resolve()
      else reject(new DOMException(problem || "no-speech", REASONS[problem] ?? "AbortError"))
    })
    signal.addEventListener("abort", () => ear.abort())
    ear.start()
  })
