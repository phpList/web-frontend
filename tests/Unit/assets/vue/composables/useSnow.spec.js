import { describe, it, expect, beforeEach, vi } from 'vitest'
import { isSnowSeason, useSnow } from '../../../../../assets/vue/composables/useSnow'

const setReducedMotion = (matches) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches })
}

describe('isSnowSeason', () => {
    it('is on in winter (December to February)', () => {
        expect(isSnowSeason(new Date(2026, 11, 1), '')).toBe(true)
        expect(isSnowSeason(new Date(2026, 11, 31), '')).toBe(true)
        expect(isSnowSeason(new Date(2027, 0, 15), '')).toBe(true)
        expect(isSnowSeason(new Date(2027, 1, 28), '')).toBe(true)
    })

    it('is off for the rest of the year', () => {
        expect(isSnowSeason(new Date(2027, 2, 1), '')).toBe(false)
        expect(isSnowSeason(new Date(2026, 10, 30), '')).toBe(false)
        expect(isSnowSeason(new Date(2026, 6, 1), '')).toBe(false)
    })

    it('can be forced with ?snow=1', () => {
        expect(isSnowSeason(new Date(2026, 6, 1), '?snow=1')).toBe(true)
        expect(isSnowSeason(new Date(2026, 6, 1), '?a=b&snow=1')).toBe(true)
        expect(isSnowSeason(new Date(2026, 6, 1), '?snow=10')).toBe(false)
    })
})

describe('useSnow', () => {
    beforeEach(() => {
        localStorage.clear()
        setReducedMotion(false)
        vi.useFakeTimers()
        vi.setSystemTime(new Date(2026, 11, 11))
    })

    it('snows by default in season', () => {
        const { isSnowing, isSnowAvailable, initSnow } = useSnow()
        initSnow()
        expect(isSnowAvailable.value).toBe(true)
        expect(isSnowing.value).toBe(true)
    })

    it('toggles and remembers the choice', () => {
        const { isSnowing, initSnow, toggleSnow } = useSnow()
        initSnow()
        toggleSnow()
        expect(isSnowing.value).toBe(false)
        expect(localStorage.getItem('snow')).toBe('off')

        initSnow()
        expect(isSnowing.value).toBe(false)

        toggleSnow()
        expect(isSnowing.value).toBe(true)
        expect(localStorage.getItem('snow')).toBe('on')
    })

    it('never snows out of season', () => {
        vi.setSystemTime(new Date(2026, 6, 1))
        const { isSnowing, isSnowAvailable, initSnow } = useSnow()
        initSnow()
        expect(isSnowAvailable.value).toBe(false)
        expect(isSnowing.value).toBe(false)
    })

    it('never snows with reduced motion', () => {
        setReducedMotion(true)
        const { isSnowing, isSnowAvailable, initSnow } = useSnow()
        initSnow()
        expect(isSnowAvailable.value).toBe(false)
        expect(isSnowing.value).toBe(false)
    })
})
