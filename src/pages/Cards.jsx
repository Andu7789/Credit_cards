import { useState } from 'react'
import { Plus, Edit2, Trash2, CreditCard, Eye, EyeOff, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../store/useStore'
import Modal from '../components/Modal'
import CreditCardVisual from '../components/CreditCardVisual'
import { formatCurrency, utilizationBg, utilizationColor, CARD_NETWORKS, CARD_COLORS } from '../utils/formatters'

const EMPTY_CARD = {
  cardName: '', bankName: '', cardholderName: '', cardNumber: '',
  lastFour: '', expiryDate: '', network: 'Visa', color: 'card-gradient-1',
  creditLimit: '', balance: '', apr: '', cashAdvanceApr: '',
  annualFee: '', rewardsRate: '', rewardsBalance: '', rewardsType: 'Points',
  paymentDueDate: '', statementDate: '', minimumPayment: '', notes: '', isActive: true,
}

export default function Cards() {
  const { cards, addCard, updateCard, deleteCard, transactions } = useStore()
  const [modal, setModal] = useState(null) // null | 'add' | 'edit' | 'view'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_CARD)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  function openAdd() {
    setForm(EMPTY_CARD)
    setSelected(null)
    setModal('add')
  }

  function openEdit(card) {
    setForm({ ...EMPTY_CARD, ...card })
    setSelected(card)
    setModal('edit')
  }

  function openView(card) {
    setSelected(card)
    setModal('view')
  }

  function handleSubmit(e) {
    e.preventDefault()
    const data = {
      ...form,
      creditLimit: parseFloat(form.creditLimit) || 0,
      balance: parseFloat(form.balance) || 0,
      apr: parseFloat(form.apr) || 0,
      cashAdvanceApr: parseFloat(form.cashAdvanceApr) || 0,
      annualFee: parseFloat(form.annualFee) || 0,
      rewardsRate: parseFloat(form.rewardsRate) || 0,
      rewardsBalance: parseFloat(form.rewardsBalance) || 0,
      minimumPayment: parseFloat(form.minimumPayment) || 0,
      lastFour: form.cardNumber ? form.cardNumber.replace(/\D/g, '').slice(-4) : form.lastFour,
    }
    if (modal === 'add') addCard(data)
    else updateCard(selected.id, data)
    setModal(null)
  }

  function handleDelete(id) {
    deleteCard(id)
    setConfirmDelete(null)
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Cards</h1>
          <p className="text-slate-400 text-sm mt-1">{cards.length} card{cards.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Add Card
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
          <CreditCard size={48} className="text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No cards yet</h3>
          <p className="text-slate-500 text-sm mb-6">Add your first credit card to start tracking your finances.</p>
          <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
            Add Your First Card
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {cards.map(card => {
            const util = card.creditLimit ? (card.balance / card.creditLimit) * 100 : 0
            const expanded = expandedId === card.id
            const cardTxCount = transactions.filter(t => t.cardId === card.id).length
            return (
              <div key={card.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex gap-4 sm:gap-6">
                    {/* Card visual */}
                    <div className="w-28 sm:w-40 shrink-0">
                      <CreditCardVisual card={card} small />
                    </div>

                    {/* Card info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base sm:text-lg font-semibold text-white">{card.cardName}</h3>
                          <p className="text-sm text-slate-400">{card.bankName} • {card.network} • ••••{card.lastFour}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => openView(card)} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openEdit(card)} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => setConfirmDelete(card)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <Metric label="Balance" value={formatCurrency(card.balance || 0)} highlight />
                        <Metric label="Credit Limit" value={formatCurrency(card.creditLimit || 0)} />
                        <Metric label="APR" value={`${card.apr || 0}%`} />
                        <Metric label="Annual Fee" value={formatCurrency(card.annualFee || 0)} />
                      </div>

                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-500">Credit Utilization</span>
                          <span className={utilizationColor(util)}>{util.toFixed(1)}%</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full">
                          <div className={`h-2 rounded-full transition-all ${utilizationBg(util)}`} style={{ width: `${Math.min(util, 100)}%` }} />
                        </div>
                        <div className="flex justify-between text-xs mt-1">
                          <span className="text-slate-600">Available: {formatCurrency((card.creditLimit || 0) - (card.balance || 0))}</span>
                          {card.paymentDueDate && <span className="text-slate-500">Due: {card.paymentDueDate}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable details */}
                <button
                  onClick={() => setExpandedId(expanded ? null : card.id)}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs text-slate-500 hover:text-slate-300 border-t border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <span>{cardTxCount} transactions</span>
                  <span className="flex items-center gap-1">{expanded ? 'Hide' : 'Show'} details {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</span>
                </button>

                {expanded && (
                  <div className="border-t border-slate-800 p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-900/50">
                    <Metric label="Min Payment" value={formatCurrency(card.minimumPayment || 0)} />
                    <Metric label="Cash Advance APR" value={`${card.cashAdvanceApr || 0}%`} />
                    <Metric label="Rewards Rate" value={`${card.rewardsRate || 0}%`} />
                    <Metric label="Rewards Balance" value={`${card.rewardsBalance || 0} ${card.rewardsType || 'pts'}`} />
                    <Metric label="Statement Date" value={card.statementDate || '—'} />
                    <Metric label="Payment Due" value={card.paymentDueDate || '—'} />
                    <Metric label="Card Holder" value={card.cardholderName || '—'} />
                    <Metric label="Expires" value={card.expiryDate || '—'} />
                    {card.notes && (
                      <div className="col-span-2 sm:col-span-4">
                        <p className="text-xs text-slate-500 mb-1">Notes</p>
                        <p className="text-sm text-slate-300">{card.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Credit Card' : 'Edit Card'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card preview */}
          <div className="flex justify-center">
            <div className="w-full max-w-xs">
              <CreditCardVisual card={form} />
            </div>
          </div>

          <Section title="Card Appearance">
            <div className="flex flex-wrap gap-2">
              {CARD_COLORS.map(({ label, value }) => (
                <button key={value} type="button"
                  onClick={() => setForm(p => ({ ...p, color: value }))}
                  className={`${value} w-8 h-8 rounded-lg transition-all ${form.color === value ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''}`}
                  title={label}
                />
              ))}
            </div>
          </Section>

          <Section title="Card Info">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Card Name *" value={form.cardName} onChange={f('cardName')} placeholder="e.g. Chase Sapphire" required />
              <Field label="Bank Name *" value={form.bankName} onChange={f('bankName')} placeholder="e.g. Chase" required />
              <Field label="Cardholder Name" value={form.cardholderName} onChange={f('cardholderName')} placeholder="Your Name" />
              <SelectField label="Network" value={form.network} onChange={f('network')} options={CARD_NETWORKS} />
              <Field label="Card Number" value={form.cardNumber} onChange={f('cardNumber')} placeholder="Last 4 digits sufficient" maxLength={19} />
              <Field label="Expiry Date" value={form.expiryDate} onChange={f('expiryDate')} placeholder="MM/YY" />
            </div>
          </Section>

          <Section title="Financial Details">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Credit Limit ($)" value={form.creditLimit} onChange={f('creditLimit')} type="number" min="0" placeholder="5000" />
              <Field label="Current Balance ($)" value={form.balance} onChange={f('balance')} type="number" min="0" placeholder="0" />
              <Field label="APR (%)" value={form.apr} onChange={f('apr')} type="number" min="0" step="0.01" placeholder="24.99" />
              <Field label="Cash Advance APR (%)" value={form.cashAdvanceApr} onChange={f('cashAdvanceApr')} type="number" min="0" step="0.01" placeholder="29.99" />
              <Field label="Annual Fee ($)" value={form.annualFee} onChange={f('annualFee')} type="number" min="0" placeholder="0" />
              <Field label="Minimum Payment ($)" value={form.minimumPayment} onChange={f('minimumPayment')} type="number" min="0" placeholder="25" />
            </div>
          </Section>

          <Section title="Rewards">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rewards Rate (%)" value={form.rewardsRate} onChange={f('rewardsRate')} type="number" min="0" step="0.01" placeholder="1.5" />
              <SelectField label="Rewards Type" value={form.rewardsType} onChange={f('rewardsType')} options={['Points', 'Miles', 'Cash Back', 'None']} />
              <Field label="Current Rewards Balance" value={form.rewardsBalance} onChange={f('rewardsBalance')} type="number" min="0" placeholder="0" />
            </div>
          </Section>

          <Section title="Billing Dates">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Statement Date (day of month)" value={form.statementDate} onChange={f('statementDate')} placeholder="e.g. 15" />
              <Field label="Payment Due Date" value={form.paymentDueDate} onChange={f('paymentDueDate')} type="date" />
            </div>
          </Section>

          <Section title="Notes">
            <textarea value={form.notes} onChange={f('notes')} rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              placeholder="Any notes about this card..." />
          </Section>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-400 hover:text-white border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">
              {modal === 'add' ? 'Add Card' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {selected && (
        <Modal open={modal === 'view'} onClose={() => setModal(null)} title="Card Details" size="md">
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-full max-w-xs">
                <CreditCardVisual card={selected} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Card Name" value={selected.cardName} />
              <InfoRow label="Bank" value={selected.bankName} />
              <InfoRow label="Network" value={selected.network} />
              <InfoRow label="Cardholder" value={selected.cardholderName} />
              <InfoRow label="Expires" value={selected.expiryDate} />
              <InfoRow label="Credit Limit" value={formatCurrency(selected.creditLimit || 0)} />
              <InfoRow label="Balance" value={formatCurrency(selected.balance || 0)} />
              <InfoRow label="Available Credit" value={formatCurrency((selected.creditLimit || 0) - (selected.balance || 0))} />
              <InfoRow label="APR" value={`${selected.apr || 0}%`} />
              <InfoRow label="Annual Fee" value={formatCurrency(selected.annualFee || 0)} />
              <InfoRow label="Rewards" value={`${selected.rewardsBalance || 0} ${selected.rewardsType || 'pts'}`} />
              <InfoRow label="Min Payment" value={formatCurrency(selected.minimumPayment || 0)} />
            </div>
            {selected.notes && (
              <div>
                <p className="text-xs text-slate-500 mb-1">Notes</p>
                <p className="text-sm text-slate-300 bg-slate-800 rounded-lg p-3">{selected.notes}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setModal(null); setTimeout(() => openEdit(selected), 100) }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors">
                <Edit2 size={14} /> Edit Card
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete confirmation */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Card" size="sm">
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-slate-300 text-sm">
              Are you sure you want to delete <strong className="text-white">{confirmDelete.cardName}</strong>?
              This will also delete all associated transactions and payment records.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 text-sm border border-slate-700 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(confirmDelete.id)} className="flex-1 px-4 py-2 text-sm bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium transition-colors">
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder, required, min, step, maxLength }) {
  return (
    <div>
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        required={required} min={min} step={step} maxLength={maxLength}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
      />
    </div>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <select value={value} onChange={onChange}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}

function Metric({ label, value, highlight }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-sm font-semibold mt-0.5 ${highlight ? 'text-white' : 'text-slate-300'}`}>{value}</p>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="bg-slate-800/50 rounded-lg p-3">
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-white">{value || '—'}</p>
    </div>
  )
}
