export default function Header() {
  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
          IoT
        </div>
        <div>
          <h1 className="text-white font-bold text-xl">Dashboard</h1>
          <p className="text-gray-500 text-xs">iot-ynov-toulouse</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-gray-400 text-sm">Live</span>
      </div>
    </header>
  )
}
