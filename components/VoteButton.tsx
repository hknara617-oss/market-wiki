'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

interface VoteButtonProps {
  opinionId: string
  initialVotes: number
}

export default function VoteButton({ opinionId, initialVotes }: VoteButtonProps) {
  const [votes, setVotes] = useState(initialVotes)
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleVote() {
    if (voted || loading) return
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase
      .from('opinions')
      .update({ votes: votes + 1 })
      .eq('id', opinionId)

    if (!error) {
      setVotes(v => v + 1)
      setVoted(true)
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleVote}
      disabled={voted || loading}
      className={`px-5 py-2 rounded-full font-bold text-sm transition-all ${
        voted
          ? 'bg-green-100 text-green-700 border-2 border-green-400 cursor-default'
          : loading
          ? 'bg-gray-100 text-gray-400 border-2 border-gray-300 cursor-wait'
          : 'bg-white text-blue-700 border-2 border-blue-400 hover:bg-blue-50 cursor-pointer'
      }`}
    >
      {voted ? `✓ Agreed (${votes})` : loading ? 'Saving...' : `👍 Agree (${votes})`}
    </button>
  )
}
