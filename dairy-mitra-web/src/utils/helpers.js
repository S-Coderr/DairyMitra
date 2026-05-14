export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(amount || 0)

export const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export const todayISO = () => new Date().toISOString().split('T')[0]

export const currentMonthISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const calcMilkAmount = (qty, fat, snf, fatRate, snfRate) => {
  const fatKg = (qty * fat) / 100
  const snfKg = (qty * snf) / 100
  const amount = fatKg * fatRate + snfKg * snfRate
  return { fatKg: +fatKg.toFixed(4), snfKg: +snfKg.toFixed(4), amount: +amount.toFixed(2) }
}

export const getErrorMessage = (error) => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.response?.data?.error) return error.response.data.error
  if (error?.message) return error.message
  return 'Something went wrong. Please try again.'
}

export const ROLES = { ADMIN: 'ADMIN', DAIRY_OWNER: 'DAIRY_OWNER', FARMER: 'FARMER' }
export const CATTLE_TYPES = ['COW', 'BUFFALO']
export const SESSIONS = ['MORNING', 'EVENING']
