import { useState, useEffect } from 'react'
import { GlowCard, SectionHeader, LoadingSpinner } from '../components/UI'
import { fetchAnalytics, fetchCarbonMetrics, fetchTrafficPrediction } from '../api'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart
} from 'recharts'
import {
  BarChart3, TrendingUp, Leaf, Truck, Clock, Fuel, Shield, Zap,
  ArrowUpRight, ArrowDownRight, Target
} from 'lucide-react'

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null)
  const [carbon, setCarbon] = useState(null)
  const [traffic, setTraffic] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchAnalytics(), fetchCarbonMetrics(), fetchTrafficPrediction()])
      .then(([a, c, t]) => { setAnalytics(a); setCarbon(c); setTraffic(t) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="pt-24"><LoadingSpinner /></div>

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="glass-card p-3 !rounded-lg text-sm">
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.stroke }} className="font-mono">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    )
  }

  const perf = analytics?.deliveryPerformance
  const perfData = perf?.labels?.map((label, i) => ({
    day: label,
    onTime: perf.onTime[i],
    delayed: perf.delayed[i],
    total: perf.total[i],
  }))

  const effData = analytics?.routeEfficiency
  const effChartData = effData?.labels?.map((label, i) => ({
    week: label,
    before: effData.beforeAI[i],
    after: effData.afterAI[i],
  }))

  const radarData = [
    { subject: 'Speed', A: 92, B: 65 },
    { subject: 'Fuel Efficiency', A: 88, B: 60 },
    { subject: 'On-Time Rate', A: 95, B: 72 },
    { subject: 'Carbon Score', A: 90, B: 55 },
    { subject: 'Rider Wellness', A: 85, B: 50 },
    { subject: 'Cost Savings', A: 87, B: 45 },
  ]

  const cost = analytics?.costAnalysis

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="PERFORMANCE ANALYTICS"
        title="Intelligence Reports"
        subtitle="Comprehensive analytics on delivery performance, route efficiency, and sustainability"
      />

      {/* ── KEY METRICS ── */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Fuel Cost Reduction', value: `${cost?.fuelCostReduction}%`, icon: Fuel, trend: 'up', color: '#00f5a0' },
          { label: 'Time Reduction', value: `${cost?.timeReduction}%`, icon: Clock, trend: 'up', color: '#00d9f5' },
          { label: 'Maintenance Savings', value: `${cost?.maintenanceSavings}%`, icon: Shield, trend: 'up', color: '#a855f7' },
        ].map((m, i) => (
          <GlowCard key={i}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/40 text-sm">{m.label}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-3xl font-black" style={{ color: m.color }}>{m.value}</span>
                  <ArrowUpRight className="w-4 h-4 text-neon-green" />
                </div>
              </div>
              <div className="p-3 rounded-xl" style={{ background: `${m.color}15` }}>
                <m.icon className="w-6 h-6" style={{ color: m.color }} />
              </div>
            </div>
          </GlowCard>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* ── DELIVERY PERFORMANCE ── */}
        <GlowCard glowColor="green">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Delivery Performance</h3>
              <p className="text-white/40 text-sm">Weekly on-time vs delayed deliveries</p>
            </div>
            <Truck className="w-5 h-5 text-white/20" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={perfData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="onTime" name="On Time %" fill="#00f5a0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="delayed" name="Delayed %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlowCard>

        {/* ── ROUTE EFFICIENCY: BEFORE vs AFTER ── */}
        <GlowCard glowColor="blue">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Route Efficiency</h3>
              <p className="text-white/40 text-sm">Before AI vs After AI optimization</p>
            </div>
            <Target className="w-5 h-5 text-white/20" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={effChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="week" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="before" name="Before AI %" fill="rgba(255,255,255,0.05)" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="after" name="After AI %" stroke="#00f5a0" strokeWidth={3} dot={{ r: 5, fill: '#00f5a0' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </GlowCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* ── CARBON EMISSIONS TREND ── */}
        <GlowCard glowColor="green" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Carbon Emissions Tracking</h3>
              <p className="text-white/40 text-sm">
                30-day trend • {carbon?.totals?.totalSaved} kg CO₂ saved
                {' '}• 🌳 {carbon?.totals?.treesEquivalent} trees equivalent
              </p>
            </div>
            <Leaf className="w-5 h-5 text-green-400" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={carbon?.daily?.filter((_, i) => i % 3 === 0)}>
              <defs>
                <linearGradient id="emissionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="savedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f5a0" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00f5a0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="emissions" name="Emissions (kg)" stroke="#f59e0b" fill="url(#emissionGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="saved" name="Saved (kg)" stroke="#00f5a0" fill="url(#savedGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlowCard>

        {/* ── RADAR: AI vs TRADITIONAL ── */}
        <GlowCard glowColor="purple">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white">AI vs Traditional</h3>
            <p className="text-white/40 text-sm">Multi-dimensional comparison</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
              <PolarRadiusAxis tick={false} axisLine={false} />
              <Radar name="Navisense AI" dataKey="A" stroke="#00f5a0" fill="#00f5a0" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Traditional" dataKey="B" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.05} strokeWidth={1} strokeDasharray="4 4" />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-neon-green rounded" />
              <span className="text-white/40">Navisense AI</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-orange-400 rounded" style={{ borderTop: '1px dashed' }} />
              <span className="text-white/40">Traditional</span>
            </div>
          </div>
        </GlowCard>
      </div>

      {/* ── TRAFFIC PREDICTION ACCURACY ── */}
      <GlowCard glowColor="blue">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">24-Hour Traffic Prediction</h3>
            <p className="text-white/40 text-sm">
              LSTM Model Accuracy: <span className="text-neon-green font-mono">{traffic?.modelAccuracy}%</span>
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-neon-green/5 border border-neon-green/20">
            <Zap className="w-3 h-3 text-neon-green" />
            <span className="text-xs text-neon-green font-mono">LSTM</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={traffic?.predictions}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="congestionIndex" name="Congestion %" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3, fill: '#f59e0b' }} />
            <Line type="monotone" dataKey="predictedSpeed" name="Pred. Speed km/h" stroke="#00d9f5" strokeWidth={2} dot={{ r: 3, fill: '#00d9f5' }} />
            <Line type="monotone" dataKey="confidence" name="Confidence %" stroke="#a855f7" strokeWidth={1} strokeDasharray="4 4" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </GlowCard>
    </div>
  )
}
