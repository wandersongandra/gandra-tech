/** Decide quando iniciar a camada decorativa sem bloquear conteúdo ou navegação. */
export function decorativeEffectsStart(options: {
  reduced: boolean
  fine: boolean
  saveData: boolean
}): 'off' | 'interaction' | 'idle' {
  if (options.reduced) return 'off'
  if (!options.fine || options.saveData) return 'interaction'
  return 'idle'
}
