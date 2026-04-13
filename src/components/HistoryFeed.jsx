import { useState } from 'react'
import { useCollection } from '../hooks/useFirestore'

function formatFirestoreTs(ts) {
  if (!ts) return '—'
  try {
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleTimeString()
  } catch {
    return '—'
  }
}

function payloadSummary(payload) {
  if (!payload) return '—'
  if (typeof payload === 'string') return payload
  if (typeof payload.raw !== 'undefined') return payload.raw
  if (typeof payload.value !== 'undefined') return String(payload.value)
  return JSON.stringify(payload)
}

function Row({ doc }) {
  return (
    <tr className="border-t border-gray-700 hover:bg-gray-700/40 transition-colors">
      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap font-mono w-24">
        {formatFirestoreTs(doc.timestamp)}
      </td>
      <td className="px-4 py-3 text-blue-400 text-xs font-mono max-w-xs">
        <span className="truncate block">{doc.topic}</span>
      </td>
      <td className="px-4 py-3 text-gray-200 text-xs font-mono max-w-xs">
        <span className="truncate block">{payloadSummary(doc.payload)}</span>
      </td>
    </tr>
  )
}

const TABS = [
  { key: 'sensor_data', label: 'Sensor History' },
  { key: 'device_status', label: 'Device History' },
]

export default function HistoryFeed() {
  const [tab, setTab] = useState('sensor_data')
  const { docs: sensorDocs, loading: sensorLoading } = useCollection('sensor_data', 30)
  const { docs: deviceDocs, loading: deviceLoading } = useCollection('device_status', 30)

  const docs = tab === 'sensor_data' ? sensorDocs : deviceDocs
  const loading = tab === 'sensor_data' ? sensorLoading : deviceLoading

  return (
    <section className="bg-gray-800 rounded-xl overflow-hidden">
      <div className="flex items-center gap-1 px-5 pt-4 border-b border-gray-700">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
              tab === t.key
                ? 'text-white border-blue-500'
                : 'text-gray-500 border-transparent hover:text-gray-300'
            }`}
          >
            {t.label}
          </button>
        ))}
        <span className="text-gray-600 text-xs ml-auto pb-2">last 30 · live</span>
      </div>

      {loading && (
        <div className="p-8 text-center text-gray-500 text-sm animate-pulse">Loading…</div>
      )}

      {!loading && docs.length === 0 && (
        <div className="p-8 text-center text-gray-500 text-sm">No records yet.</div>
      )}

      {!loading && docs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 font-medium w-24">Time</th>
                <th className="px-4 py-3 font-medium">Topic</th>
                <th className="px-4 py-3 font-medium">Payload</th>
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <Row key={doc.id} doc={doc} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
