export default function StatCard({ label, value, icon: Icon, iconColor = 'bg-green-100 text-green-700', trend, unit }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="label text-slate-400 mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>
            {value ?? '—'}
            {unit && <span className="text-base font-medium text-slate-500 ml-1">{unit}</span>}
          </p>
          {trend != null && (
            <p className={`text-xs mt-1 font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs yesterday
            </p>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  )
}
