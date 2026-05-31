import { http } from './http'
import type { Invite, Prediction, Race, Role, Session, Tournament, Horse } from '../types'

// Khai báo Base URL cho Backend Node.js thực tế
const BE_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

// ============================================================================
// 1. CÁC API THỰC TẾ ĐÃ KẾT NỐI VỚI NODE.JS BACKEND
// ============================================================================

export async function login(params: { email: string; password: string; role: Role }): Promise<Session> {
  const res = await http.post(`${BE_BASE_URL}/auth/login`, {
    email: params.email,
    password: params.password,
  })
  const data = res.data
  return {
    token: data.accessToken,
    user: {
      id: data.user.userId,
      name: data.user.fullName,
      role: data.user.role,
      email: params.email,
    },
  }
}

export async function register(params: { name: string; email: string; password: string; role: Role }): Promise<Session> {
  // 1. Đăng ký tài khoản mới trên Backend
  await http.post(`${BE_BASE_URL}/auth/register`, {
    email: params.email,
    password: params.password,
    fullName: params.name,
    role: params.role,
  })
  
  // 2. Tự động đăng nhập sau khi đăng ký để trả về Session
  return login({
    email: params.email,
    password: params.password,
    role: params.role,
  })
}

export async function getHorses(): Promise<Horse[]> {
  // Gọi API lấy danh sách ngựa của tôi (Chỉ dành cho OWNER)
  const res = await http.get(`${BE_BASE_URL}/horses/me`)
  // Map dữ liệu từ MongoDB Mongoose sang kiểu dữ liệu Horse của Frontend
  return res.data.map((h: any) => ({
    id: h._id,
    name: h.name,
    ownerId: h.ownerId,
  })) as Horse[]
}

// ============================================================================
// 2. TOURNAMENTS - KẾT NỐI API THỰC
// ============================================================================

export async function getTournaments(): Promise<Tournament[]> {
  const res = await http.get(`${BE_BASE_URL}/tournaments`)
  const data = res.data
  // BE trả về { total, page, limit, tournaments: [...] }
  const tournaments = data.tournaments || data
  return (Array.isArray(tournaments) ? tournaments : []).map((t: any) => ({
    id: t._id,
    name: t.name,
    location: t.venue || t.location || '',
    startDate: t.startDate ? t.startDate.split('T')[0] : '',
    endDate: t.endDate ? t.endDate.split('T')[0] : '',
  })) as Tournament[]
}

export async function getTournament(id: string): Promise<Tournament> {
  const res = await http.get(`${BE_BASE_URL}/tournaments/${id}`)
  const t = res.data
  return {
    id: t._id,
    name: t.name,
    location: t.venue || t.location || '',
    startDate: t.startDate ? t.startDate.split('T')[0] : '',
    endDate: t.endDate ? t.endDate.split('T')[0] : '',
  } as Tournament
}

// ============================================================================
// 3. RACES - KẾT NỐI API THỰC
// ============================================================================

export async function getRaces(): Promise<Race[]> {
  const res = await http.get(`${BE_BASE_URL}/races`)
  const data = res.data
  // BE trả về { total, page, limit, races: [...] }
  const races = data.races || data
  return (Array.isArray(races) ? races : []).map((r: any) => ({
    id: r._id,
    tournamentId: r.tournamentId?._id || r.tournamentId || '',
    name: r.name,
    scheduledAt: r.scheduledAt,
    status: r.status,
  })) as Race[]
}

export async function getRace(id: string): Promise<Race> {
  const res = await http.get(`${BE_BASE_URL}/races/${id}`)
  const r = res.data
  return {
    id: r._id,
    tournamentId: r.tournamentId?._id || r.tournamentId || '',
    name: r.name,
    scheduledAt: r.scheduledAt,
    status: r.status,
  } as Race
}

// ============================================================================
// 4. JOCKEY INVITATIONS - KẾT NỐI API THỰC
// ============================================================================

export async function getInvites(): Promise<Invite[]> {
  const res = await http.get(`${BE_BASE_URL}/jockeys/me/invitations`)
  const data = res.data
  // BE trả về { invitations: [...], pagination: {...} }
  const invitations = data.invitations || data
  return (Array.isArray(invitations) ? invitations : []).map((inv: any) => ({
    id: inv._id,
    horseId: inv.horseId?._id || inv.horseId || '',
    horseName: inv.horseId?.name || '',
    raceId: inv.raceId?._id || inv.raceId || '',
    raceName: inv.raceId?.name || '',
    ownerName: inv.ownerId?.name || inv.ownerId?.fullName || '',
    ownerEmail: inv.ownerId?.email || '',
    message: inv.message || '',
    status: inv.status,
    expiresAt: inv.expiresAt,
    sentAt: inv.sentAt,
  })) as Invite[]
}

export async function acceptInvite(invId: string): Promise<void> {
  await http.patch(`${BE_BASE_URL}/jockeys/me/invitations/${invId}/accept`)
}

export async function rejectInvite(invId: string): Promise<void> {
  await http.patch(`${BE_BASE_URL}/jockeys/me/invitations/${invId}/reject`)
}

// ============================================================================
// 5. JOCKEY SCHEDULE & RACES - KẾT NỐI API THỰC
// ============================================================================

export async function getJockeySchedule(): Promise<any> {
  const res = await http.get(`${BE_BASE_URL}/me/schedule`)
  return res.data
}

export async function getJockeyRaces(): Promise<any> {
  const res = await http.get(`${BE_BASE_URL}/jockeys/me/races`)
  return res.data
}

export async function getJockeyRaceDetail(raceId: string): Promise<any> {
  const res = await http.get(`${BE_BASE_URL}/jockeys/me/races/${raceId}`)
  return res.data
}

// ============================================================================
// 6. JOCKEY RESULTS - KẾT NỐI API THỰC
// ============================================================================

export async function getJockeyResults(): Promise<any> {
  const res = await http.get(`${BE_BASE_URL}/jockeys/me/results`)
  return res.data
}

// ============================================================================
// 7. JOCKEY PROFILE - KẾT NỐI API THỰC
// ============================================================================

export async function getJockeyProfile(): Promise<any> {
  const res = await http.get(`${BE_BASE_URL}/jockeys/me`)
  return res.data
}

export async function updateJockeyProfile(data: {
  age?: number
  experience?: number
  bio?: string
  image?: string
  specialties?: string[]
}): Promise<any> {
  const res = await http.put(`${BE_BASE_URL}/jockeys/me`, data)
  return res.data
}

// ============================================================================
// 8. CÁC API MOCK CÒN LẠI (cho các role khác)
// ============================================================================

export async function getPredictions(): Promise<Prediction[]> {
  const res = await http.get('/api/predictions')
  return res.data as Prediction[]
}

export async function getAdminUsers(): Promise<Array<{ id: string; name: string; role: Role }>> {
  const res = await http.get('/api/admin/users')
  return res.data as Array<{ id: string; name: string; role: Role }>
}

export async function getRefereeRaces(): Promise<Race[]> {
  const res = await http.get('/api/referee/races')
  return res.data as Race[]
}
