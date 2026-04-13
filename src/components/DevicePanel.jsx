import { useState } from "react";
import { useRtdb } from "../hooks/useRtdb";
import { flattenRtdb, formatTs } from "../utils/rtdb";
import { sendCommand } from "../api/command";

function getDeviceName(topic) {
  // "devices/kitchen/status" → "kitchen"
  return topic.split("/")[1] ?? topic;
}

function getStatusText(payload) {
  if (!payload) return "unknown";
  if (typeof payload.state !== "undefined") return String(payload.state);
  if (typeof payload.status !== "undefined") return String(payload.status);
  if (typeof payload.online !== "undefined")
    return payload.online ? "online" : "offline";
  return JSON.stringify(payload);
}

const ONLINE_VALUES = new Set([
  "online", "active", "connected", "on", "true", "1",
]);

function isOnline(statusText) {
  return ONLINE_VALUES.has(statusText.toLowerCase());
}

/**
 * Build a map { deviceName → 'on' | 'off' } from the device_state RTDB subtree.
 * Each leaf has: { topic: "devices/esp1/led", payload: { action: "on" }, ... }
 */
function buildLedMap(stateData) {
  const map = {};
  for (const node of flattenRtdb(stateData)) {
    const parts = node.topic?.split("/");
    if (parts?.length >= 3 && parts[2] === "led") {
      const action = node.payload?.action;
      if (action === "on" || action === "off") {
        map[parts[1]] = action;
      }
    }
  }
  return map;
}

function LedToggle({ ledState, online, onToggle, pending }) {
  const isOn = ledState === "on";
  const unknown = ledState === null;

  return (
    <button
      onClick={onToggle}
      disabled={!online || pending}
      title={!online ? "Device is offline" : `Turn LED ${isOn ? "off" : "on"}`}
      className={`
        flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium
        transition-colors disabled:opacity-40 disabled:cursor-not-allowed
        ${isOn
          ? "bg-yellow-400/20 text-yellow-300 hover:bg-yellow-400/30"
          : "bg-gray-700 text-gray-400 hover:bg-gray-600"}
      `}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          pending
            ? "animate-pulse bg-gray-400"
            : isOn
              ? "bg-yellow-300"
              : "bg-gray-500"
        }`}
      />
      {pending ? "..." : isOn ? "LED on" : unknown ? "LED" : "LED off"}
    </button>
  );
}

export default function DevicePanel() {
  const { data: statusData, loading } = useRtdb("devices/status");
  const { data: stateData } = useRtdb("device_state");

  const devices = flattenRtdb(statusData);
  const ledMap = buildLedMap(stateData);

  // Only tracks in-flight requests, not the LED state itself (that comes from RTDB)
  const [pending, setPending] = useState({});

  async function toggleLed(deviceName, currentLedState) {
    const next = currentLedState === "on" ? "off" : "on";
    setPending((p) => ({ ...p, [deviceName]: true }));
    try {
      await sendCommand(`devices/${deviceName}/led`, { action: next });
    } catch (err) {
      console.error("LED command failed:", err);
    } finally {
      setPending((p) => ({ ...p, [deviceName]: false }));
    }
  }

  return (
    <section>
      <h2 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">
        Devices
        {devices.length > 0 && (
          <span className="ml-2 text-gray-600 normal-case font-normal">
            ({devices.length})
          </span>
        )}
      </h2>

      {loading && (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
      )}

      {!loading && devices.length === 0 && (
        <p className="text-gray-500 text-sm">No devices yet.</p>
      )}

      {!loading && devices.length > 0 && (
        <ul className="space-y-3">
          {devices.map((d) => {
            const name = getDeviceName(d.topic);
            const statusText = getStatusText(d.payload);
            const online = isOnline(statusText);
            const ledState = ledMap[name] ?? null;

            return (
              <li key={d._path} className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0 pt-0.5">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 mt-0.5 ${
                      online ? "bg-green-400" : "bg-red-400"
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="text-white font-medium capitalize block truncate">
                      {name}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {formatTs(d.timestamp)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <span
                    className={`text-xs font-medium ${
                      online ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {statusText}
                  </span>
                  <LedToggle
                    ledState={ledState}
                    online={online}
                    pending={!!pending[name]}
                    onToggle={() => toggleLed(name, ledState)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
