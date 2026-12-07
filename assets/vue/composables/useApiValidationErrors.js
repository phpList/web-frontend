import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const ERROR_BORDER_CLASSES = 'border border-red-300 dark:border-red-500/40 focus:ring-red-500 focus:border-red-500'
const NORMAL_BORDER_CLASSES = 'border border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'

export function useApiValidationErrors(fieldLabels = {}) {
  const { t } = useI18n()

  // Labels for the campaign request fields the API reports as "<section>.<field>". Getters keep them
  // reactive to language changes. Callers can override or extend them through fieldLabels.
  const defaultFieldLabels = {
    get 'content.subject'() { return t('campaign_edit.content.subject') },
    get 'content.text'() { return t('campaign_edit.content.html_content') },
    get 'content.footer'() { return t('campaign_edit.content.footer') },
    get 'format.sendFormat'() { return t('campaign_edit.format.send_format') },
    get templateId() { return t('campaign_edit.format.use_template') },
    get 'schedule.embargo'() { return t('campaign_edit.schedule.embargo') },
    get 'schedule.repeatInterval'() { return t('campaign_edit.schedule.repeat_interval') },
    get 'schedule.repeatUntil'() { return t('campaign_edit.schedule.repeat_until') },
    get 'schedule.requeueInterval'() { return t('campaign_edit.schedule.requeue_interval') },
    get 'schedule.requeueUntil'() { return t('campaign_edit.schedule.requeue_until') },
    get 'options.fromField'() { return t('campaign_edit.finish.from') },
    get 'options.replyTo'() { return t('campaign_edit.finish.reply_to') },
    get 'options.toField'() { return t('campaign_edit.finish.to_field') },
  }

  const normalizeFieldName = (fieldPath = '') => {
    // The API reports snake_case paths (options.from_field); labels are keyed by the camelCase property.
    const camelPath = String(fieldPath).replace(/_([a-z])/g, (_, char) => char.toUpperCase())

    for (const key of [fieldPath, camelPath]) {
      if (fieldLabels[key]) return fieldLabels[key]
      if (defaultFieldLabels[key]) return defaultFieldLabels[key]
    }

    const fallback = String(fieldPath)
      .split('.')
      .pop()
      ?.replace(/\[\d+]/g, '')
      ?.replace(/_/g, ' ')
      ?.replace(/([a-z])([A-Z])/g, '$1 $2')
      ?.trim()

    if (!fallback) return t('validation.field_fallback')
    return fallback.charAt(0).toUpperCase() + fallback.slice(1)
  }

  const extractErrorMap = (error) => {
    const responseData = error?.responseData
    if (!responseData || typeof responseData !== 'object' || Array.isArray(responseData)) {
      return {}
    }

    const sourceErrors =
      responseData.errors && typeof responseData.errors === 'object' && !Array.isArray(responseData.errors)
        ? responseData.errors
        : responseData

    const normalized = {}
    Object.entries(sourceErrors).forEach(([field, messages]) => {
      if (!field || messages === null || messages === undefined) return
      const list = Array.isArray(messages) ? messages : [messages]
      const textMessages = list.map((message) => String(message).trim()).filter(Boolean)
      if (textMessages.length > 0) normalized[String(field)] = textMessages
    })
    return normalized
  }

  const formatValidationErrors = (error) => {
    const errorMap = extractErrorMap(error)
    const messages = Object.entries(errorMap).map(
      ([field, messages]) => `${normalizeFieldName(field)}: ${messages.join(' ')}`
    )
    return [...new Set(messages)]
  }

  const fieldErrorsMap = ref({})

  const setErrorsFromError = (error) => {
    fieldErrorsMap.value = extractErrorMap(error)
    return fieldErrorsMap.value
  }

  const clearErrors = () => {
    fieldErrorsMap.value = {}
  }

  const fieldErrors = (field) => {
    const messages = fieldErrorsMap.value?.[field]
    return Array.isArray(messages) ? messages : []
  }

  const fieldHasError = (field) => fieldErrors(field).length > 0

  const hasFieldErrors = computed(() => Object.keys(fieldErrorsMap.value).length > 0)

  const generalErrors = (knownFields = []) =>
    Object.entries(fieldErrorsMap.value)
      .filter(([field]) => !knownFields.includes(field))
      .flatMap(([, messages]) => messages)

  const fieldInputClass = (field, baseClasses = '') => [
    baseClasses,
    fieldHasError(field) ? ERROR_BORDER_CLASSES : NORMAL_BORDER_CLASSES
  ]

  return {
    normalizeFieldName,
    formatValidationErrors,
    fieldErrorsMap,
    setErrorsFromError,
    clearErrors,
    fieldErrors,
    fieldHasError,
    hasFieldErrors,
    generalErrors,
    fieldInputClass,
  }
}
