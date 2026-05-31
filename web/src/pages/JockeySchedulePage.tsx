import { useEffect, useState } from 'react'
import { getJockeySchedule } from '../api'
import { useSession } from '../auth/SessionContext'

export function JockeySchedulePage() {
  const { session } = useSession()
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (session?.user.role !== 'JOCKEY') return
    getJockeySchedule()
      .then(setData)
      .catch(() => setError('Failed to load schedule'))
  }, [session])

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>My Schedule (Jockey)</h2>
      <p className="muted">Lịch thi đấu sắp tới.</p>

      {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
      {!data && !error ? <p className="muted">Loading…</p> : null}

      {data && data.count === 0 ? (
        <p className="muted">Không có lịch thi đấu nào.</p>
      ) : null}

      {data && data.data && data.data.length > 0 ? (
        <ul>
          {data.data.map((schedule: any) => (
            <li key={schedule._id} style={{ marginBottom: 8 }}>
              <strong>{schedule.raceName}</strong>
              <span className="muted"> — {schedule.location}</span>
              <span className="muted"> ({schedule.status})</span>
              {schedule.scheduledTime ? (
                <span className="muted" style={{ display: 'block', fontSize: '0.85em' }}>
                  {new Date(schedule.scheduledTime).toLocaleString()}
                </span>
              ) : null}
              {schedule.distance ? (
                <span className="muted" style={{ display: 'block', fontSize: '0.85em' }}>
                  Cự ly: {schedule.distance}m | Loại: {schedule.raceType}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
