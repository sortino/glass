'use client'

import { useState } from 'react'
import { Glass, GlassButton } from 'sortino-glass'

export default function Photo({ src }) {
  const [saved, setSaved] = useState(false)

  return (
    <Glass src={src} draggable
      finish={saved ? 'color' : 'clear'}>
      <GlassButton
        aria-pressed={saved}
        onClick={() => setSaved(!saved)}>
        {saved ? 'Saved' : 'Save'}
      </GlassButton>
    </Glass>
  )
}
