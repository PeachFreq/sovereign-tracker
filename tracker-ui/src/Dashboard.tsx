import { useState, useEffect } from 'react'
import { getWeekReport, type WeekReport } from './api'

const Q_LABELS = [
  'Wake 6am', 'Sit 6am', 'Work 6–7', 'Work 6–8',
  '1hr write', '2hr write', 'Meditate', 'No caffeine',
  'Sleep 10pm', 'Sleep 11pm',
]

export default function Dashboard() {
  const [data, setData] = useState<WeekReport | null>(null)

  useEffect(() => {
    getWeekReport().then(setData).catch(() => {})
  }, [])

  if (!data) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>Loading...</div>

  const { streak, stats, grid } = data

  return (
    <div style={{ padding: '20px 16px', maxWidth: 420, margin: '0 auto' }}>
      {/* Streak */}
      <div style={{
        textAlign: 'center',
        padding: '24px 0',
        marginBottom: 24,
        background: 'var(--surface)',
        borderRadius: 16,
        border: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1 }}>
          <span role="img" aria-label="fire" style={{ marginRight: 8 }}>🔥</span>
          {streak}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 8 }}>
          day sovereign streak
        </div>
      </div>

      {/* Weekly Average */}
      {stats && stats.days_logged > 0 && (
        <div style={{
          display: 'flex',
          gap: 12,
          marginBottom: 24,
        }}>
          <StatCard label="Avg Score" value={`${stats.avg_score.toFixed(1)}/10`} />
          <StatCard label="Best Day" value={`${stats.max_score}/10`} />
          <StatCard label="Sovereign" value={`${stats.sovereign_blocks}/7`} accent />
        </div>
      )}

      {/* Grid */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontSize: 11,
          color: 'var(--text-dim)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          marginBottom: 12,
        }}>
          This Week
        </div>
        <div style={{
          background: 'var(--surface)',
          borderRadius: 12,
          border: '1px solid var(--border)',
          padding: '12px 8px',
          overflowX: 'auto',
        }}>
          {/* Day headers */}
          <div style={{ display: 'flex', marginBottom: 6 }}>
            <div style={{ width: 72, flexShrink: 0 }} />
            {grid.map(d => (
              <div key={d.date} style={{
                flex: 1,
                textAlign: 'center',
                fontSize: 11,
                color: 'var(--text-dim)',
                fontWeight: 500,
              }}>
                {d.day}
              </div>
            ))}
          </div>
          {/* Question rows */}
          {Q_LABELS.map((label, qi) => (
            <div key={qi} style={{
              display: 'flex',
              alignItems: 'center',
              height: 28,
            }}>
              <div style={{
                width: 72,
                flexShrink: 0,
                fontSize: 11,
                color: qi === 5 ? 'var(--amber)' : 'var(--text-dim)',
                fontWeight: qi === 5 ? 600 : 400,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {label}
              </div>
              {grid.map(d => (
                <div key={d.date} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  {d.answers === null ? (
                    <Dot color="#1a1a1a" />
                  ) : d.answers[qi] ? (
                    <Dot color={qi === 5 ? 'var(--amber)' : 'var(--green)'} />
                  ) : (
                    <Dot color="#333" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hit Rates */}
      {stats && stats.hit_rates && (
        <div style={{ marginBottom: 24 }}>
          <div style={{
            fontSize: 11,
            color: 'var(--text-dim)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}>
            Hit Rates
          </div>
          <div style={{
            background: 'var(--surface)',
            borderRadius: 12,
            border: '1px solid var(--border)',
            padding: '12px 14px',
          }}>
            {Object.entries(stats.hit_rates).map(([label, rate], i) => (
              <div key={label} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 0',
              }}>
                <div style={{
                  width: 90,
                  fontSize: 12,
                  color: i === 5 ? 'var(--amber)' : 'var(--text-dim)',
                  fontWeight: i === 5 ? 600 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {Q_LABELS[i]}
                </div>
                <div style={{
                  flex: 1,
                  height: 6,
                  background: '#1a1a1a',
                  borderRadius: 3,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${rate}%`,
                    background: i === 5 ? 'var(--amber)' : 'var(--green)',
                    borderRadius: 3,
                    transition: 'width 0.3s ease',
                  }} />
                </div>
                <div style={{
                  width: 36,
                  fontSize: 12,
                  fontVariantNumeric: 'tabular-nums',
                  textAlign: 'right',
                  color: 'var(--text-dim)',
                }}>
                  {Math.round(rate)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Dot({ color }: { color: string }) {
  return (
    <div style={{
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: color,
    }} />
  )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{
      flex: 1,
      background: 'var(--surface)',
      borderRadius: 12,
      border: `1px solid ${accent ? 'var(--amber-dim)' : 'var(--border)'}`,
      padding: '14px 8px',
      textAlign: 'center',
    }}>
      <div style={{
        fontSize: 20,
        fontWeight: 700,
        color: accent ? 'var(--amber)' : 'var(--text)',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}
      </div>
      <div style={{
        fontSize: 10,
        color: 'var(--text-dim)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginTop: 4,
      }}>
        {label}
      </div>
    </div>
  )
}
