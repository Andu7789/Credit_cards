import { useState, useMemo } from 'react'
import { Plus, CheckCircle, Circle, Trash2, CalendarClock, AlertTriangle, Bell } from 'lucide-react'
import { useStore } from '../store/useStore'
import Modal from '../components/Modal'
import { formatCurrency, formatDate, daysUntil } from '../utils/formatters'
import { format } from 'date-fns'

const EMPTY_PAYMENT = {
  cardId: '', dueDate: '', amount: '', minimumAmount: '',
  type: 'minimum', notes: '', paid: false, paidDate: '',
}

export default function Payments() {
  const { cards, payments, transactions, addPayment, deletePayment, updateSettings } = useStore()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY_PAYMENT)
  const [tab, setTab] = useState('upcoming')

  function openAdd() {
    setForm({ ...EMPTY_PAYMENT, cardId: cards[0]?.id || '', dueDate: format(new Date(), 'yyyy-MM-dd') })
    setModal(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    addPayment({
      ...form,
      amount: parseFloat(form.amount) || 0,
      minimumAmount: parseFloat(form.minimumAmount) || 0,
    })
    setModal(false)
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  // Auto-generate upcoming from cards
  const cardDues = useMemo(() => {
    return cards
      .filter(c => c.paymentDueDate && c.balance > 0)
      .map(c => ({
        id: 'auto-' + c.id,
        cardId: c.id,
        cardName: c.cardName,
        bankName: c.bankName,
        lastFour: c.lastFour,
        color: c.color,
        dueDate: c.paymentDueDate,
        amount: c.balance,
        minimumAmount: c.minimumPayment,
        auto: true,
      }))
  }, [cards])

  const upcoming = payments.filter(p => !p.paid && daysUntil(p.dueDate) >= 0)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  const overdue = payments.filter(p => !p.paid && daysUntil(p.dueDate) < 0)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  const paid = payments.filter(p => p.paid)
    .sort((a, b) => new Date(b.paidDate || b.dueDate) - new Date(a.paidDate || a.dueDate))

  const totalUpcoming = [...upcoming, ...cardDues.filter(cd => !upcoming.some(u => u.cardId === cd.cardId))]
    .reduce((s, p) => s + (p.amount || 0), 0)

  const dueSoonCount = [...cardDues, ...upcoming].filter(p => {
    const d = daysUntil(p.dueDate)
    return d !== null && d >= 0 && d <= 7
  }).length

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Payments</h1>
          <p className="text-slate-400 text-sm mt-1">
            {totalUpcoming > 0 ? `${formatCurrency(totalUpcoming)} due upcoming` : 'No upcoming payments'}
          </p>
        </div>
        <button onClick={openAdd} disabled={cards.length === 0}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Log Payment
        </button>
      </div>

      {/* Alerts */}
      {overdue.length > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-rose-300 font-medium text-sm">{overdue.length} overdue payment{overdue.length > 1 ? 's' : ''}!</p>
            <p className="text-slate-400 text-xs mt-0.5">Check the Overdue tab immediately.</p>
          </div>
        </div>
      )}
      {dueSoonCount > 0 && overdue.length === 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
          <Bell size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-300 font-medium text-sm">{dueSoonCount} payment{dueSoonCount > 1 ? 's' : ''} due within 7 days</p>
          </div>
        </div>
      )}

      {/* Card auto-due dates */}
      {cardDues.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <CalendarClock size={16} className="text-indigo-400" /> Card Payment Dates
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cardDues.map(cd => {
              const days = daysUntil(cd.dueDate)
              const isUrgent = days !== null && days <= 5
              const isPast = days !== null && days < 0
              return (
                <div key={cd.id} className={`p-4 rounded-xl border ${isPast ? 'border-rose-500/40 bg-rose-500/5' : isUrgent ? 'border-amber-500/40 bg-amber-500/5' : 'border-slate-700 bg-slate-800/50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-white">{cd.cardName}</p>
                      <p className="text-xs text-slate-500">{cd.bankName} ••{cd.lastFour}</p>
                    </div>
                    <div className={`text-xs font-semibold px-2 py-1 rounded-full ${isPast ? 'bg-rose-500/20 text-rose-400' : isUrgent ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-400'}`}>
                      {isPast ? `${Math.abs(days)}d overdue` : days === 0 ? 'Due today' : `${days}d left`}
                    </div>
                  </div>
                  <p className="text-lg font-bold text-white">{formatCurrency(cd.amount)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Min: {formatCurrency(cd.minimumAmount || 0)} • Due {formatDate(cd.dueDate)}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tabs for logged payments */}
      <div>
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 w-fit mb-4">
          {[['upcoming', `Upcoming (${upcoming.length})`], ['overdue', `Overdue (${overdue.length})`], ['paid', `Paid (${paid.length})`]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>

        {[...(tab === 'upcoming' ? upcoming : tab === 'overdue' ? overdue : paid)].length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
            <CheckCircle size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">
              {tab === 'upcoming' ? 'No upcoming payments logged.' :
               tab === 'overdue' ? 'No overdue payments!' :
               'No paid payments recorded.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {(tab === 'upcoming' ? upcoming : tab === 'overdue' ? overdue : paid).map(payment => {
              const card = cards.find(c => c.id === payment.cardId)
              const days = daysUntil(payment.dueDate)
              const isOverdue = days !== null && days < 0
              return (
                <div key={payment.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${payment.paid ? 'bg-emerald-500/20' : isOverdue ? 'bg-rose-500/20' : 'bg-slate-800'}`}>
                    {payment.paid
                      ? <CheckCircle size={20} className="text-emerald-400" />
                      : <Circle size={20} className={isOverdue ? 'text-rose-400' : 'text-slate-500'} />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white">{card?.cardName || 'Unknown card'}</p>
                      <span className="text-xs text-slate-500 capitalize bg-slate-800 px-2 py-0.5 rounded-full">{payment.type}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {card ? `${card.bankName} ••${card.lastFour}` : ''} •{' '}
                      Due {formatDate(payment.dueDate)}
                      {days !== null && !payment.paid && (
                        <span className={isOverdue ? ' text-rose-400' : days <= 5 ? ' text-amber-400' : ' text-slate-400'}>
                          {isOverdue ? ` (${Math.abs(days)}d overdue)` : ` (${days}d)`}
                        </span>
                      )}
                      {payment.paid && payment.paidDate && ` • Paid ${formatDate(payment.paidDate)}`}
                    </p>
                    {payment.notes && <p className="text-xs text-slate-600 mt-0.5">{payment.notes}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-white">{formatCurrency(payment.amount)}</p>
                    {payment.minimumAmount > 0 && <p className="text-xs text-slate-500">Min: {formatCurrency(payment.minimumAmount)}</p>}
                  </div>
                  <button onClick={() => deletePayment(payment.id)} className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0">
                    <Trash2 size={15} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Log Payment Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Log Payment">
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
              <label className="block text-xs text-slate-400 mb-1">Due Date *</label>
              <input type="date" value={form.dueDate} onChange={f('dueDate')} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Payment Type</label>
              <select value={form.type} onChange={f('type')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="minimum">Minimum Payment</option>
                <option value="full">Full Balance</option>
                <option value="custom">Custom Amount</option>
                <option value="statement">Statement Balance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Amount ($) *</label>
              <input type="number" value={form.amount} onChange={f('amount')} min="0" step="0.01" placeholder="0.00" required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Minimum Amount ($)</label>
              <input type="number" value={form.minimumAmount} onChange={f('minimumAmount')} min="0" step="0.01" placeholder="0.00"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.paid} onChange={e => setForm(p => ({ ...p, paid: e.target.checked }))}
                  className="w-4 h-4 rounded accent-indigo-500" />
                <span className="text-sm text-slate-300">Already paid</span>
              </label>
            </div>
            {form.paid && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Date Paid</label>
                <input type="date" value={form.paidDate} onChange={f('paidDate')}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
              </div>
            )}
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Notes</label>
              <textarea value={form.notes} onChange={f('notes')} rows={2} placeholder="Optional notes"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-sm text-slate-400 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">Log Payment</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
