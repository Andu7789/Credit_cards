import { maskCardNumber } from '../utils/formatters'
import { Wifi } from 'lucide-react'

export default function CreditCardVisual({ card, small = false }) {
  const gradient = card.color || 'card-gradient-1'

  if (small) {
    return (
      <div className={`${gradient} rounded-xl p-3 text-white relative overflow-hidden w-full aspect-[1.586/1]`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white transform translate-x-8 -translate-y-8" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white transform -translate-x-6 translate-y-6" />
        </div>
        <div className="relative h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold opacity-90 truncate max-w-[70%]">{card.bankName || 'Bank'}</span>
            <Wifi size={14} className="rotate-90 opacity-70 shrink-0" />
          </div>
          <div>
            <div className="text-xs opacity-70 font-mono tracking-wider mb-0.5">
              •••• {card.lastFour || '0000'}
            </div>
            <div className="text-xs font-medium truncate">{card.cardholderName || 'CARDHOLDER'}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${gradient} rounded-2xl p-6 text-white relative overflow-hidden w-full`} style={{ aspectRatio: '1.586/1', maxWidth: 380 }}>
      {/* Background circles */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white transform translate-x-16 -translate-y-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white transform -translate-x-12 translate-y-12" />
      </div>

      <div className="relative h-full flex flex-col justify-between">
        {/* Top row */}
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-bold opacity-90">{card.bankName || 'Bank Name'}</p>
            <p className="text-xs opacity-60 mt-0.5">{card.cardName || 'Credit Card'}</p>
          </div>
          <div className="flex items-center gap-1">
            <Wifi size={20} className="rotate-90 opacity-80" />
          </div>
        </div>

        {/* Chip */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-7 rounded bg-yellow-300/80 flex items-center justify-center">
            <div className="w-6 h-4 rounded-sm border border-yellow-600/40 grid grid-cols-2 gap-px p-0.5">
              <div className="bg-yellow-600/40 rounded-sm" />
              <div className="bg-yellow-600/40 rounded-sm" />
              <div className="bg-yellow-600/40 rounded-sm" />
              <div className="bg-yellow-600/40 rounded-sm" />
            </div>
          </div>
        </div>

        {/* Card number */}
        <div>
          <p className="text-lg font-mono tracking-widest opacity-90">
            {maskCardNumber(card.cardNumber)}
          </p>
        </div>

        {/* Bottom row */}
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs opacity-60 uppercase tracking-wider">Card Holder</p>
            <p className="text-sm font-semibold mt-0.5 uppercase">{card.cardholderName || 'YOUR NAME'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs opacity-60 uppercase tracking-wider">Expires</p>
            <p className="text-sm font-semibold mt-0.5">{card.expiryDate || 'MM/YY'}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold opacity-80">{card.network || ''}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
