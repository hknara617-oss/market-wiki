import { createClient } from '../../../../lib/supabase'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default async function ContributePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createClient()

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (!event) redirect('/')

  async function submitOpinion(formData: FormData) {
    'use server'

    const { id } = await params
    const supabase = createClient()
    const reason = (formData.get('reason') as string).trim()
    const evidence = (formData.get('evidence') as string).trim()

    if (!reason) return

    await supabase.from('opinions').insert({
      event_id: id,
      reason,
      evidence: evidence || null,
      votes: 1,
    })

    revalidatePath(`/event/${id}`)
    redirect(`/event/${id}`)
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="border-b-2 border-black pb-4 mb-8">
        <a href={`/event/${id}`} className="text-blue-600 hover:underline font-bold">
          ← Back to Event
        </a>
        <h1 className="text-4xl font-serif font-bold italic text-blue-900 mt-4">MARKET WIKI</h1>
        <p className="text-sm text-gray-600">The Free Market Knowledge Base</p>
      </header>

      <div className="mb-8">
        <h2 className="text-3xl font-serif font-bold mb-2">Propose Alternative Consensus</h2>
        <p className="text-gray-600 text-lg">
          Event:{' '}
          <span className="font-bold text-black">
            {event.ticker} {event.price_change > 0 ? '+' : ''}{event.price_change}%
          </span>
        </p>
      </div>

      <form action={submitOpinion} className="space-y-6">
        <div>
          <label htmlFor="reason" className="block font-bold mb-2 text-lg">
            Your Consensus <span className="text-red-500">*</span>
          </label>
          <input
            id="reason"
            type="text"
            name="reason"
            required
            maxLength={200}
            placeholder="e.g., Sector Rotation from Tech to Energy"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg"
          />
          <p className="text-sm text-gray-500 mt-1">One concise explanation (max 200 chars)</p>
        </div>

        <div>
          <label htmlFor="evidence" className="block font-bold mb-2 text-lg">
            Evidence <span className="text-red-500">*</span>
          </label>
          <textarea
            id="evidence"
            name="evidence"
            required
            rows={6}
            placeholder={`Provide supporting evidence:\n- News article links\n- Data sources\n- Analyst reports`}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 font-mono text-sm"
          />
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
          <p className="font-semibold text-yellow-900">⚠️ Citation Required</p>
          <p className="text-sm text-yellow-800 mt-1">
            Like Wikipedia, all proposals must include verifiable evidence.
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors"
        >
          Submit for Community Review →
        </button>
      </form>
    </div>
  )
}
