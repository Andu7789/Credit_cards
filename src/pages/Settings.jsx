import { useState, useRef } from 'react'
import { Download, Upload, Trash2, Save, Info } from 'lucide-react'
import { useStore } from '../store/useStore'
import Modal from '../components/Modal'

export default function Settings() {
  const { settings, updateSettings, exportData, importData, clearAllData, cards, transactions, payments } = useStore()
  const [confirmClear, setConfirmClear] = useState(false)
  const [form, setForm] = useState(settings)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef()

  function handleSave(e) {
    e.preventDefault()
    updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        importData(data)
        alert('Data imported successfully!')
      } catch {
        alert('Invalid backup file.')
      }
    }
    reader.readAsText(file)
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Configure your tracker preferences</p>
      </div>

      {/* Stats overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
          <Info size={16} className="text-indigo-400" /> Data Summary
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {[['Cards', cards.length], ['Transactions', transactions.length], ['Payments', payments.length]].map(([label, count]) => (
            <div key={label} className="bg-slate-800/50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{count}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Preferences */}
      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-300">Preferences</h2>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Currency</label>
          <select value={form.currency} onChange={f('currency')}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
            <option value="USD">USD — US Dollar ($)</option>
            <option value="EUR">EUR — Euro (€)</option>
            <option value="GBP">GBP — British Pound (£)</option>
            <option value="CAD">CAD — Canadian Dollar (C$)</option>
            <option value="AUD">AUD — Australian Dollar (A$)</option>
            <option value="JPY">JPY — Japanese Yen (¥)</option>
            <option value="INR">INR — Indian Rupee (₹)</option>
            <option value="MXN">MXN — Mexican Peso</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Payment Reminder — Days Before Due</label>
          <select value={form.notifyDaysBefore} onChange={f('notifyDaysBefore')}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
            {[1, 2, 3, 5, 7, 10, 14].map(d => (
              <option key={d} value={d}>{d} day{d > 1 ? 's' : ''} before</option>
            ))}
          </select>
        </div>

        <button type="submit"
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${saved ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}>
          <Save size={16} /> {saved ? 'Saved!' : 'Save Preferences'}
        </button>
      </form>

      {/* Data management */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-300">Data Management</h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-white">Export Data</p>
              <p className="text-xs text-slate-500 mt-0.5">Download all your data as a JSON backup</p>
            </div>
            <button onClick={exportData}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
              <Download size={15} /> Export
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-white">Import Data</p>
              <p className="text-xs text-slate-500 mt-0.5">Restore from a JSON backup file</p>
            </div>
            <button onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
              <Upload size={15} /> Import
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          </div>

          <div className="flex items-center justify-between p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl">
            <div>
              <p className="text-sm font-medium text-rose-300">Clear All Data</p>
              <p className="text-xs text-slate-500 mt-0.5">Permanently delete all cards, transactions, and payments</p>
            </div>
            <button onClick={() => setConfirmClear(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 rounded-lg transition-colors">
              <Trash2 size={15} /> Clear
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-3">About CardTracker</h2>
        <div className="space-y-2 text-sm text-slate-400">
          <p>CardTracker v1.0 — A personal credit card management app.</p>
          <p>All data is stored locally in your browser. Nothing is sent to any server.</p>
          <ul className="list-disc list-inside space-y-1 text-slate-500 text-xs mt-2">
            <li>Track multiple credit cards with full details</li>
            <li>Log and categorize all transactions</li>
            <li>Monitor credit utilization and APR</li>
            <li>Track rewards points / miles / cash back</li>
            <li>Payment due date reminders</li>
            <li>Rich analytics with charts</li>
            <li>Export / import your data</li>
          </ul>
        </div>
      </div>

      {/* Confirm clear */}
      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="Clear All Data" size="sm">
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            This will permanently delete all <strong className="text-white">{cards.length} cards</strong>,{' '}
            <strong className="text-white">{transactions.length} transactions</strong>, and{' '}
            <strong className="text-white">{payments.length} payment records</strong>. This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setConfirmClear(false)} className="flex-1 px-4 py-2 text-sm border border-slate-700 text-slate-400 rounded-lg hover:bg-slate-800 transition-colors">Cancel</button>
            <button onClick={() => { clearAllData(); setConfirmClear(false) }} className="flex-1 px-4 py-2 text-sm bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors">Delete Everything</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
