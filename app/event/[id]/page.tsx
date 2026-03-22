import { createClient } from '../../../lib/supabase'
import VoteButton from '../../../components/VoteButton'
import { notFound } from 'next/navigation'

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createClient()

  const { data: event } = await supabase
    .from('events')
    .select(`
      *,
      opinions (
        id,
        reason,
        evidence,
        votes,
        created_at
      )
    `)
    .eq('id', id)
    .single()

  if (!event) notFound()

  const sortedOpinions = event.opinions?.sort((a: any, b: any) => b.votes - a.votes) || []
  const topOpinion = sortedOpinions[0]
  const totalVotes = sortedOpinions.reduce((sum: number, o: any) => sum + o.votes, 0)

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="border-b-2 border-black pb-4 mb-8">
        <a href="/" className="text-blue-600 hover:underline font-bold">← Back to Main</a>
        <h1 className="text-4xl font-serif font-bold italic text-blue-900 mt-4">MARKET WIKI</h1>
        <p className="text-sm text-gray-600">The Free Market Knowledge Base</p>
      </header>

      <div className="border-b-2 border-gray-300 pb-4 mb-6">
        <h2 className="text-3xl font-serif font-bold">
          {event.ticker} {event.price_change > 0 ? '+' : ''}{event.price_change}% Movement
        </h2>
        <p className="text-gray-600 mt-2">
          {new Date(event.event_date).toLocaleDateString('en-US', {
            month: 'long', day: 'numeric', year: 'numeric'
          })}
        </p>
      </div>

      {topOpinion && (
        <section className="mb-8">
          <div className="bg-yellow-50 border-l-8 border-yellow-400 p-6 shadow-sm">
            <h3 className="text-xl font-bold mb-3 text-yellow-900">Current Consensus ⭐</h3>
            <p className="text-3xl font-serif mb-3 font-semibold">{topOpinion.reason}</p>
            <p className="text-sm text-yellow-800 mb-4 font-medium">
              Agreement: {totalVotes > 0 ? Math.round((topOpinion.votes / totalVotes) * 100) : 0}%
              ({topOpinion.votes} contributors)
            </p>
            <div className="mb-4">
              <VoteButton opinionId={topOpinion.id} initialVotes={topOpinion.votes} />
            </div>
            {topOpinion.evidence && (
              <div className="mt-4 pt-4 border-t border-yellow-200">
                <p className="font-bold text-sm text-yellow-900 mb-1">Evidence:</p>
                <p className="text-yellow-950">{topOpinion.evidence}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {sortedOpinions.length > 1 && (
        <section className="mb-8">
          <h3 className="text-2xl font-serif border-b-2 pb-2 mb-6 font-bold">Alternative Views</h3>
          {sortedOpinions.slice(1).map((opinion: any) => (
            <article key={opinion.id} className="border-l-4 border-gray-300 pl-4 mb-6">
              <h4 className="font-bold text-xl mb-1">{opinion.reason}</h4>
              <p className="text-sm text-gray-500 mb-2 font-medium">
                {totalVotes > 0 ? Math.round((opinion.votes / totalVotes) * 100) : 0}% agreement
                ({opinion.votes} contributors)
              </p>
              <div className="mb-3">
                <VoteButton opinionId={opinion.id} initialVotes={opinion.votes} />
              </div>
              {opinion.evidence && (
                <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded">{opinion.evidence}</p>
              )}
            </article>
          ))}
        </section>
      )}

      <section className="border-t-2 border-gray-200 pt-8 mt-8">
        <h3 className="text-2xl font-serif font-bold mb-2">Have a Different Take?</h3>
        <p className="text-gray-600 mb-4">
          If you think the market moved for a different reason, propose your own consensus.
        </p>
        <a
          href={`/event/${event.id}/contribute`}
          className="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Propose a View
        </a>
      </section>
    </div>
  )
}
