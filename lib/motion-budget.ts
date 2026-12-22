/** A camada decorativa é opcional e preserva a preferência do visitante. */
export function shouldLoadDecorativeEffects(options: {
  reduced: boolean
  fine: boolean
  saveData: boolean
}): boolean {
  return !options.reduced && options.fine && !options.saveData
}
