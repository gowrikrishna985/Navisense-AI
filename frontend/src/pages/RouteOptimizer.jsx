import { useState, useEffect, useRef } from 'react'
import { GlowCard, SectionHeader, StatusBadge, LoadingSpinner } from '../components/UI'
import { optimizeRoute, fetchCities, selectCity } from '../api'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  Route, Zap, Package, Clock, Fuel, Leaf, MapPin, Play, RotateCcw,
  ChevronRight, Truck, Target, Navigation, ArrowRight, Globe
} from 'lucide-react'

// Custom marker icons
const createIcon = (color, size = 28) => L.divIcon({
  className: 'custom-marker',
  html: `<div style="
    width: ${size}px; height: ${size}px; 
    background: ${color}; 
    border: 3px solid rgba(255,255,255,0.9); 
    border-radius: 50%; 
    box-shadow: 0 0 15px ${color}80;
    display: flex; align-items: center; justify-content: center;
  "></div>`,
  iconSize: [size, size],
  iconAnchor: [size/2, size/2],
})

const depotIcon = createIcon('#00f5a0', 32)
const deliveryIcon = createIcon('#00d9f5', 24)
const highPriorityIcon = createIcon('#f59e0b', 26)
const returnIcon = createIcon('#a855f7', 24)

// Generate curved road-like path between two points
function generateCurvedPath(start, end, segments = 12) {
  const points = []
  const latDiff = end[0] - start[0]
  const lngDiff = end[1] - start[1]
  const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff)

  // Use perpendicular offset for curve, scaled by distance
  const curveFactor = distance * 0.3
  // Midpoint
  const midLat = (start[0] + end[0]) / 2
  const midLng = (start[1] + end[1]) / 2
  // Perpendicular direction (rotate 90°)
  const perpLat = -lngDiff
  const perpLng = latDiff
  const perpLen = Math.sqrt(perpLat * perpLat + perpLng * perpLng) || 1
  // Alternate curve direction based on coordinate sum for variety
  const dir = ((start[0] + end[1]) * 1000) % 2 > 1 ? 1 : -1
  // Control point offset
  const ctrlLat = midLat + (perpLat / perpLen) * curveFactor * dir * 0.4
  const ctrlLng = midLng + (perpLng / perpLen) * curveFactor * dir * 0.4

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    // Quadratic Bezier: B(t) = (1-t)²·P0 + 2(1-t)t·P1 + t²·P2
    const lat = (1 - t) * (1 - t) * start[0] + 2 * (1 - t) * t * ctrlLat + t * t * end[0]
    const lng = (1 - t) * (1 - t) * start[1] + 2 * (1 - t) * t * ctrlLng + t * t * end[1]
    // Add slight random jitter to simulate road turns
    const jitter = distance * 0.015 * Math.sin(t * Math.PI * 3 + i)
    points.push([
      lat + jitter * (perpLat / perpLen) * 0.3,
      lng + jitter * (perpLng / perpLen) * 0.3,
    ])
  }
  return points
}

// Build full curved route from waypoints
function buildCurvedRoute(waypoints) {
  if (waypoints.length < 2) return []
  const fullPath = []
  for (let i = 0; i < waypoints.length - 1; i++) {
    const start = [waypoints[i].lat, waypoints[i].lng]
    const end = [waypoints[i + 1].lat, waypoints[i + 1].lng]
    const segment = generateCurvedPath(start, end)
    // Avoid duplicate points at segment joins
    if (i > 0) segment.shift()
    fullPath.push(...segment)
  }
  return fullPath
}

