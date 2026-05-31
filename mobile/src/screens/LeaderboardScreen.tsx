import { useEffect, useState } from 'react'
import { FlatList, Text } from 'react-native'
import { getTournaments, getTournamentLeaderboard } from '../api'
import { Screen } from '../components/Screen'

export function LeaderboardScreen() {
  const [tournaments, setTournaments] = useState<any[]>([])
  const [selectedTournId, setSelectedTournId] = useState<string | null>(null)
  const [leaderboard, setLeaderboard] = useState<any>(null)

  useEffect(() => {
    getTournaments().then(setTournaments).catch(() => setTournaments([]))
  }, [])

  useEffect(() => {
    if (!selectedTournId) return
    setLeaderboard(null)
    getTournamentLeaderboard(selectedTournId).then(setLeaderboard).catch(() => setLeaderboard({ leaderboard: [] }))
  }, [selectedTournId])

  return (
    <Screen>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Leaderboard</Text>
      <Text style={{ color: '#666' }}>Bảng xếp hạng theo giải đấu.</Text>

      <Text style={{ fontWeight: '600', marginTop: 12 }}>Chọn giải đấu:</Text>
      <FlatList
        data={tournaments}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <Text
            style={{ padding: 6, color: selectedTournId === item.id ? '#1a7' : '#333' }}
            onPress={() => setSelectedTournId(item.id)}
          >
            {selectedTournId === item.id ? '✓ ' : ''}{item.name}
          </Text>
        )}
      />

      {selectedTournId && leaderboard ? (
        <>
          <Text style={{ fontWeight: '700', marginTop: 12 }}>Xếp hạng:</Text>
          {leaderboard.leaderboard && leaderboard.leaderboard.length > 0 ? (
            <FlatList
              data={leaderboard.leaderboard}
              keyExtractor={(item: any, idx: number) => item.horseId || idx.toString()}
              renderItem={({ item, index }: any) => (
                <Text style={{ paddingVertical: 2 }}>
                  #{index + 1} {item.horseName} — Wins: {item.wins} | Top3: {item.topThree} | Prize: {item.totalPrize?.toLocaleString()}
                </Text>
              )}
            />
          ) : <Text style={{ color: '#666' }}>Chưa có dữ liệu.</Text>}
        </>
      ) : null}
    </Screen>
  )
}
