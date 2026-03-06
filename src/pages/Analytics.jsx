import { useMemo, useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts'
import { useStore } from '../store/useStore'
import { formatCurrency, CATEGORY_COLORS } from '../utils/formatters'
import { format, subMonths, startOfMonth, endOfMonth, parseISO, eachDayOfInterval } from 'date-fns'

const MONTHS = 6

export default function Analytics() {
  const { cards, transactions } = useStore()
  const [activeTab, setActiveTab] = useState('spending')

  // Spending by month per card
  const monthlyPerCard = useMemo(() => {
    const months = Array.from({ length: MONTHS }, (_, i) => subMonths(new Date(), MONTHS - 1 - i))
    return months.map(m => {
      const start = startOfMonth(m)
      const end = endOfMonth(m)
      const entry = { month: format(m, 'MMM yy') }
      cards.forEach(c => {
        entry[c.cardName] = transactions
          .filter(t => t.cardId === c.id && t.type !== 'payment' && t.type !== 'credit')
          .filter(t => { const d = parseISO(t.date); return d >= start && d <= end })
          .reduce((s, t) => s + (t.amount || 0), 0)
      })
      return entry
    })
  }, [cards, transactions])

  // Category breakdown - all time
  const categoryBreakdown = useMemo(() => {
    const map = {}
    transactions
      .filter(t => t.type !== 'payment' && t.type !== 'credit')
      .forEach(t => {
        const cat = t.category || 'Other'
        map[cat] = (map[cat] || 0) + (t.amount || 0)
      })
    return Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
  }, [transactions])

  // Monthly totals
  const monthlyTotals = useMemo(() => {
    return Array.from({ length: MONTHS }, (_, i) => {
      const m = subMonths(new Date(), MONTHS - 1 - i)
      const start = startOfMonth(m)
      const end = endOfMonth(m)
      const spending = transactions
        .filter(t => t.type !== 'payment' && t.type !== 'credit')
        .filter(t => { const d = parseISO(t.date); return d >= start && d <= end })
        .reduce((s, t) => s + (t.amount || 0), 0)
      const payments = transactions
        .filter(t => t.type === 'payment')
        .filter(t => { const d = parseISO(t.date); return d >= start && d <= end })
        .reduce((s, t) => s + (t.amount || 0), 0)
      return { month: format(m, 'MMM'), spending: Math.round(spending), payments: Math.round(payments) }
    })
  }, [transactions])

  // Daily spending for current month
  const dailyThisMonth = useMemo(() => {
    const now = new Date()
    const start = startOfMonth(now)
    const end = now
    const days = eachDayOfInterval({ start, end })
    return days.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd')
      const total = transactions
        .filter(t => t.type !== 'payment' && t.type !== 'credit' && t.date === dayStr)
        .reduce((s, t) => s + (t.amount || 0), 0)
      return { day: format(day, 'd'), total: Math.round(total) }
    })
  }, [transactions])

  // Card comparison
  const cardComparison = useMemo(() => {
    return cards.map(c => ({
      name: c.cardName,
      balance: c.balance || 0,
      limit: c.creditLimit || 0,
      utilization: c.creditLimit ? Math.round((c.balance / c.creditLimit) * 100) : 0,
      spending: transactions.filter(t => t.cardId === c.id && t.type !== 'payment' && t.type !== 'credit')
        .reduce((s, t) => s + (t.amount || 0), 0),
    }))
  }, [cards, transactions])

  const totalSpend = transactions.filter(t => t.type !== 'payment' && t.type !== 'credit').reduce((s, t) => s + (t.amount || 0), 0)

  const CARD_CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#f43f5e', '#06b6d4', '#84cc16', '#a78bfa', '#fb7185']

  const TOOLTIP_STYLE = { background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }

  const tabs = [
    { id: 'spending', label: 'Spending' },
    { id: 'categories', label: 'Categories' },
    { id: 'cards', label: 'Cards' },
    { id: 'trends', label: 'Trends' },
  ]

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Total all-time spending: {formatCurrency(totalSpend)}</p>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
          <p className="text-slate-500">Add transactions to see your analytics.</p>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 w-fit">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'spending' && (
            <div className="space-y-6">
              {/* Monthly spending vs payments */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-slate-300 mb-4">Monthly Spending vs Payments</h2>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={monthlyTotals} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [formatCurrency(v)]} />
                    <Legend />
                    <Bar dataKey="spending" fill="#6366f1" radius={[4, 4, 0, 0]} name="Spending" />
                    <Bar dataKey="payments" fill="#10b981" radius={[4, 4, 0, 0]} name="Payments" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Daily this month */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-slate-300 mb-4">Daily Spending — {format(new Date(), 'MMMM yyyy')}</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={dailyThisMonth}>
                    <defs>
                      <linearGradient id="daily" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [formatCurrency(v), 'Spending']} />
                    <Area type="monotone" dataKey="total" stroke="#f59e0b" strokeWidth={2} fill="url(#daily)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-300 mb-4">All-Time by Category</h2>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={categoryBreakdown} cx="50%" cy="50%" outerRadius={100} dataKey="value" paddingAngle={2}>
                        {categoryBreakdown.map((entry, i) => (
                          <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#94a3b8'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [formatCurrency(v)]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-300 mb-4">Category Breakdown</h2>
                  <div className="space-y-3">
                    {categoryBreakdown.map(({ name, value }) => {
                      const pct = totalSpend ? (value / totalSpend) * 100 : 0
                      return (
                        <div key={name}>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[name] || '#94a3b8' }} />
                              <span className="text-slate-300">{name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-slate-500 text-xs">{pct.toFixed(1)}%</span>
                              <span className="text-white font-medium">{formatCurrency(value)}</span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-slate-800 rounded-full">
                            <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: CATEGORY_COLORS[name] || '#94a3b8' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cards' && (
            <div className="space-y-6">
              {/* Per-card monthly spending */}
              {cards.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-300 mb-4">Monthly Spending by Card</h2>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={monthlyPerCard}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [formatCurrency(v)]} />
                      <Legend />
                      {cards.map((c, i) => (
                        <Bar key={c.id} dataKey={c.cardName} stackId="a" fill={CARD_CHART_COLORS[i % CARD_CHART_COLORS.length]} radius={i === cards.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Card comparison table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800">
                  <h2 className="text-sm font-semibold text-slate-300">Card Comparison</h2>
                </div>
                <div className="divide-y divide-slate-800/50">
                  {cardComparison.map((c, i) => (
                    <div key={c.name} className="px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="col-span-2 sm:col-span-1">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ background: CARD_CHART_COLORS[i % CARD_CHART_COLORS.length] }} />
                          <span className="text-sm font-medium text-white">{c.name}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Balance</p>
                        <p className="text-sm font-semibold text-white">{formatCurrency(c.balance)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Utilization</p>
                        <p className="text-sm font-semibold text-white">{c.utilization}%</p>
                        <div className="h-1 bg-slate-800 rounded-full mt-1">
                          <div className="h-1 rounded-full bg-indigo-500" style={{ width: `${Math.min(c.utilization, 100)}%` }} />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Total Spending</p>
                        <p className="text-sm font-semibold text-white">{formatCurrency(c.spending)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-slate-300 mb-4">Spending Trend</h2>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={monthlyTotals}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [formatCurrency(v)]} />
                    <Legend />
                    <Line type="monotone" dataKey="spending" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Spending" />
                    <Line type="monotone" dataKey="payments" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Payments" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Insights */}
              <div className="grid sm:grid-cols-3 gap-4">
                {(() => {
                  const totals = monthlyTotals.map(m => m.spending)
                  const avg = totals.reduce((a, b) => a + b, 0) / totals.length
                  const max = Math.max(...totals)
                  const min = Math.min(...totals.filter(t => t > 0))
                  const maxMonth = monthlyTotals[totals.indexOf(max)]?.month
                  return [
                    { label: 'Avg Monthly Spend', value: formatCurrency(avg), sub: 'last 6 months' },
                    { label: 'Highest Month', value: formatCurrency(max), sub: maxMonth || '—' },
                    { label: 'Lowest Month', value: formatCurrency(min || 0), sub: 'with spending' },
                  ].map(({ label, value, sub }) => (
                    <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
                      <p className="text-2xl font-bold text-white">{value}</p>
                      <p className="text-sm text-slate-400 mt-1">{label}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{sub}</p>
                    </div>
                  ))
                })()}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
