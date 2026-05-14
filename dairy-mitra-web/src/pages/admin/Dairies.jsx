import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/services'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatDate } from '../../utils/helpers'

export default function AdminDairies() {
  const [dairies, setDairies] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    adminAPI.getDairies().then(r => setDairies(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const openDetail = async (dairy) => {
    setSelected(dairy)
    try {
      const r = await adminAPI.getDairyDetail(dairy.id)
      setDetail(r.data.data)
    } catch { setDetail(null) }
  }

  const columns = [
    { key: 'dairyName', label: 'Dairy Name' },
    { key: 'companyName', label: 'Company' },
    { key: 'ownerName', label: 'Owner' },
    { key: 'district', label: 'District' },
    { key: 'totalFarmers', label: 'Farmers', render: v => <span className="font-semibold">{v ?? 0}</span> },
    { key: 'isActive', label: 'Status', render: v => <span className={v ? 'badge-green' : 'badge-gray'}>{v ? 'Active' : 'Inactive'}</span> },
    { key: 'createdAt', label: 'Created', render: v => formatDate(v) },
  ]

  return (
    <div className="animate-fade-in">
      <PageHeader title="Dairies" subtitle="View all dairy collection centres" />
      <div className="card p-5">
        <DataTable columns={columns} data={dairies} loading={loading} onRowClick={openDetail} emptyText="No dairies found" />
      </div>

      <Modal isOpen={!!selected} onClose={() => { setSelected(null); setDetail(null) }} title={selected?.dairyName || 'Dairy Detail'} size="lg">
        {!detail ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-green-700 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Company', detail.companyName], ['Owner', detail.ownerName],
                ['Phone', detail.ownerPhone || '-'], ['Email', detail.ownerEmail || '-'],
                ['Location', detail.locationName], ['District', detail.district],
                ['State', detail.state], ['Pincode', detail.pincode],
                ['Total Farmers', detail.totalFarmers], ['This Month Milk', `${detail.thisMonthMilk || 0} L`],
              ].map(([k, v]) => (
                <div key={k} className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-xs text-slate-400 mb-0.5">{k}</p>
                  <p className="font-semibold text-slate-800">{v}</p>
                </div>
              ))}
            </div>

            {detail.recentEntries?.length > 0 && (
              <div>
                <h3 className="section-title mb-2">Recent Milk Entries</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['Date', 'Farmer', 'Qty (L)', 'Amount'].map(h => <th key={h} className="table-header">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {detail.recentEntries.map((e, i) => (
                        <tr key={i} className="bg-white">
                          <td className="table-cell">{formatDate(e.collectionDate)}</td>
                          <td className="table-cell">{e.farmerName}</td>
                          <td className="table-cell">{e.quantityLitres}</td>
                          <td className="table-cell font-semibold text-green-700">₹{e.totalAmount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
