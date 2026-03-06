import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'credit_card_tracker_v1'

const DEFAULT_DATA = {
  cards: [],
  transactions: [],
  payments: [],
  settings: {
    currency: 'USD',
    dateFormat: 'MM/dd/yyyy',
    notifyDaysBefore: 5,
  },
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_DATA, ...JSON.parse(raw) }
  } catch (_) {}
  return DEFAULT_DATA
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

// Singleton state
let _data = loadData()
let _listeners = []

function notify() {
  _listeners.forEach(fn => fn(_data))
}

function update(fn) {
  _data = fn(_data)
  saveData(_data)
  notify()
}

export function useStore() {
  const [data, setData] = useState(_data)

  useEffect(() => {
    _listeners.push(setData)
    return () => { _listeners = _listeners.filter(l => l !== setData) }
  }, [])

  // Cards
  const addCard = useCallback((card) => {
    update(d => ({
      ...d,
      cards: [...d.cards, { ...card, id: crypto.randomUUID(), createdAt: new Date().toISOString() }],
    }))
  }, [])

  const updateCard = useCallback((id, changes) => {
    update(d => ({
      ...d,
      cards: d.cards.map(c => c.id === id ? { ...c, ...changes } : c),
    }))
  }, [])

  const deleteCard = useCallback((id) => {
    update(d => ({
      ...d,
      cards: d.cards.filter(c => c.id !== id),
      transactions: d.transactions.filter(t => t.cardId !== id),
      payments: d.payments.filter(p => p.cardId !== id),
    }))
  }, [])

  // Transactions
  const addTransaction = useCallback((tx) => {
    update(d => ({
      ...d,
      transactions: [{ ...tx, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...d.transactions],
    }))
  }, [])

  const updateTransaction = useCallback((id, changes) => {
    update(d => ({
      ...d,
      transactions: d.transactions.map(t => t.id === id ? { ...t, ...changes } : t),
    }))
  }, [])

  const deleteTransaction = useCallback((id) => {
    update(d => ({
      ...d,
      transactions: d.transactions.filter(t => t.id !== id),
    }))
  }, [])

  // Payments
  const addPayment = useCallback((payment) => {
    update(d => ({
      ...d,
      payments: [{ ...payment, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...d.payments],
    }))
  }, [])

  const deletePayment = useCallback((id) => {
    update(d => ({
      ...d,
      payments: d.payments.filter(p => p.id !== id),
    }))
  }, [])

  // Settings
  const updateSettings = useCallback((changes) => {
    update(d => ({ ...d, settings: { ...d.settings, ...changes } }))
  }, [])

  // Import/Export
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(_data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `credit-cards-backup-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const importData = useCallback((json) => {
    update(() => ({ ...DEFAULT_DATA, ...json }))
  }, [])

  const clearAllData = useCallback(() => {
    update(() => DEFAULT_DATA)
  }, [])

  return {
    ...data,
    addCard, updateCard, deleteCard,
    addTransaction, updateTransaction, deleteTransaction,
    addPayment, deletePayment,
    updateSettings,
    exportData, importData, clearAllData,
  }
}
