import { describe, it, expect } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { useApiValidationErrors } from '../../../../../assets/vue/composables/useApiValidationErrors'

const useInComponent = (fieldLabels) => {
  let api
  mount(defineComponent({
    setup() {
      api = useApiValidationErrors(fieldLabels)
      return () => null
    },
  }))
  return api
}

describe('useApiValidationErrors', () => {
  it('uses translated labels for known campaign fields', () => {
    const { normalizeFieldName } = useInComponent()

    expect(normalizeFieldName('content.subject')).toBe('Subject')
    expect(normalizeFieldName('options.replyTo')).not.toBe('Reply To')
  })

  it('matches the snake_case paths the API returns', () => {
    const { normalizeFieldName } = useInComponent()

    expect(normalizeFieldName('options.from_field')).toBe('From')
    expect(normalizeFieldName('schedule.repeat_until')).toBe('Stop sending after')
  })

  it('lets callers override labels', () => {
    const { normalizeFieldName } = useInComponent({ 'content.subject': 'Custom' })

    expect(normalizeFieldName('content.subject')).toBe('Custom')
  })

  it('humanizes unknown fields and translates the empty fallback', () => {
    const { normalizeFieldName } = useInComponent()

    expect(normalizeFieldName('some.fooBar_baz')).toBe('Foo Bar baz')
    expect(normalizeFieldName('')).toBe('Field')
  })

  it('prefixes formatted errors with the label', () => {
    const { formatValidationErrors } = useInComponent()

    expect(formatValidationErrors({ responseData: { errors: { 'content.subject': ['Required'] } } }))
      .toEqual(['Subject: Required'])
  })
})
