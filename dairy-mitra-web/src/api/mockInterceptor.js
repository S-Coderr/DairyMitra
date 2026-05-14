import axios from 'axios'
import { DEMO_USERS, DEMO_PASSWORD, MOCK_RESPONSES } from './mockData'

export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true'

const delay = (ms = 320) => new Promise(r => setTimeout(r, ms))
const wrap = (data) => ({ data: { success: true, data } })

function parseBody(raw) {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try { return JSON.parse(raw) } catch { return {} }
}

function findMock(url) {
  const cleanUrl = url.split('?')[0]
  if (MOCK_RESPONSES[`GET ${cleanUrl}`] !== undefined)
    return MOCK_RESPONSES[`GET ${cleanUrl}`]
  for (const key of Object.keys(MOCK_RESPONSES)) {
    if (!key.startsWith('GET ')) continue
    const pattern = key.slice(4)
    const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, '[^/]+') + '$')
    if (regex.test(cleanUrl)) return MOCK_RESPONSES[key]
  }
  return null
}

// ── The key trick: cancel the real HTTP request and return mock data ──
// We throw a special axios Cancel so the response error interceptor
// can intercept it and resolve with mock data instead.
const MOCK_CANCEL_MSG = '__DAIRY_MITRA_MOCK__'

export function applyMockInterceptors(axiosInstance) {
  if (!IS_DEMO) return

  // REQUEST interceptor — build mock payload, then cancel real request
  axiosInstance.interceptors.request.use(async (config) => {
    await delay()

    const url = config.url || ''
    const method = (config.method || 'get').toUpperCase()
    let mockPayload = null

    // ── LOGIN ────────────────────────────────────────────────────────
    if (url.includes('/auth/login') && method === 'POST') {
      const { loginId = '', password = '' } = parseBody(config.data)
      const key = Object.keys(DEMO_USERS)
        .find(k => k.toLowerCase() === loginId.trim().toLowerCase())

      if (password !== DEMO_PASSWORD) {
        throw new axios.Cancel(JSON.stringify({
          tag: MOCK_CANCEL_MSG,
          error: true,
          status: 401,
          message: `Wrong password. Demo password is: ${DEMO_PASSWORD}`
        }))
      }
      if (!key) {
        throw new axios.Cancel(JSON.stringify({
          tag: MOCK_CANCEL_MSG,
          error: true,
          status: 404,
          message: `No account for "${loginId}". Try admin@dairymitra.com`
        }))
      }
      mockPayload = wrap(DEMO_USERS[key])
    }

    // ── REGISTER ─────────────────────────────────────────────────────
    else if (url.includes('/auth/register') && method === 'POST') {
      const body = parseBody(config.data)
      const role = url.includes('owner') ? 'DAIRY_OWNER' : 'FARMER'
      mockPayload = wrap({
        id: Date.now(), name: body.name || 'New User',
        email: body.email, phone: body.phone, role,
        token: `demo-${role.toLowerCase()}-token`,
        ...(role === 'FARMER' ? {
          supplierInfo: { supplierCode: 201, dairyId: body.dairyId || 1, dairyName: 'Demo Dairy', companyName: 'Amul' }
        } : {})
      })
    }

    // ── POST / PUT / DELETE mutations ─────────────────────────────────
    else if (['POST', 'PUT', 'DELETE'].includes(method)) {
      const body = parseBody(config.data)
      mockPayload = wrap({ id: Date.now(), ...body, createdAt: new Date().toISOString(), isActive: true })
    }

    // ── GET ───────────────────────────────────────────────────────────
    else {
      const found = findMock(url)
      mockPayload = wrap(found !== null ? found : [])
    }

    // Cancel the real HTTP call; carry mock payload in the message
    throw new axios.Cancel(JSON.stringify({ tag: MOCK_CANCEL_MSG, payload: mockPayload }))
  })

  // RESPONSE error interceptor — catch our mock cancels and resolve them
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (axios.isCancel(error)) {
        try {
          const msg = JSON.parse(error.message)
          if (msg.tag === MOCK_CANCEL_MSG) {
            if (msg.error) {
              // Deliberate mock error (bad password, not found, etc.)
              return Promise.reject({
                response: { status: msg.status, data: { message: msg.message } }
              })
            }
            // Success mock — resolve with payload
            return Promise.resolve(msg.payload)
          }
        } catch (_) {}
      }
      // Real network error while in demo mode → return empty safely
      return Promise.resolve(wrap([]))
    }
  )
}
