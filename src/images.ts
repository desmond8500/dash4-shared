/** Marge autour de la photo d'un article, en % de son cadre : de 0 à 30 (au-delà, la photo devient trop petite). */
export const IMAGE_PADDING_MAX = 30

/** Ramène une marge saisie entre 0 et 30 (entier) ; une valeur absente ou invalide vaut 0. */
export function clampImagePadding(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0
  return Math.min(IMAGE_PADDING_MAX, Math.max(0, Math.round(value)))
}

/**
 * Style à poser sur l'`<img>` d'un article pour respecter sa marge : padding en % de la largeur du cadre,
 * compté dans la taille de l'image (`border-box`) pour que la photo rétrécisse sans agrandir le cadre.
 */
export function imagePaddingStyle(value: number | null | undefined): Record<string, string> {
  const padding = clampImagePadding(value)
  return padding ? { padding: `${padding}%`, boxSizing: 'border-box' } : {}
}
