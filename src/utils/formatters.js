export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function maskCardNumber(number) {
  if (!number) return '•••• •••• •••• ••••'
  const clean = number.replace(/\D/g, '')
  const last4 = clean.slice(-4)
  return `•••• •••• •••• ${last4}`
}

export function utilizationColor(pct) {
  if (pct >= 90) return 'text-red-400'
  if (pct >= 70) return 'text-orange-400'
  if (pct >= 30) return 'text-yellow-400'
  return 'text-emerald-400'
}

export function utilizationBg(pct) {
  if (pct >= 90) return 'bg-red-500'
  if (pct >= 70) return 'bg-orange-500'
  if (pct >= 30) return 'bg-yellow-500'
  return 'bg-emerald-500'
}

export function daysUntil(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Gas & Fuel',
  'Shopping',
  'Entertainment',
  'Travel',
  'Health & Medical',
  'Utilities',
  'Subscriptions',
  'Education',
  'Home',
  'Auto',
  'Personal Care',
  'Gifts & Donations',
  'Business',
  'Other',
]

export const CARD_NETWORKS = ['Visa', 'Mastercard', 'American Express', 'Discover', 'Other']

export const CARD_COLORS = [
  { label: 'Purple', value: 'card-gradient-1' },
  { label: 'Pink', value: 'card-gradient-2' },
  { label: 'Blue', value: 'card-gradient-3' },
  { label: 'Green', value: 'card-gradient-4' },
  { label: 'Coral', value: 'card-gradient-5' },
  { label: 'Lavender', value: 'card-gradient-6' },
  { label: 'Orange', value: 'card-gradient-7' },
  { label: 'Teal', value: 'card-gradient-8' },
]

export const CATEGORY_COLORS = {
  'Food & Dining': '#f59e0b',
  'Groceries': '#10b981',
  'Gas & Fuel': '#3b82f6',
  'Shopping': '#8b5cf6',
  'Entertainment': '#ec4899',
  'Travel': '#06b6d4',
  'Health & Medical': '#ef4444',
  'Utilities': '#64748b',
  'Subscriptions': '#f97316',
  'Education': '#84cc16',
  'Home': '#a78bfa',
  'Auto': '#fbbf24',
  'Personal Care': '#fb7185',
  'Gifts & Donations': '#34d399',
  'Business': '#60a5fa',
  'Other': '#94a3b8',
}
