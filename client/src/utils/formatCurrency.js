import { useSettingsStore } from '../stores/useSettingsStore'

export function formatCurrency(amount) {
  const settings = useSettingsStore.getState().settings
  const symbol = settings?.currencySymbol || '$'

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount || 0)

  return `${symbol}${formatted}`
}
