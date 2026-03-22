import { createClient } from '../lib/supabase'

export default async function Home() {
  const supabase = createClient()

  const { data: events } = await supabase
    .from('events')
    .select(`
      *,
      opinions (
        id,
        reason,
        votes,
        evidence
      )
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="border-b-2 border-black pb-4 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-serif font-bold italic text-blue-900">MARKET WIKI</h1>
          <p className="text-sm text-gray-600">The Free Market Knowledge Base</p>
        </div>
        <a
          href="/add-event"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 transition-colors"
        >
          + Add Event
        </a>
      </header>

      <main>
        <h2 className="text-2xl font-serif mb-6 font-semibold">Today&apos;s Events</h2>

        {(!events || events.length === 0) && (
          <div className="p-10 border-2 border-dashed border-gray-200 text-center rounded-lg">
            <p className="text-gray-500 text-lg">No events yet.</p>
            <a href="/add-event" className="mt-4 inline-block text-blue-600 hover:underline font-bold">
              + Add the first event
            </a>
          </div>
        )}

        {events?.map(event => {
          const topOpinion = event.opinions?.sort((a: any, b: any) => b.votes - a.votes)[0]
          const totalVotes = event.opinions?.reduce((sum: number, o: any) => sum + o.votes, 0) || 0
          const agreement = topOpinion && totalVotes > 0
            ? Math.round((topOpinion.votes / totalVotes) * 100)
            : 0

          return (
            <article key={event.id} className="border-b py-8 hover:bg-gray-50 transition">
              <h3 className="text-3xl font-black mb-2">
                {event.price_change > 0 ? '📈' : '📉'}{' '}
                {event.ticker}{' '}
                {event.price_change > 0 ? '+' : ''}{event.price_change}%
              </h3>
              <p className="text-sm text-gray-500 mb-3">
                {new Date(event.event_date).toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric'
                })}
              </p>

              {topOpinion && (
                <div className="mt-4 bg-yellow-50 p-5 border-l-8 border-yellow-400 shadow-sm">
                  <p className="font-bold text-xl text-yellow-900">Consensus: {topOpinion.reason}</p>
                  <p className="text-sm text-yellow-700 mt-2 font-medium">
                    Agreement: {agreement}% ({topOpinion.votes} contributors)
                  </p>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <a
                  href={`/event/${event.id}`}
                  className="px-4 py-2 bg-black text-white text-sm font-bold rounded hover:bg-gray-800"
                >
                  [View Details]
                </a>
                <a
                  href={`/event/${event.id}/contribute`}
                  className="px-4 py-2 border-2 border-blue-600 text-blue-600 text-sm font-bold rounded hover:bg-blue-50"
                >
                  + Propose View
                </a>
              </div>
            </article>
          )
        })}
      </main>
    </div>
  )
}
