import { motion } from 'framer-motion'
import { travel } from '../components/ease'

// A line between stations. Each trip is a dot that leaves one station and arrives at another.
export default function Wire({ stations, trips, turn }) {
  const spot = (i) => `${((i + 0.5) / stations.length) * 100}%`
  return (
    <div aria-hidden="true" className="relative pb-1 pt-2">
      <div className="relative h-5">
        <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-orange-soft" style={{ left: spot(0), right: spot(0) }} />
        {stations.map((_, i) => <span key={i} className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-orange bg-white" style={{ left: spot(i) }} />)}
        {trips.map(([from, to], i) => (
          <motion.span key={`${turn}-${i}`} className="absolute top-1/2 -ml-2.5 -mt-2.5 size-5 rounded-full bg-orange ring-4 ring-orange-soft" initial={{ left: spot(from), scale: from === to ? 0.4 : 0.8 }} animate={{ left: spot(to), scale: 1 }} transition={{ ...travel, stiffness: 90, damping: 18 }} />
        ))}
      </div>
      <div className="grid text-center text-sm font-medium" style={{ gridTemplateColumns: `repeat(${stations.length}, 1fr)` }}>
        {stations.map((name) => <span key={name}>{name}</span>)}
      </div>
    </div>
  )
}
