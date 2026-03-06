import { useState, useMemo } from 'react'
import { Plus, Search, Filter, Edit2, Trash2, ArrowUpDown, Receipt, ChevronDown } from 'lucide-react'
import { useStore } from '../store/useStore'
import Modal from '../components/Modal'
import { formatCurrency, formatDate, CATEGORIES, CATEGORY_COLORS } from '../utils/formatters'
import { format } from 'date-fns'

const EMPTY_TX = {
  cardId: '', date: format(new Date(), 'yyyy-MM-dd'), merchant: '',
  description: '', amount: '', category: 'Other', type: 'purchase',
  notes: '',
}

export default function Transactions() {
  const { cards, transactions, addTransaction, updateTransaction, deleteTransaction } = useStore()
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_TX)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [search, setSearch] = useState('')
  const [filterCard, setFilterCard] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterType, setFilterType] = useState('')
  const [sortField, setSortField] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
  const PER_PAGE = 20

  function openAdd() {
    setForm({ ...EMPTY_TX, cardId: cards[0]?.id || '' })
    setSelected(null)
    setModal('add')
  }

  function openEdit(tx) {
    setForm({ ...EMPTY_TX, ...tx })
    setSelected(tx)
    setModal('edit')
  }

  function handleSubmit(e) {
    e.preventDefault()
    const data = { ...form, amount: parseFloat(form.amount) || 0 }
    if (modal === 'add') addTransaction(data)
    else updateTransaction(selected.id, data)
    setModal(null)
  }

  function handleDelete(id) {
    deleteTransaction(id)
    setConfirmDelete(null)
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  function toggleSort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const filtered = useMemo(() => {
    let list = [...transactions]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(t =>
        (t.merchant || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      )
    }
    if (filterCard) list = list.filter(t => t.cardId === filterCard)
    if (filterCategory) list = list.filter(t => t.category === filterCategory)
    if (filterType) list = list.filter(t => t.type === filterType)

    list.sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (sortField === 'amount') { va = parseFloat(va); vb = parseFloat(vb) }
      if (sortField === 'date') { va = new Date(va); vb = new Date(vb) }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [transactions, search, filterCard, filterCategory, filterType, sortField, sortDir])

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const monthTotal = useMemo(() => {
    const now = new Date()
    return transactions
      .filter(t => t.type !== 'payment' && t.type !== 'credit')
      .filter(t => { const d = new Date(t.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() })
      .reduce((s, t) => s + (t.amount || 0), 0)
  }, [transactions])

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Transactions</h1>
          <p className="text-slate-400 text-sm mt-1">{transactions.length} total • {formatCurrency(monthTotal)} this month</p>
        </div>
        <button onClick={openAdd} disabled={cards.length === 0}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {cards.length === 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-amber-300 text-sm">
          You need to add a credit card before logging transactions.
        </div>
      )}

      {/* Search + Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search merchant, description, category..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button onClick={() => setShowFilters(p => !p)}
            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${showFilters ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'}`}>
            <Filter size={16} /> Filters
          </button>
        </div>
        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <select value={filterCard} onChange={e => { setFilterCard(e.target.value); setPage(1) }}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
              <option value="">All Cards</option>
              {cards.map(c => <option key={c.id} value={c.id}>{c.cardName}</option>)}
            </select>
            <select value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1) }}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1) }}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
              <option value="">All Types</option>
              <option value="purchase">Purchase</option>
              <option value="payment">Payment</option>
              <option value="credit">Credit/Refund</option>
              <option value="fee">Fee</option>
              <option value="interest">Interest</option>
            </select>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_1fr_auto_auto] gap-4 px-4 py-3 border-b border-slate-800 text-xs font-medium text-slate-500 uppercase tracking-wider">
          {[['date', 'Date'], ['merchant', 'Merchant'], ['category', 'Category'], ['amount', 'Amount']].map(([field, label]) => (
            <button key={field} onClick={() => toggleSort(field)}
              className="flex items-center gap-1 hover:text-slate-300 text-left">
              {label} {sortField === field && <ArrowUpDown size={12} className="text-indigo-400" />}
            </button>
          ))}
          <span>Card</span>
          <span>Actions</span>
        </div>

        {paginated.length === 0 ? (
          <div className="text-center py-16">
            <Receipt size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">{filtered.length === 0 ? 'No transactions yet' : 'No results match your filters'}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/50">
            {paginated.map(tx => {
              const card = cards.find(c => c.id === tx.cardId)
              const isCredit = tx.type === 'payment' || tx.type === 'credit'
              return (
                <div key={tx.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_1fr_1fr_1fr_auto_auto] gap-4 px-4 py-3 hover:bg-slate-800/30 transition-colors items-center">
                  {/* Mobile: combined */}
                  <div className="sm:hidden flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: (CATEGORY_COLORS[tx.category] || '#94a3b8') + '22' }}>
                      <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[tx.category] || '#94a3b8' }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{tx.merchant || tx.description || 'Transaction'}</p>
                      <p className="text-xs text-slate-500">{tx.category} • {formatDate(tx.date)}</p>
                      {card && <p className="text-xs text-slate-600">••{card.lastFour}</p>}
                    </div>
                  </div>

                  {/* Desktop */}
                  <div className="hidden sm:block text-sm text-slate-400">{formatDate(tx.date)}</div>
                  <div className="hidden sm:block">
                    <p className="text-sm text-white truncate">{tx.merchant || tx.description || '—'}</p>
                    {tx.notes && <p className="text-xs text-slate-600 truncate">{tx.notes}</p>}
                  </div>
                  <div className="hidden sm:flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: CATEGORY_COLORS[tx.category] || '#94a3b8' }} />
                    <span className="text-sm text-slate-400 text-xs">{tx.category}</span>
                  </div>
                  <div className="hidden sm:block">
                    <span className={`text-sm font-semibold ${isCredit ? 'text-emerald-400' : tx.type === 'fee' || tx.type === 'interest' ? 'text-orange-400' : 'text-white'}`}>
                      {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <span className="ml-2 text-xs text-slate-600 capitalize">{tx.type}</span>
                  </div>
                  <div className="hidden sm:block text-xs text-slate-500">{card ? `${card.bankName} ••${card.lastFour}` : '—'}</div>

                  {/* Amount (mobile) + actions */}
                  <div className="flex items-center gap-2 justify-end">
                    <span className={`text-sm font-semibold sm:hidden ${isCredit ? 'text-emerald-400' : 'text-white'}`}>
                      {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <button onClick={() => openEdit(tx)} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => setConfirmDelete(tx)} className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700 rounded-lg transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800">
            <p className="text-xs text-slate-500">Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 text-sm bg-slate-800 text-slate-400 hover:text-white rounded-lg disabled:opacity-40 transition-colors">
                Prev
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 text-sm bg-slate-800 text-slate-400 hover:text-white rounded-lg disabled:opacity-40 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Transaction' : 'Edit Transaction'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Card *</label>
              <select value={form.cardId} onChange={f('cardId')} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="">Select card...</option>
                {cards.map(c => <option key={c.id} value={c.id}>{c.cardName} (••{c.lastFour})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Date *</label>
              <input type="date" value={form.date} onChange={f('date')} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Amount ($) *</label>
              <input type="number" value={form.amount} onChange={f('amount')} min="0" step="0.01" placeholder="0.00" required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Type</label>
              <select value={form.type} onChange={f('type')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="purchase">Purchase</option>
                <option value="payment">Payment</option>
                <option value="credit">Credit / Refund</option>
                <option value="fee">Fee</option>
                <option value="interest">Interest Charge</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select value={form.category} onChange={f('category')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Merchant</label>
              <input value={form.merchant} onChange={f('merchant')} placeholder="e.g. Amazon, Starbucks"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Description / Memo</label>
              <input value={form.description} onChange={f('description')} placeholder="Optional description"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Notes</label>
              <textarea value={form.notes} onChange={f('notes')} rows={2} placeholder="Any additional notes"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-400 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">
              {modal === 'add' ? 'Add Transaction' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Transaction" size="sm">
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-slate-300 text-sm">
              Delete <strong className="text-white">{confirmDelete.merchant || confirmDelete.description || 'this transaction'}</strong> for {formatCurrency(confirmDelete.amount)}?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 text-sm border border-slate-700 text-slate-400 rounded-lg hover:bg-slate-800 transition-colors">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete.id)} className="flex-1 px-4 py-2 text-sm bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors">Delete</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
