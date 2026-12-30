/** Physics coefficients are calibrated at 60 Hz. Bound work after a hidden tab. */
export const FRAME_MS = 1000 / 60
export function createFixedStep() {
  let remaining = 0
  return (elapsed: number, update: () => void) => {
    remaining += Math.min(64, Math.max(0, elapsed))
    while (remaining + 1e-7 >= FRAME_MS) {
      update()
      remaining -= FRAME_MS
    }
    return Math.max(0, Math.min(1, remaining / FRAME_MS))
  }
}
export function frameEase(amount: number, elapsed: number) {
  return 1 - Math.pow(1 - amount, Math.min(64, Math.max(0, elapsed)) / FRAME_MS)
}
