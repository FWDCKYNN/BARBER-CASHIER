export default function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-400">{text}</div>
  )
}