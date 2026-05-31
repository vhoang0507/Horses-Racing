import { useEffect, useState } from 'react'
import { getJockeyResults } from '../api'
import { useSession } from '../auth/SessionContext'

export function JockeyResultsPage() {
  const { session } = useSession()
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (session?.user.role !== 'JOCKEY') return
    getJockeyResults()
      .then(setData)
      .catch(() => setError('Failed to load results'))
  }, [session])

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>My Results (Jockey)</h2>
      <p className="muted">Kết quả thi đấu của bạn.</p>

      {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
      {!data && !error ? <p className="muted">Loading…</p> : null}

      {data && data.stats ? (
        <div style={{ marginBottom: 12 }}>
          <p>
            Tổng số cuộc đua: <strong>{data.stats.totalRaces}</strong> | 
            Thắng: <strong>{data.stats.wins}</strong> | 
            Top 3: <strong>{data.stats.topThree}</strong> | 
            Tổng giải thưởng: <strong>{data.stats.totalPrizes?.toLocaleString()} VND</strong>
          </p>
        </div>
      ) : null}

      {data && data.results && data.results.length === 0 ? (
        <p className="muted">Chưa có kết quả thi đấu.</p>
      ) : null}

      {data && data.results && data.results.length > 0 ? (
        <ul>
          {data.results.map((r: any) => (
            <li key={r._id} style={{ marginBottom: 8 }}>
              <strong>{r.raceId?.name || 'Race'}</strong>
              <span className="muted"> — Vị trí: #{r.position}</span>
              <span className="muted"> | Ngựa: {r.horseId?.name || 'N/A'}</span>
              {r.prizeAmount ? <span className="muted"> | Giải: {r.prizeAmount.toLocaleString()} VND</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
