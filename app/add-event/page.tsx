import { createClient } from '../../lib/supabase'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default function AddEventPage() {
  async function addEvent(formData: FormData) {
    'use server'

    const supabase = createClient()
    const ticker = (formData.get('ticker') as string).trim().toUpperCase()
    const priceChange = parseFloat(formData.get('price_change') as string)

    if (!ticker || isNaN(priceChange)) return

    const { data, error } = await supabase
      .from('events')
      .insert({
        ticker,
        event_date: new Date().toISOString().split('T')[0],
        price_change: priceChange,
      })
      .select()
      .single()

    revalidatePath('/')

    if (data && !error) {
      redirect(`/event/${data.id}/contribute`)
    } else {
      redirect('/')
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="border-b-2 border-black pb-4 mb-8">
        <a href="/" className="text-blue-600 hover:underline font-bold">← Back to Main</a>
        <h1 className="text-4xl font-serif font-bold italic text-blue-900 mt-4">MARKET WIKI</h1>
        <p className="text-sm text-gray-600">The Free Market Knowledge Base</p>
      </header>

      <h2 className="text-3xl font-serif font-bold mb-2">Add Market Event</h2>
      <p className="text-gray-600 mb-8">
        Record a significant market movement. You&apos;ll be taken to propose the first consensus right after.
      </p>

      <form action={addEvent} className="space-y-6">
        <div>
          <label htmlFor="ticker" className="block font-bold mb-2 text-lg">
            Ticker Symbol <span className="text-red-500">*</span>
          </label>
          <input
            id="ticker"
            type="text"
            name="ticker"
            required
            maxLength={10}
            placeholder="e.g., NVDA"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-xl font-bold uppercase tracking-widest"
          />
        </div>

        <div>
          <label htmlFor="price_change" className="block font-bold mb-2 text-lg">
            Price Change (%) <span className="text-red-500">*</span>
          </label>
          <input
            id="price_change"
            type="number"
            step="0.01"
            name="price_change"
            required
            placeholder="e.g., 2.5 or -1.8"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-xl"
          />
          <p className="text-sm text-gray-500 mt-1">Use negative values for drops (e.g., -3.2)</p>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
          <p className="font-semibold text-blue-900">📋 Next Step</p>
          <p className="text-sm text-blue-800 mt-1">
            After adding the event, you&apos;ll propose the first consensus explanation.
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors"
        >
          Add Event &amp; Contribute Consensus →
        </button>
      </form>
    </div>
  )
}
