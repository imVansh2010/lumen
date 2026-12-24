const made = new WeakMap<BaseAudioContext, AudioBuffer>()

/** Half a second of white noise, made once. */
export function noise(c: BaseAudioContext): AudioBuffer {
  const known = made.get(c)
  if (known) return known
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  made.set(c, buffer)
  return buffer
}
