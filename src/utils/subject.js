import { SUBJECT_TONES } from '../constants'

/**
 * Подбирает один из шести цветовых оттенков для предмета,
 * чтобы одинаковые предметы всегда выглядели одинаково.
 */
export function getSubjectTone(subject) {
  if (!subject) return 0
  let hash = 0
  for (let i = 0; i < subject.length; i += 1) {
    hash = (hash * 31 + subject.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % SUBJECT_TONES
}
