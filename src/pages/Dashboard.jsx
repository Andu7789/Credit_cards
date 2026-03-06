import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, CreditCard, AlertTriangle,
  DollarSign, Calendar, ArrowRight, Zap
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, daysUntil, utilizationBg, CATEGORY_COLORS } from '../utils/formatters'
import CreditCardVisual from '../components/CreditCardVisual'
import { format, subMonths, startOfMonth, endOfMonth, parseISO } from 'date-fns'

export default function Dashboard() {
  const { cards, transactions, payments } = useStore()

  const stats = useMemo(() => {
    const totalBalance = cards.reduce((s, c) => s + (c.balance || 0), 0)
    const totalLimit = cards.reduce((s, c) => s + (c.creditLimit || 0), 0)
    const utilization = totalLimit ? (totalBalance / totalLimit) * 100 : 0

    const thisMonth = transactions.filter(t => {
      const d = new Date(t.date)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && t.type !== 'payment'
    })
    const monthSpend = thisMonth.reduce((s, t) => s + (t.amount || 0), 0)

    const totalRewards = cards.reduce((s, c) => s + (c.rewardsBalance || 0), 0)
    const annualFees = cards.reduce((s, c) => s + (c.annualFee || 0), 0)

    const upcoming = payments
      .filter(p => !p.paid && daysUntil(p.dueDate) >= 0)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 3)

    const dueSoon = cards
      .filter(c => c.paymentDueDate && daysUntil(c.paymentDueDate) <= 7 && daysUntil(c.paymentDueDate) >= 0)

    return { totalBalance, totalLimit, utilization, monthSpend, totalRewards, annualFees, upcoming, dueSoon }
  }, [cards, transactions, payments])

  // Monthly spending for last 6 months
  const spendingTrend = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(new Date(), 5 - i)
      const start = startOfMonth(month)
      const end = endOfMonth(month)
      const total = transactions
        .filter(t => t.type !== 'payment' && t.type !== 'credit')
        .filter(t => { const d = parseISO(t.date); return d >= start && d <= end })
        .reduce((s, t) => s + (t.amount || 0), 0)
      return { month: format(month, 'MMM'), total: Math.round(total) }
    })
  }, [transactions])

  // Category breakdown for this month
  const categoryData = useMemo(() => {
    const now = new Date()
    const byCategory = {}
    transactions
      .filter(t => t.type !== 'payment' && t.type !== 'credit')
      .filter(t => {
        const d = new Date(t.date)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      })
      .forEach(t => {
        const cat = t.category || 'Other'
        byCategory[cat] = (byCategory[cat] || 0) + (t.amount || 0)
      })
    return Object.entries(byCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
  }, [transactions])

  const recentTx = transactions.slice(0, 5)

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <Link to="/cards" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <CreditCard size={16} /> Add Card
        </Link>
      </div>

      {/* Alerts */}
      {stats.dueSoon.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-300 font-medium text-sm">Payment due soon</p>
            <p className="text-slate-400 text-xs mt-0.5">
              {stats.dueSoon.map(c => `${c.cardName} (${daysUntil(c.paymentDueDate)}d)`).join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign size={20} className="text-indigo-400" />}
          label="Total Balance"
          value={formatCurrency(stats.totalBalance)}
          sub={`of ${formatCurrency(stats.totalLimit)} limit`}
          color="indigo"
        />
        <StatCard
          icon={<TrendingUp size={20} className="text-rose-400" />}
          label="This Month"
          value={formatCurrency(stats.monthSpend)}
          sub="spending"
          color="rose"
        />
        <StatCard
          icon={<Zap size={20} className="text-amber-400" />}
          label="Utilization"
          value={`${stats.utilization.toFixed(1)}%`}
          sub={stats.utilization < 30 ? 'Excellent' : stats.utilization < 70 ? 'Good' : 'High'}
          color={stats.utilization < 30 ? 'emerald' : stats.utilization < 70 ? 'amber' : 'rose'}
        />
        <StatCard
          icon={<TrendingDown size={20} className="text-emerald-400" />}
          label="Rewards"
          value={formatCurrency(stats.totalRewards)}
          sub="earned"
          color="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Spending trend */}
        <div className="lg:col-span-2 bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Spending Trend (6 months)</h2>
          {spendingTrend.some(d => d.total > 0) ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={spendingTrend}>
                <defs>
                  <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }}
                  formatter={v => [formatCurrency(v), 'Spending']}
                />
                <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#spend)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart label="No spending data yet. Add transactions to see your trend." />
          )}
        </div>

        {/* Category pie */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">This Month by Category</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={2}>
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }}
                  formatter={v => [formatCurrency(v)]}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart label="No transactions this month." />
          )}
          <div className="space-y-1 mt-2">
            {categoryData.slice(0, 4).map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[d.name] || '#94a3b8' }} />
                  <span className="text-slate-400">{d.name}</span>
                </div>
                <span className="text-slate-300 font-medium">{formatCurrency(d.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cards overview */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300">My Cards</h2>
            <Link to="/cards" className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {cards.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard size={36} className="text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No cards yet.</p>
              <Link to="/cards" className="text-indigo-400 hover:text-indigo-300 text-sm mt-1 inline-block">Add your first card</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {cards.slice(0, 3).map(card => {
                const util = card.creditLimit ? (card.balance / card.creditLimit) * 100 : 0
                return (
                  <div key={card.id} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                    <div className="w-14 shrink-0">
                      <CreditCardVisual card={card} small />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{card.cardName}</p>
                      <p className="text-xs text-slate-400">{card.bankName} • ••{card.lastFour}</p>
                      <div className="mt-1.5">
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-slate-500">{formatCurrency(card.balance || 0)}</span>
                          <span className="text-slate-500">{util.toFixed(0)}%</span>
                        </div>
                        <div className="h-1 bg-slate-700 rounded-full">
                          <div className={`h-1 rounded-full ${utilizationBg(util)}`} style={{ width: `${Math.min(util, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400">APR</p>
                      <p className="text-sm font-semibold text-white">{card.apr || 0}%</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent transactions */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300">Recent Transactions</h2>
            <Link to="/transactions" className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentTx.length === 0 ? (
            <div className="text-center py-8">
              <Calendar size={36} className="text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No transactions yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTx.map(tx => {
                const card = cards.find(c => c.id === tx.cardId)
                const isCredit = tx.type === 'payment' || tx.type === 'credit'
                return (
                  <div key={tx.id} className="flex items-center gap-3 p-2.5 hover:bg-slate-800/50 rounded-lg transition-colors">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: CATEGORY_COLORS[tx.category] + '22' }}>
                      <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[tx.category] || '#94a3b8' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{tx.merchant || tx.description || 'Transaction'}</p>
                      <p className="text-xs text-slate-500">{tx.category} • {card?.cardName || 'Unknown card'}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-semibold ${isCredit ? 'text-emerald-400' : 'text-white'}`}>
                        {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                      </p>
                      <p className="text-xs text-slate-500">{formatDate(tx.date)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, sub, color }) {
  const borders = { indigo: 'border-indigo-500/20', rose: 'border-rose-500/20', amber: 'border-amber-500/20', emerald: 'border-emerald-500/20' }
  return (
    <div className={`bg-slate-900 border ${borders[color] || 'border-slate-800'} rounded-2xl p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
    </div>
  )
}

function EmptyChart({ label }) {
  return (
    <div className="h-[180px] flex items-center justify-center">
      <p className="text-slate-600 text-sm text-center">{label}</p>
    </div>
  )
}
