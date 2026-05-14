import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/services'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { formatDate } from '../../utils/helpers'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const load = (p = 1, role = '') => {
    setLoading(true)
    const params = { page: p - 1, size: 20 }
    if (role) params.role = role
    adminAPI.getUsers(params).then(r => {
      const d = r.data.data || r.data
      setUsers(d.content || d || [])
      setTotalPages(d.totalPages || 1)
      setTotal(d.totalElements || (d.length || 0))
    }).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load(1, roleFilter) }, [roleFilter])

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role', render: v => {
      const colors = { ADMIN: 'badge-blue', DAIRY_OWNER: 'badge-yellow', FARMER: 'badge-green' }
      return <span className={colors[v] || 'badge-gray'}>{v}</span>
    }},
    { key: 'isActive', label: 'Status', render: v => <span className={v ? 'badge-green' : 'badge-red'}>{v ? 'Active' : 'Inactive'}</span> },
    { key: 'createdAt', label: 'Joined', render: v => formatDate(v) },
  ]

  return (
    <div className="animate-fade-in">
      <PageHeader title="Users" subtitle="All registered users on the platform" />
      <div className="card p-5">
        <div className="flex gap-2 mb-4 flex-wrap">
          {['', 'ADMIN', 'DAIRY_OWNER', 'FARMER'].map(role => (
            <button key={role} onClick={() => { setRoleFilter(role); setPage(1) }}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${roleFilter === role ? 'bg-green-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {role || 'All'}
            </button>
          ))}
        </div>
        <DataTable columns={columns} data={users} loading={loading}
          page={page} totalPages={totalPages} totalItems={total}
          onPageChange={(p) => { setPage(p); load(p, roleFilter) }} />
      </div>
    </div>
  )
}