function MapView({ waypoints }) {
  const map = useMap()
  useEffect(() => {
    if (waypoints?.length > 1) {
      const bounds = L.latLngBounds(waypoints.map(w => [w.lat, w.lng]))
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [waypoints, map])
  return null
}

export default function RouteOptimizer() {
  const [routeData, setRouteData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const [animationStep, setAnimationStep] = useState(-1)
  const [cities, setCities] = useState([])
  const [selectedCity, setSelectedCity] = useState('bangalore')
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946])
  const [mapZoom, setMapZoom] = useState(12)

  useEffect(() => {
    fetchCities().then(data => {
      setCities(data.cities || [])
      setSelectedCity(data.activeCity || 'bangalore')
    }).catch(console.error)
  }, [])

  async function handleCityChange(cityId) {
    setSelectedCity(cityId)
    setRouteData(null)
    setAnimationStep(-1)
    const result = await selectCity(cityId)
    if (result.center) {
      setMapCenter([result.center.lat, result.center.lng])
      setMapZoom(result.zoom || 12)
    }
  }

  async function handleOptimize() {
    setOptimizing(true)
    setAnimationStep(-1)
    try {
      const data = await optimizeRoute({ city: selectedCity })
      setRouteData(data)
      if (data.center) {
        setMapCenter([data.center.lat, data.center.lng])
        setMapZoom(data.zoom || 12)
      }
      // Animate waypoints appearing one by one
      for (let i = 0; i < data.optimizedRoute.length; i++) {
        await new Promise(r => setTimeout(r, 300))
        setAnimationStep(i)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setOptimizing(false)
    }
  }

  const waypoints = routeData?.optimizedRoute || []
  const curvedRoute = buildCurvedRoute(waypoints)

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="ROUTE INTELLIGENCE"
        title="AI Route Optimizer"
        subtitle="A* pathfinding + Reinforcement Learning + LSTM traffic prediction"
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── CONTROLS & RESULTS ── */}
        <div className="space-y-6">
          {/* City Selector */}
          <GlowCard glowColor="purple">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Select City</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {cities.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleCityChange(c.id)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left ${
                    selectedCity === c.id
                      ? 'bg-neon-green/10 text-neon-green border border-neon-green/30'
                      : 'bg-white/[0.03] text-white/50 border border-white/5 hover:bg-white/[0.06] hover:text-white/70'
                  }`}
                >
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-[10px] opacity-60">{c.state}</div>
                </button>
              ))}
            </div>
          </GlowCard>

          {/* Optimize Button */}
          <GlowCard glowColor="green">
            <h3 className="text-lg font-bold text-white mb-4">Optimize Routes</h3>
            <p className="text-white/40 text-sm mb-6">
              Generate an AI-optimized delivery route considering traffic predictions, 
              weather conditions, and delivery priorities.
            </p>
            <button
              onClick={handleOptimize}
              disabled={optimizing}
              className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-semibold text-lg transition-all ${
                optimizing
                  ? 'bg-white/5 text-white/30 cursor-wait'
                  : 'bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 hover:shadow-[0_0_30px_rgba(0,245,160,0.3)] hover:scale-[1.02]'
              }`}
            >
              {optimizing ? (
                <>
                  <div className="w-5 h-5 border-2 border-neon-green/30 border-t-neon-green rounded-full animate-spin" />
                  Optimizing with AI...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  {routeData ? 'Re-Optimize Route' : 'Generate Optimal Route'}
                </>
              )}
            </button>

            {routeData && (
              <div className="mt-4 p-3 rounded-lg bg-neon-green/5 border border-neon-green/10 text-center">
                <div className="text-xs text-white/40 mb-1">Algorithm Used</div>
                <div className="text-sm font-mono text-neon-green">{routeData.algorithm}</div>
                {routeData.reoptimizations > 0 && (
                  <div className="text-[10px] text-white/30 mt-1">
                    {routeData.reoptimizations} re-optimizations applied
                  </div>
                )}
              </div>
            )}
          </GlowCard>

          {/* Metrics */}
          {routeData && (
            <GlowCard glowColor="blue" className="animate-slide-up">
              <h3 className="text-lg font-bold text-white mb-4">Optimization Results</h3>
              <div className="space-y-4">
                {[
                  { icon: Route, label: 'Original Distance', value: `${routeData.metrics.originalDistance} km`, color: 'text-white/60' },
                  { icon: Target, label: 'Optimized Distance', value: `${routeData.metrics.optimizedDistance} km`, color: 'text-neon-green' },
                  { icon: Navigation, label: 'Distance Saved', value: `${routeData.metrics.distanceSaved} km`, color: 'text-neon-blue' },
                  { icon: Clock, label: 'Estimated Time', value: routeData.metrics.estimatedTime, color: 'text-purple-400' },
                  { icon: Fuel, label: 'Fuel Saved', value: routeData.metrics.fuelSaved, color: 'text-orange-400' },
                  { icon: Leaf, label: 'CO₂ Reduced', value: routeData.metrics.co2Reduced, color: 'text-green-400' },
                ].map((m, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <m.icon className={`w-4 h-4 ${m.color}`} />
                    <div className="flex-1 flex justify-between">
                      <span className="text-sm text-white/50">{m.label}</span>
                      <span className={`text-sm font-mono ${m.color}`}>{m.value}</span>
                    </div>
                  </div>
                ))}

                <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-neon-green/5 to-neon-blue/5 border border-neon-green/10 text-center">
                  <div className="text-3xl font-black gradient-text">
                    {routeData.metrics.savingsPercent}%
                  </div>
                  <div className="text-xs text-white/40 mt-1">Route Efficiency Gain</div>
                </div>
              </div>
            </GlowCard>
          )}
        </div>

        {/* ── MAP ── */}
        <div className="lg:col-span-2 space-y-6">
          <GlowCard glowColor="blue" className="!p-0 overflow-hidden">
            <div className="h-[500px] rounded-2xl overflow-hidden">
              <MapContainer
                center={mapCenter}
                zoom={mapZoom}
                key={`${mapCenter[0]}-${mapCenter[1]}`}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap"
                />

                {waypoints.length > 0 && <MapView waypoints={waypoints} />}

                {/* Route line - curved path */}
                {curvedRoute.length > 1 && (
                  <>
                    {/* Glow shadow line */}
                    <Polyline
                      positions={curvedRoute}
                      pathOptions={{
                        color: '#00f5a0',
                        weight: 8,
                        opacity: 0.15,
                      }}
                    />
                    {/* Main route line */}
                    <Polyline
                      positions={curvedRoute}
                      pathOptions={{
                        color: '#00f5a0',
                        weight: 3.5,
                        opacity: 0.9,
                      }}
                    />
                  </>
                )}

                {/* Markers */}
                {waypoints.map((wp, i) => {
                  if (i > animationStep) return null
                  const icon = wp.type === 'depot' ? depotIcon :
                               wp.type === 'return' ? returnIcon :
                               wp.priority === 'high' ? highPriorityIcon : deliveryIcon
                  return (
                    <Marker key={i} position={[wp.lat, wp.lng]} icon={icon}>
                      <Popup className="glass">
                        <div className="text-sm">
                          <div className="font-bold">{wp.name}</div>
                          {wp.eta && <div className="text-gray-400">ETA: {wp.eta}</div>}
                          {wp.priority && <div className="text-gray-400">Priority: {wp.priority}</div>}
                          {wp.package && <div className="text-gray-400">{wp.package}</div>}
                        </div>
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>
            </div>
          </GlowCard>

          {/* Waypoint list */}
          {routeData && (
            <GlowCard glowColor="green" className="animate-slide-up">
              <h3 className="text-lg font-bold text-white mb-4">
                <span className="gradient-text">Optimized</span> Route Sequence
              </h3>
              <div className="space-y-2">
                {waypoints.map((wp, i) => (
                  <div key={i} className="flex items-center gap-3 group">
                    {/* Step indicator */}
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                        wp.type === 'depot' ? 'bg-neon-green/10 border-neon-green text-neon-green' :
                        wp.type === 'return' ? 'bg-purple-500/10 border-purple-400 text-purple-400' :
                        wp.priority === 'high' ? 'bg-orange-500/10 border-orange-400 text-orange-400' :
                        'bg-neon-blue/10 border-neon-blue text-neon-blue'
                      }`}>
                        {wp.type === 'depot' ? '⬟' : wp.type === 'return' ? '⬟' : i}
                      </div>
                      {i < waypoints.length - 1 && (
                        <div className="w-0.5 h-6 bg-gradient-to-b from-white/10 to-transparent" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 flex items-center justify-between p-2 rounded-lg bg-white/[0.02] group-hover:bg-white/[0.04] transition-colors">
                      <div>
                        <div className="text-sm text-white font-medium">{wp.name}</div>
                        {wp.package && <div className="text-[10px] text-white/30 font-mono">{wp.package}</div>}
                      </div>
                      <div className="flex items-center gap-3">
                        {wp.eta && <span className="text-xs text-neon-blue font-mono">{wp.eta}</span>}
                        {wp.priority && (
                          <StatusBadge status={wp.priority === 'high' ? 'warning' : wp.priority === 'medium' ? 'caution' : 'good'}>
                            {wp.priority}
                          </StatusBadge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlowCard>
          )}
        </div>
      </div>

      {/* Empty state */}
      {!routeData && !optimizing && (
        <div className="mt-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/[0.02] border border-white/5 mb-4">
            <Route className="w-10 h-10 text-white/10" />
          </div>
          <h3 className="text-xl text-white/20 font-medium">No routes generated yet</h3>
          <p className="text-white/10 text-sm mt-1">Click "Generate Optimal Route" to see AI-powered routing in action</p>
        </div>
      )}
    </div>
  )
}
