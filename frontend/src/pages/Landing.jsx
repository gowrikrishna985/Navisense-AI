import { Link } from 'react-router-dom'
import { AnimatedCounter, GlowCard } from '../components/UI'
import {
  Zap, Route, Brain, Shield, Leaf, Clock, TrendingUp, Users, Truck,
  ChevronRight, ArrowRight, Globe, Activity, Gauge, Wind, Heart, MapPin,
  BarChart3, Star
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'LSTM Traffic Prediction',
    desc: 'Deep learning models forecast congestion 2-4 hours ahead, enabling proactive route planning before disruptions occur.',
    color: 'from-neon-green to-emerald-400',
  },
  {
    icon: Route,
    title: 'RL Route Optimization',
    desc: 'Reinforcement learning agents continuously adapt routes using A* and Dijkstra algorithms for real-time optimization.',
    color: 'from-neon-blue to-cyan-400',
  },
  {
    icon: Wind,
    title: 'Weather-Risk Analysis',
    desc: 'Integrates live weather data to assess route risks, automatically adjusting for rain, storms, and visibility.',
    color: 'from-purple-400 to-violet-400',
  },
  {
    icon: Heart,
    title: 'Rider Fatigue Monitor',
    desc: 'Tracks driver workload, hours, and fatigue scores to balance assignments and protect rider well-being.',
    color: 'from-pink-400 to-rose-400',
  },
  {
    icon: Leaf,
    title: 'Carbon-Aware Routing',
    desc: 'Minimizes CO₂ emissions by selecting eco-friendly routes, tracking carbon savings per delivery.',
    color: 'from-green-400 to-lime-400',
  },
  {
    icon: Gauge,
    title: 'Priority Scoring',
    desc: 'Intelligent delivery prioritization based on urgency, SLA deadlines, and customer preferences.',
    color: 'from-amber-400 to-orange-400',
  },
]

const stats = [
  { value: 35, suffix: '%', label: 'Faster Deliveries', icon: Clock },
  { value: 28, suffix: '%', label: 'Fuel Savings', icon: TrendingUp },
  { value: 94, suffix: '%', label: 'On-Time Rate', icon: Shield },
  { value: 42, suffix: '%', label: 'CO₂ Reduced', icon: Leaf },
]

const techStack = [
  { name: 'Python', category: 'Backend' },
  { name: 'FastAPI', category: 'Backend' },
  { name: 'PostgreSQL', category: 'Database' },
  { name: 'Redis', category: 'Cache' },
  { name: 'LSTM', category: 'AI/ML' },
  { name: 'Reinforcement Learning', category: 'AI/ML' },
  { name: 'A* / Dijkstra', category: 'Algorithms' },
  { name: 'React.js', category: 'Frontend' },
  { name: 'Mapbox / Leaflet', category: 'Maps' },
  { name: 'Docker', category: 'Deploy' },
  { name: 'AWS / GCP', category: 'Cloud' },
  { name: 'OpenWeather API', category: 'Data' },
]

