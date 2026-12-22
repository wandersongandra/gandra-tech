/** Decide quando iniciar a camada decorativa sem bloquear conteúdo ou navegação. */
export function decorativeEffectsStart(options: {
  reduced: boolean
  fine: boolean
  saveData: boolean
}): 'static' | 'interaction' | 'idle' {
  if (options.reduced) return 'static'
  if (!options.fine || options.saveData) return 'interaction'
  return 'idle'
}
