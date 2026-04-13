/**
 * Recursively flatten a nested RTDB snapshot value into an array of leaf nodes.
 * A leaf node is identified by having a `topic` field (written by the mqtt-to-http bridge).
 */
export function flattenRtdb(obj, _path = '') {
  if (!obj || typeof obj !== 'object') return []
  if ('topic' in obj) return [{ _path, ...obj }]
  return Object.entries(obj).flatMap(([key, val]) =>
    flattenRtdb(val, _path ? `${_path}/${key}` : key)
  )
}

/** Extract a short human-readable value from a payload object */
export function formatPayload(payload) {
  if (!payload) return '—'
  if (typeof payload === 'string') return payload
  if (typeof payload.value !== 'undefined') return String(payload.value)
  if (typeof payload.raw !== 'undefined') return payload.raw
  return JSON.stringify(payload)
}

/** Format a RTDB server timestamp (milliseconds since epoch) */
export function formatTs(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString()
}
