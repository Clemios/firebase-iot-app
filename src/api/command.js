const BASE_URL = import.meta.env.VITE_COMMAND_API_URL ?? 'http://localhost:3000'
const TOKEN = import.meta.env.VITE_COMMAND_API_TOKEN ?? ''

/**
 * Send a command to the mqtt-to-http gateway, which publishes it to the MQTT broker.
 * @param {string} topic - MQTT topic (e.g. "devices/esp1/led")
 * @param {object} payload - Command payload (e.g. { action: "on" })
 */
export async function sendCommand(topic, payload) {
  const headers = { 'Content-Type': 'application/json' }
  if (TOKEN) headers['Authorization'] = `Bearer ${TOKEN}`

  const res = await fetch(`${BASE_URL}/command`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ topic, payload }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Command failed (${res.status}): ${text}`)
  }

  return res.json()
}
