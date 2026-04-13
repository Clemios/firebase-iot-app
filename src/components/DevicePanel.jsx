import { useRtdb } from "../hooks/useRtdb";
import { flattenRtdb, formatTs } from "../utils/rtdb";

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
  "online",
  "active",
  "connected",
  "on",
  "true",
  "1",
]);

function isOnline(statusText) {
  return ONLINE_VALUES.has(statusText.toLowerCase());
}

export default function DevicePanel() {
  const { data, loading } = useRtdb("devices/status");
  const devices = flattenRtdb(data);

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
            <div key={i} className="h-10 bg-gray-700 rounded animate-pulse" />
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
            return (
              <li key={d._path} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      online ? "bg-green-400" : "bg-red-400"
                    }`}
                  />
                  <span className="text-white font-medium capitalize truncate">
                    {name}
                  </span>
                </div>
                <div className="text-right ml-3 flex-shrink-0">
                  <p
                    className={`text-xs font-medium ${online ? "text-green-400" : "text-red-400"}`}
                  >
                    {statusText}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {formatTs(d.timestamp)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
