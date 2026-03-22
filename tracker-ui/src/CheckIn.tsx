import { useState, useEffect } from 'react'
import { getToday, submitEntry } from './api'

const QUESTIONS = [
  { label: 'Wake by 6am', short: 'Q1' },
  { label: 'Sit down at 6:00am', short: 'Q2' },
  { label: 'Work 6:00–7:00', short: 'Q3' },
  { label: 'Work 6–8am', short: 'Q4' },
  { label: '1 hour creative writing', short: 'Q5' },
  { label: '2 hours creative writing', short: 'Q6', sovereign: true },
  { label: 'Meditate 20+ min', short: 'Q7' },
  { label: 'No caffeine after 12pm', short: 'Q8' },
  { label: 'Asleep by 10pm', short: 'Q9' },
  { label: 'Asleep by 11pm', short: 'Q10' },
]

const GROUPS = [
  { name: 'Morning Block', range: [0, 6] as const },
  { name: 'Foundations', range: [6, 8] as const },
  { name: 'Evening', range: [8, 10] as const },
]

interface Props {
  onSubmitted: () => void
}

export default function CheckIn({ onSubmitted }: Props) {
  const [answers, setAnswers] = useState<boolean[]>(new Array(10).fill(false))
  const [date, setDate] = useState('')
  const [exists, setExists] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    getToday().then(data => {
      setDate(data.date)
      if (data.answers) {
        setAnswers(data.answers)
        setExists(true)
      }
      setLoaded(true)
    }).catch(() => setLoaded(true))
  }, [])

  const score = answers.filter(Boolean).length

  const toggle = (i: number) => {
    setAnswers(prev => {
      const next = [...prev]
      next[i] = !next[i]
      return next
    })
  }

  const submit = async () => {
    if (!date) return
    setSubmitting(true)
    try {
      await submitEntry(date, answers)
      onSubmitted()
    } catch {
      alert('Failed to submit. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  if (!loaded) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>Loading...</div>

  return (
    <div style={{ padding: '20px 16px', maxWidth: 420, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
          {exists ? 'Update Entry' : 'Daily Check-in'}
        </div>
        <div style={{ fontSize: 20, fontWeight: 600 }}>
          {date ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''}
        </div>
      </div>

      {GROUPS.map(group => (
        <div key={group.name} style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: 11,
            color: 'var(--text-dim)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: 8,
            paddingLeft: 2,
          }}>
            {group.name}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {QUESTIONS.slice(group.range[0], group.range[1]).map((q, idx) => {
              const i = group.range[0] + idx
              const active = answers[i]
              const isSovereign = q.sovereign

              return (
                <button
                  key={i}
                  onClick={() => toggle(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: isSovereign ? '16px 14px' : '12px 14px',
                    background: active
                      ? isSovereign ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.1)'
                      : 'var(--surface)',
                    border: isSovereign
                      ? `2px solid ${active ? 'var(--amber)' : 'var(--amber-dim)'}`
                      : `1px solid ${active ? 'rgba(34, 197, 94, 0.3)' : 'var(--border)'}`,
                    borderRadius: isSovereign ? 12 : 8,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <div style={{
                    width: isSovereign ? 28 : 22,
                    height: isSovereign ? 28 : 22,
                    borderRadius: '50%',
                    background: active
                      ? isSovereign ? 'var(--amber)' : 'var(--green)'
                      : 'transparent',
                    border: active
                      ? 'none'
                      : `2px solid ${isSovereign ? 'var(--amber-dim)' : '#333'}`,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease',
                  }}>
                    {active && (
                      <svg width={isSovereign ? 16 : 12} height={isSovereign ? 16 : 12} viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    {isSovereign && (
                      <div style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '0.2em',
                        color: 'var(--amber)',
                        marginBottom: 2,
                      }}>
                        SOVEREIGN BLOCK
                      </div>
                    )}
                    <div style={{
                      fontSize: isSovereign ? 16 : 14,
                      fontWeight: isSovereign ? 600 : 400,
                      color: active
                        ? isSovereign ? 'var(--amber)' : 'var(--text)'
                        : 'var(--text-dim)',
                    }}>
                      {q.label}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div style={{
        textAlign: 'center',
        fontSize: 32,
        fontWeight: 700,
        margin: '8px 0 16px',
        fontVariantNumeric: 'tabular-nums',
      }}>
        <span style={{ color: score >= 7 ? 'var(--green)' : score >= 4 ? 'var(--amber)' : 'var(--text-dim)' }}>
          {score}
        </span>
        <span style={{ color: 'var(--text-dim)', fontSize: 20 }}>/10</span>
      </div>

      <button
        onClick={submit}
        disabled={submitting}
        style={{
          width: '100%',
          padding: '16px',
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: '0.05em',
          background: 'var(--amber)',
          color: '#0a0a0a',
          border: 'none',
          borderRadius: 12,
          cursor: submitting ? 'not-allowed' : 'pointer',
          opacity: submitting ? 0.5 : 1,
          marginBottom: 20,
        }}
      >
        {submitting ? 'Saving...' : exists ? 'Update Entry' : 'Submit'}
      </button>
    </div>
  )
}
