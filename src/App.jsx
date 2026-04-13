import Header from './components/Header'
import DevicePanel from './components/DevicePanel'
import SensorGrid from './components/SensorGrid'
import HistoryFeed from './components/HistoryFeed'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <DevicePanel />
          </div>
          <div className="lg:col-span-3">
            <SensorGrid />
          </div>
        </div>
        <HistoryFeed />
      </main>
    </div>
  )
}