export default function Landing() {
  return (
    <div className="relative">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-grid">
        {/* Ambient background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-green/5 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-blue/5 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/3 rounded-full blur-[150px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Text */}
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-green/5 border border-neon-green/20">
                <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
                <span className="text-neon-green text-sm font-mono">AI-Powered Last-Mile Intelligence</span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight">
                <span className="text-white">Deliver</span>
                <br />
                <span className="gradient-text">Smarter</span>
                <span className="text-white">,</span>
                <br />
                <span className="text-white">Not </span>
                <span className="gradient-text-warm">Harder</span>
              </h1>

              <p className="text-lg text-white/50 max-w-lg leading-relaxed">
                Navisense AI predicts traffic, adapts to weather, monitors rider fatigue, 
                and optimizes every route in real-time — delivering faster while cutting 
                emissions and costs.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 rounded-xl font-semibold text-lg transition-all hover:shadow-[0_0_30px_rgba(0,245,160,0.3)] hover:scale-105"
                >
                  Launch Dashboard
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/optimize"
                  className="inline-flex items-center gap-2 px-8 py-4 border border-white/10 text-white rounded-xl font-semibold text-lg hover:bg-white/5 transition-all"
                >
                  Try Route Optimizer
                </Link>
              </div>

              {/* Mini stats */}
              <div className="flex gap-8 pt-4">
                <div>
                  <div className="text-2xl font-bold text-neon-green">
                    <AnimatedCounter end={10} suffix="K+" />
                  </div>
                  <div className="text-xs text-white/40">Routes Optimized</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-neon-blue">
                    <AnimatedCounter end={99.2} suffix="%" decimals={1} />
                  </div>
                  <div className="text-xs text-white/40">Uptime</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-400">
                    <AnimatedCounter end={50} suffix="ms" />
                  </div>
                  <div className="text-xs text-white/40">Avg Response</div>
                </div>
              </div>
            </div>

            {/* Right - Visual */}
            <div className="relative animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="relative">
                {/* Floating dashboard mockup */}
                <div className="glass-card p-6 animate-float">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="ml-2 text-xs text-white/30 font-mono">navisense-ai://dashboard</span>
                  </div>
                  
                  {/* Mini route viz */}
                  <div className="bg-navy-950/50 rounded-xl p-4 mb-4">
                    <svg viewBox="0 0 300 150" className="w-full">
                      {/* Grid lines */}
                      {[30, 60, 90, 120].map(y => (
                        <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="rgba(255,255,255,0.03)" />
                      ))}
                      {/* Route path */}
                      <path
                        d="M 20 130 Q 60 40 100 80 T 180 50 T 260 90 L 280 30"
                        fill="none"
                        stroke="url(#routeGradient)"
                        strokeWidth="3"
                        className="route-path"
                      />
                      <defs>
                        <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#00f5a0" />
                          <stop offset="100%" stopColor="#00d9f5" />
                        </linearGradient>
                      </defs>
                      {/* Nodes */}
                      {[[20,130],[100,80],[180,50],[260,90],[280,30]].map(([x,y], i) => (
                        <g key={i}>
                          <circle cx={x} cy={y} r="6" fill="#080d1a" stroke="#00f5a0" strokeWidth="2" />
                          <circle cx={x} cy={y} r="3" fill="#00f5a0" />
                        </g>
                      ))}
                    </svg>
                  </div>

                  {/* Mini metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Distance', value: '12.4 km', color: 'text-neon-green' },
                      { label: 'ETA', value: '23 min', color: 'text-neon-blue' },
                      { label: 'Saved', value: '31%', color: 'text-purple-400' },
                    ].map((m, i) => (
                      <div key={i} className="bg-white/[0.02] rounded-lg p-3 text-center">
                        <div className={`text-lg font-bold ${m.color}`}>{m.value}</div>
                        <div className="text-[10px] text-white/30">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 glass-card px-4 py-2 animate-bounce-subtle">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-neon-green" />
                    <span className="text-sm font-mono text-neon-green">AI Active</span>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 glass-card px-4 py-2 animate-bounce-subtle" style={{ animationDelay: '1s' }}>
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-green-400">-42% CO₂</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronRight className="w-6 h-6 text-white/20 rotate-90" />
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <GlowCard key={i} className="text-center py-8">
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-neon-green/60" />
                <div className="text-4xl font-black gradient-text mb-2">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-white/40 text-sm">{stat.label}</div>
              </GlowCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-blue/5 border border-neon-blue/20 text-neon-blue text-xs font-mono mb-6">
              <Zap className="w-3 h-3" /> CORE CAPABILITIES
            </div>
            <h2 className="text-4xl font-black text-white mb-4">
              Intelligence at <span className="gradient-text">Every Mile</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">
              Six AI-powered modules working together to deliver the smartest logistics platform ever built.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <GlowCard key={i} className="group relative overflow-hidden">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${f.color} mb-4`}>
                  <f.icon className="w-6 h-6 text-navy-950" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${f.color} opacity-[0.03] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:opacity-[0.08] transition-opacity`} />
              </GlowCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-white mb-4">
              How <span className="gradient-text">Navisense</span> Works
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Data Ingestion', desc: 'Collects real-time traffic, weather, and delivery data from APIs and sensors.', icon: Globe },
              { step: '02', title: 'AI Prediction', desc: 'LSTM models predict future congestion; RL agents evaluate route options.', icon: Brain },
              { step: '03', title: 'Smart Routing', desc: 'A* and Dijkstra find optimal paths balancing speed, cost, and carbon.', icon: Route },
              { step: '04', title: 'Live Adaptation', desc: 'Continuous monitoring and re-optimization as conditions change.', icon: Activity },
            ].map((item, i) => (
              <div key={i} className="relative text-center group">
                <div className="text-6xl font-black text-white/[0.03] absolute -top-4 left-1/2 -translate-x-1/2">
                  {item.step}
                </div>
                <div className="relative z-10">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon-green/10 to-neon-blue/10 border border-neon-green/10 flex items-center justify-center group-hover:border-neon-green/30 transition-colors">
                    <item.icon className="w-7 h-7 text-neon-green" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-white/40 text-sm">{item.desc}</p>
                </div>
                {i < 3 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-[1px] bg-gradient-to-r from-neon-green/20 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-white mb-4">
              Built With <span className="gradient-text">Modern Tech</span>
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {techStack.map((tech, i) => (
              <div
                key={i}
                className="glass-card px-5 py-3 flex items-center gap-2 hover:border-neon-green/20 transition-all group cursor-default"
              >
                <span className="text-white font-medium text-sm">{tech.name}</span>
                <span className="text-[10px] text-white/30 font-mono">{tech.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass-card p-12 gradient-border">
            <h2 className="text-4xl font-black text-white mb-4">
              Ready to <span className="gradient-text">Revolutionize</span> Delivery?
            </h2>
            <p className="text-white/40 text-lg mb-8 max-w-lg mx-auto">
              Experience the future of last-mile logistics with predictive AI routing.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 rounded-xl font-semibold text-lg transition-all hover:shadow-[0_0_30px_rgba(0,245,160,0.3)] hover:scale-105"
              >
                Explore Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-8 py-4 border border-white/10 text-white rounded-xl font-semibold text-lg hover:bg-white/5 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-green" />
              <span className="font-bold gradient-text">Navisense AI</span>
              <span className="text-white/20 text-sm">© 2026</span>
            </div>
            <div className="text-white/20 text-sm">
              Predictive • Human-Aware • Sustainable Logistics
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
