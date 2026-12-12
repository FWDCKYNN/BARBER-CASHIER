interface Props {
  label: string
  value: string
  tone?: 'default' | 'dark'
}

export default function StatCard({ label, value, tone = 'default' }: Props) {
  const dark = tone === 'dark'
  return (
    <div className={`rounded-2xl p-4 ${dark ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
      <p className={`text-xs ${dark ? 'text-neutral-300' : 'text-neutral-500'}`}>{label}</p>
      <p className={`mt-1 font-bold ${dark ? 'text-3xl' : 'text-lg'}`}>{value}</p>
    </div>
  )
}