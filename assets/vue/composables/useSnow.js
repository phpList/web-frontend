import { computed, ref } from 'vue'

const STORAGE_KEY = 'snow'

/**
 * Seasonal snowfall: only in winter (December–February), or with ?snow=1 in the URL. On by default,
 * the visitor can switch it off/on; the choice is kept in localStorage `snow`.
 * Visitors who ask the system for reduced motion never get it.
 */
export const isSnowSeason = (date = new Date(), search = window.location.search) => {
  if (/[?&]snow=1\b/.test(search)) {
    return true
  }
  // winter: December, January, February
  const month = date.getMonth()
  return month === 11 || month === 0 || month === 1
}

const prefersReducedMotion = () =>
  !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

const readStored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

const enabled = ref(readStored() !== 'off')
const season = ref(isSnowSeason())
const reducedMotion = ref(prefersReducedMotion())

export function useSnow() {
  const initSnow = () => {
    enabled.value = readStored() !== 'off'
    season.value = isSnowSeason()
    reducedMotion.value = prefersReducedMotion()
  }

  const toggleSnow = () => {
    enabled.value = !enabled.value
    try {
      localStorage.setItem(STORAGE_KEY, enabled.value ? 'on' : 'off')
    } catch {
      // storage unavailable (private mode): the choice lasts for this page only
    }
  }

  return {
    // whether the toggle is offered at all
    isSnowAvailable: computed(() => season.value && !reducedMotion.value),
    isSnowEnabled: enabled,
    isSnowing: computed(() => season.value && !reducedMotion.value && enabled.value),
    initSnow,
    toggleSnow,
  }
}
