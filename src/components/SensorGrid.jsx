import { useRtdb } from '../hooks/useRtdb'
import { flattenRtdb, formatPayload, formatTs } from '../utils/rtdb'

const SENSOR_COLORS = {
  temperature: { text: 'text-orange-400', border: 'border-orange-400', bg: 'bg-orange-400/10', abbr: 'TEMP', unit: '°C' },
  humidity:    { text: 'text-blue-400',   border: 'border-blue-400',   bg: 'bg-blue-400/10',   abbr: 'HUM',  unit: '%'   },
  pressure:    { text: 'text-purple-400', border: 'border-purple-400', bg: 'bg-purple-400/10', abbr: 'PRES', unit: 'hPa' },
  light:       { text: 'text-yellow-400', border: 'border-yellow-400', bg: 'bg-yellow-400/10', abbr: 'LUX',  unit: 'lx'  },
  motion:      { text: 'text-green-400',  border: 'border-green-400',  bg: 'bg-green-400/10',  abbr: 'MOT',  unit: ''    },
  co2:         { text: 'text-teal-400',   border: 'border-teal-400',   bg: 'bg-teal-400/10',   abbr: 'CO2',  unit: 'ppm' },
}

const DEFAULT_COLOR = { text: 'text-blue-400', border: 'border-blue-400', bg: 'bg-blue-400/10', abbr: '~', unit: '' }

function sensorStyle(topic) {
  const lower = topic.toLowerCase()
  for (const [key, style] of Object.entries(SENSOR_COLORS)) {
    if (lower.includes(key)) return style
  }
  return DEFAULT_COLOR
}

function SensorCard({ sensor }) {
  const style = sensorStyle(sensor.topic)
  const value = formatPayload(sensor.payload)
  const parts = sensor.topic.split('/')
  const label = parts[parts.length - 1]
  const location = parts.length > 1 ? parts.slice(1, -1).join(' / ') : parts[0]

  return (
    <div className={`bg-gray-800 rounded-xl p-5 border-l-4 ${style.border} flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold tracking-widest ${style.text} ${style.bg} px-2 py-0.5 rounded`}>
          {style.abbr}
        </span>
        <span className="text-gray-500 text-xs">{formatTs(sensor.timestamp)}</span>
      </div>
      <div>
        <p className="text-gray-500 text-xs truncate">{location || '—'}</p>
        <p className="text-white font-semibold capitalize">{label}</p>
      </div>
      <div className="flex items-end gap-1">
        <span className={`text-3xl font-bold ${style.text}`}>{value}</span>
        {style.unit && <span className="text-gray-400 text-sm pb-1">{style.unit}</span>}
      </div>
    </div>
  )
}

export default function SensorGrid() {
  const { data, loading } = useRtdb('sensors/latest')
  const sensors = flattenRtdb(data)

  return (
    <section>
      <h2 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">
        Sensor Readings
        {sensors.length > 0 && (
          <span className="ml-2 text-gray-600 normal-case font-normal">({sensors.length})</span>
        )}
      </h2>

      {loading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-gray-800 rounded-xl p-5 h-36 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && sensors.length === 0 && (
        <div className="bg-gray-800 rounded-xl p-8 text-center">
          <p className="text-gray-500">No sensor data yet.</p>
          <p className="text-gray-600 text-sm mt-1">
            Publish a message to a <span className="font-mono">sensors/…</span> MQTT topic to get started.
          </p>
        </div>
      )}

      {!loading && sensors.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sensors.map(s => (
            <SensorCard key={s._path} sensor={s} />
          ))}
        </div>
      )}
    </section>
  )
}
