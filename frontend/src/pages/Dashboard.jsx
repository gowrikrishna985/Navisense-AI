import { useState, useEffect } from 'react'
import { MetricCard, GlowCard, SectionHeader, StatusBadge, LoadingSpinner } from '../components/UI'
import { fetchDashboardStats, fetchRiders, fetchTrafficPrediction, fetchWeatherRisk, fetchFatigueData, dispatchDelivery } from '../api'
import { useNotifications } from '../context/NotificationContext'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import {
  Truck, Clock, Zap, Fuel, Leaf, Users, Heart, Shield, TrendingUp,
  CloudRain, Thermometer, Wind, Eye, AlertTriangle, Activity, Package, MapPin,
  Send, CheckCircle
} from 'lucide-react'

const COLORS = ['#00f5a0', '#00d9f5', '#a855f7', '#f59e0b', '#ec4899']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [riders, setRiders] = useState(null)
  const [traffic, setTraffic] = useState(null)
  const [weather, setWeather] = useState(null)
  const [fatigue, setFatigue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dispatching, setDispatching] = useState(false)
  const [lastDispatch, setLastDispatch] = useState(null)
  const { addToast, loadNotifications } = useNotifications()

  useEffect(() => {
    loadAll()
    const interval = setInterval(loadAll, 15000)
    return () => clearInterval(interval)
  }, [])

  async function loadAll() {
    try {
      const [s, r, t, w, f] = await Promise.all([
        fetchDashboardStats(), fetchRiders(), fetchTrafficPrediction(), fetchWeatherRisk(), fetchFatigueData()
      ])
      setStats(s); setRiders(r); setTraffic(t); setWeather(w); setFatigue(f)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="pt-24"><LoadingSpinner /></div>

  async function handleDispatch() {
    setDispatching(true)
    try {
      const data = await dispatchDelivery()
      setLastDispatch(data)
      // Show toast for customer notification
      addToast({
        type: 'customer',
        title: '📦 Customer Notified',
        message: `${data.customer} has been notified. Order ${data.orderId} is on the way via ${data.rider}.`,
        orderId: data.orderId,
        eta: data.eta,
      })
      // Show toast for admin notification (slight delay)
      setTimeout(() => {
        addToast({
          type: 'admin',
          title: '🚀 Delivery Dispatched',
          message: `Order ${data.orderId} dispatched to ${data.customer} via ${data.rider}. Destination: ${data.destination}.`,
          orderId: data.orderId,
          eta: data.eta,
        })
      }, 800)
      // Refresh notification count
      setTimeout(loadNotifications, 1200)
    } catch (err) {
      console.error(err)
    } finally {
      setDispatching(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="glass-card p-3 !rounded-lg text-sm">
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-mono">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    )
  }

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="LIVE DASHBOARD"
        title="Operations Center"
        subtitle="Real-time monitoring of deliveries, routes, riders, and environmental conditions"
      />

      {/* ── DISPATCH DELIVERY ── */}
      <GlowCard glowColor="green" className="mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-neon-green/10 to-neon-blue/10">
              <Send className="w-6 h-6 text-neon-green" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Dispatch a Delivery</h3>
              <p className="text-white/40 text-sm">
                Send a product and notify both the customer and admin instantly
              </p>
            </div>
          </div>
          <button
            onClick={handleDispatch}
            disabled={dispatching}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              dispatching
                ? 'bg-white/5 text-white/30 cursor-wait'
                : 'bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 hover:shadow-[0_0_30px_rgba(0,245,160,0.3)] hover:scale-[1.02]'
            }`}
          >
            {dispatching ? (
              <>
                <div className="w-4 h-4 border-2 border-neon-green/30 border-t-neon-green rounded-full animate-spin" />
                Dispatching...
              </>
            ) : (
              <>
                <Truck className="w-4 h-4" />
                Dispatch Delivery
              </>
            )}
          </button>
        </div>

        {/* Last dispatch info */}
        {lastDispatch && (
          <div className="mt-4 p-4 rounded-xl bg-white/[0.02] border border-neon-green/10 animate-slide-up">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-neon-green" />
              <span className="text-sm font-semibold text-neon-green">Delivery dispatched successfully!</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Order ID', value: lastDispatch.orderId, color: 'text-neon-green' },
                { label: 'Customer', value: lastDispatch.customer, color: 'text-neon-blue' },
                { label: 'Rider', value: lastDispatch.rider, color: 'text-purple-400' },
                { label: 'Destination', value: lastDispatch.destination, color: 'text-orange-400' },
                { label: 'ETA', value: lastDispatch.eta, color: 'text-pink-400' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="text-[10px] text-white/30 uppercase">{item.label}</div>
                  <div className={`text-sm font-mono ${item.color} truncate`}>{item.value}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-3 text-[11px] text-white/30">
              <span className="flex items-center gap-1">
                <Package className="w-3 h-3 text-neon-blue" />
                Customer notification sent ✓
              </span>
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-neon-green" />
                Admin notification sent ✓
              </span>
            </div>
          </div>
        )}
      </GlowCard>

      {/* ── TOP METRICS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <MetricCard icon={Truck} label="Active Deliveries" value={stats?.activeDeliveries} change="12% vs yesterday" color="green" />
        <MetricCard icon={Package} label="Completed Today" value={stats?.completedToday} change="8% increase" color="blue" />
        <MetricCard icon={Clock} label="Avg Delivery Time" value={`${stats?.avgDeliveryTime} min`} change="3 min faster" color="purple" />
        <MetricCard icon={Shield} label="On-Time Rate" value={`${stats?.onTimeRate}%`} change="1.2% improvement" color="orange" />
        <MetricCard icon={Leaf} label="CO₂ Reduced" value={`${stats?.co2Reduced}%`} change="vs traditional" color="green" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* ── TRAFFIC PREDICTION CHART ── */}
        <GlowCard className="lg:col-span-2" glowColor="blue">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Traffic Congestion Forecast</h3>
              <p className="text-white/40 text-sm">LSTM Model • {traffic?.modelAccuracy}% accuracy</p>
            </div>
            <StatusBadge status="info">AI Predicted</StatusBadge>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={traffic?.predictions?.filter((_, i) => i % 2 === 0)}>
              <defs>
                <linearGradient id="congGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f5a0" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00f5a0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d9f5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d9f5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="congestionIndex" stroke="#00f5a0" fill="url(#congGrad)" name="Congestion %" strokeWidth={2} />
              <Area type="monotone" dataKey="predictedSpeed" stroke="#00d9f5" fill="url(#speedGrad)" name="Speed km/h" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlowCard>

        {/* ── WEATHER RISK ── */}
        <GlowCard glowColor="purple">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Weather Risk</h3>
            <StatusBadge status={weather?.current?.riskScore > 50 ? 'warning' : 'good'}>
              {weather?.current?.condition}
            </StatusBadge>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02]">
              <div className="text-4xl font-black gradient-text">{weather?.current?.riskScore}</div>
              <div>
                <div className="text-sm text-white/60">Risk Score</div>
                <div className="text-xs text-white/30">out of 100</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]">
                <Thermometer className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="text-sm font-mono text-white">{weather?.current?.temperature}°C</div>
                  <div className="text-[10px] text-white/30">Temp</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]">
                <Wind className="w-4 h-4 text-neon-blue" />
                <div>
                  <div className="text-sm font-mono text-white">{weather?.current?.windSpeed} km/h</div>
                  <div className="text-[10px] text-white/30">Wind</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]">
                <CloudRain className="w-4 h-4 text-purple-400" />
                <div>
                  <div className="text-sm font-mono text-white">{weather?.current?.humidity}%</div>
                  <div className="text-[10px] text-white/30">Humidity</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]">
                <Eye className="w-4 h-4 text-yellow-400" />
                <div>
                  <div className="text-sm font-mono text-white">{weather?.current?.visibility} km</div>
                  <div className="text-[10px] text-white/30">Visibility</div>
                </div>
              </div>
            </div>

            {weather?.alerts?.length > 0 && (
              <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/10">
                <div className="flex items-center gap-2 text-orange-400 text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  {weather.alerts[0].message}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <div className="text-xs text-white/30 mb-2">6-Hour Forecast</div>
              {weather?.forecast?.slice(0, 4).map((f, i) => (
                <div key={i} className="flex items-center justify-between text-xs py-1">
                  <span className="text-white/40 font-mono">{f.time}</span>
                  <span className="text-white/60">{f.condition}</span>
                  <div className="flex items-center gap-1">
                    <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${f.riskScore}%`,
                          background: f.riskScore > 50 ? '#f59e0b' : '#00f5a0'
                        }}
                      />
                    </div>
                    <span className="text-white/30 w-6 text-right">{f.riskScore}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlowCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* ── RIDER FATIGUE ── */}
        <GlowCard glowColor="orange">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Rider Fatigue Monitor</h3>
              <p className="text-white/40 text-sm">
                {fatigue?.ridersNeedingBreak} rider(s) need a break • Avg: {fatigue?.averageFatigue}%
              </p>
            </div>
            <Heart className="w-5 h-5 text-pink-400" />
          </div>

          <div className="space-y-3">
            {fatigue?.riders?.slice(0, 6).map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                  r.status === 'warning' ? 'bg-orange-500/10 text-orange-400' :
                  r.status === 'caution' ? 'bg-yellow-500/10 text-yellow-400' :
                  'bg-neon-green/10 text-neon-green'
                }`}>
                  {r.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white font-medium truncate">{r.name}</span>
                    <StatusBadge status={r.status}>{r.fatigueScore}%</StatusBadge>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${r.fatigueScore}%`,
                          background: r.status === 'warning' ? '#f59e0b' :
                                     r.status === 'caution' ? '#eab308' : '#00f5a0'
                        }}
                      />
                    </div>
                    <span className="text-[10px] text-white/30">{r.hoursActive}h active</span>
                    <span className="text-[10px] text-white/30">♥ {r.heartRate}bpm</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlowCard>

        {/* ── ACTIVE RIDERS ── */}
        <GlowCard glowColor="green">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Active Riders</h3>
              <p className="text-white/40 text-sm">{riders?.riders?.length} riders in field</p>
            </div>
            <Users className="w-5 h-5 text-neon-green" />
          </div>

          <div className="space-y-2">
            {riders?.riders?.slice(0, 6).map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    r.status === 'delivering' ? 'bg-neon-green animate-pulse' :
                    r.status === 'returning' ? 'bg-neon-blue' : 'bg-white/20'
                  }`} />
                  <div>
                    <div className="text-sm text-white font-medium">{r.name}</div>
                    <div className="text-[10px] text-white/30 font-mono">{r.currentDelivery}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-white/50">{r.deliveriesCompleted} done</div>
                    <div className="text-[10px] text-white/30">⭐ {r.rating}</div>
                  </div>
                  <StatusBadge status={r.status === 'delivering' ? 'good' : r.status === 'returning' ? 'info' : 'caution'}>
                    {r.status}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </GlowCard>
      </div>

      {/* ── BOTTOM ROW ── */}
      <div className="grid lg:grid-cols-3 gap-6">
        <GlowCard glowColor="green">
          <h3 className="text-lg font-bold text-white mb-3">Efficiency Metrics</h3>
          <div className="space-y-4">
            {[
              { label: 'Fuel Saved', value: `${stats?.fuelSaved}%`, icon: Fuel, color: '#00f5a0' },
              { label: 'Cost Savings', value: `${stats?.costSavings}%`, icon: TrendingUp, color: '#00d9f5' },
              { label: 'Rider Health', value: `${stats?.riderHealthScore}%`, icon: Heart, color: '#ec4899' },
            ].map((m, i) => (
              <div key={i} className="flex items-center gap-3">
                <m.icon className="w-4 h-4" style={{ color: m.color }} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/50">{m.label}</span>
                    <span className="font-mono" style={{ color: m.color }}>{m.value}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: m.value, background: m.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlowCard>

        <GlowCard glowColor="blue">
          <h3 className="text-lg font-bold text-white mb-3">Delivery Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={[
                  { name: 'On Time', value: 72 },
                  { name: 'Early', value: 15 },
                  { name: 'Slight Delay', value: 10 },
                  { name: 'Delayed', value: 3 },
                ]}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 text-[10px]">
            {['On Time', 'Early', 'Delayed'].map((l, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                <span className="text-white/40">{l}</span>
              </div>
            ))}
          </div>
        </GlowCard>

        <GlowCard glowColor="purple">
          <h3 className="text-lg font-bold text-white mb-3">System Status</h3>
          <div className="space-y-3">
            {[
              { name: 'LSTM Engine', status: 'Operational', uptime: '99.9%' },
              { name: 'RL Optimizer', status: 'Operational', uptime: '99.7%' },
              { name: 'Weather API', status: 'Connected', uptime: '99.5%' },
              { name: 'Traffic Feed', status: 'Live', uptime: '99.8%' },
              { name: 'Fatigue Monitor', status: 'Active', uptime: '99.6%' },
              { name: 'Carbon Tracker', status: 'Tracking', uptime: '99.9%' },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                  <span className="text-sm text-white/60">{s.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neon-green font-mono">{s.uptime}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-neon-green/5 text-center">
            <Activity className="w-4 h-4 text-neon-green mx-auto mb-1" />
            <div className="text-xs text-neon-green">All Systems Operational</div>
          </div>
        </GlowCard>
      </div>
    </div>
  )
}
