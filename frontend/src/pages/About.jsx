import { GlowCard, SectionHeader } from '../components/UI'
import {
  Brain, Route, Cloud, Heart, Leaf, Gauge, Database, Server,
  Globe, Code, Layers, GitBranch, ExternalLink, Zap, BookOpen,
  Users, Building, ShoppingCart, UtensilsCrossed, Package
} from 'lucide-react'

const architecture = [
  {
    layer: 'Data Sources',
    color: '#f59e0b',
    items: [
      { name: 'Google Maps API', desc: 'Real-time traffic data & geocoding' },
      { name: 'OpenStreetMap', desc: 'Open road network graph data' },
      { name: 'OpenWeather API', desc: 'Weather conditions & forecasts' },
      { name: 'Fleet Sensors', desc: 'Rider location, speed & biometrics' },
    ],
  },
  {
    layer: 'AI / ML Engine',
    color: '#a855f7',
    items: [
      { name: 'LSTM Network', desc: 'Traffic flow prediction (2-4h ahead)' },
      { name: 'Reinforcement Learning', desc: 'Dynamic route adaptation agent' },
      { name: 'A* / Dijkstra', desc: 'Shortest path graph algorithms' },
      { name: 'Priority Scoring', desc: 'Delivery urgency classification' },
    ],
  },
  {
    layer: 'Backend Services',
    color: '#00d9f5',
    items: [
      { name: 'FastAPI', desc: 'High-performance async REST API' },
      { name: 'PostgreSQL', desc: 'Persistent route & delivery storage' },
      { name: 'Redis', desc: 'Real-time caching & pub/sub' },
      { name: 'WebSocket', desc: 'Live rider tracking updates' },
    ],
  },
  {
    layer: 'Frontend & Visualization',
    color: '#00f5a0',
    items: [
      { name: 'React.js', desc: 'Interactive dashboard & UI components' },
      { name: 'Mapbox / Leaflet', desc: 'Route visualization on maps' },
      { name: 'Recharts', desc: 'Real-time analytics charts' },
      { name: 'Tailwind CSS', desc: 'Modern, responsive design system' },
    ],
  },
]

const research = [
  {
    title: 'Google Maps Platform – Traffic & Routing',
    source: 'Google Developers',
    url: 'https://developers.google.com/maps/documentation',
    desc: 'Foundation for real-time traffic data integration and route calculation APIs.',
  },
  {
    title: 'OpenStreetMap – Open Road Network Data',
    source: 'OpenStreetMap Foundation',
    url: 'https://www.openstreetmap.org',
    desc: 'Open-source road network graphs for building custom routing engines.',
  },
  {
    title: 'OpenWeather API – Urban Weather Data',
    source: 'OpenWeather',
    url: 'https://openweathermap.org',
    desc: 'Weather condition feeds for risk-aware route planning.',
  },
  {
    title: 'Traffic Flow Prediction Using Deep Learning',
    source: 'IEEE Xplore',
    url: 'https://ieeexplore.ieee.org',
    desc: 'Research on LSTM networks for accurate urban traffic congestion forecasting.',
  },
  {
    title: 'Deep RL for Dynamic Vehicle Routing',
    source: 'Elsevier',
    url: 'https://www.sciencedirect.com',
    desc: 'Reinforcement learning approaches for adaptive vehicle routing problems.',
  },
  {
    title: 'Last-Mile Delivery & Urban Logistics',
    source: 'World Economic Forum',
    url: 'https://www.weforum.org',
    desc: 'Global research on last-mile delivery challenges and sustainable solutions.',
  },
]

const useCases = [
  { icon: ShoppingCart, title: 'E-Commerce', desc: 'Optimize large-scale package delivery with dynamic routing for online orders.' },
  { icon: UtensilsCrossed, title: 'Food Delivery', desc: 'Time-critical routing ensuring meals arrive hot and fresh to customers.' },
  { icon: Package, title: 'Courier Services', desc: 'Multi-stop optimization for courier networks with priority handling.' },
  { icon: Building, title: 'Enterprise Logistics', desc: 'City-scale fleet management with centralized intelligence.' },
]

const challenges = [
  { title: 'Data Reliability', desc: 'Mitigated through multi-source validation and fallback data pipelines.' },
  { title: 'Model Accuracy', desc: 'Continuous retraining with rolling windows and ensemble predictions.' },
  { title: 'Scalability', desc: 'Horizontal scaling with Redis caching and async processing.' },
  { title: 'Integration', desc: 'RESTful APIs and webhook support for any logistics platform.' },
  { title: 'Real-Time Adaptation', desc: 'Incremental re-routing without disrupting active deliveries.' },
]

export default function About() {
  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="ABOUT NAVISENSE AI"
        title="Technical Deep Dive"
        subtitle="Architecture, research foundation, and the technology powering predictive logistics"
      />

      {/* ── PROBLEM → SOLUTION ── */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        <GlowCard glowColor="orange">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-white">The Problem</h3>
          </div>
          <p className="text-white/50 leading-relaxed">
            Last-mile delivery systems struggle in dynamic urban environments where 
            <span className="text-orange-400"> traffic congestion</span>, 
            <span className="text-orange-400"> weather disruptions</span>, 
            <span className="text-orange-400"> urgent deliveries</span>, and 
            <span className="text-orange-400"> rider fatigue</span> constantly change conditions. 
            Existing routing tools depend on static maps or current traffic only, making them 
            inefficient, costly, and unable to adapt to real-world uncertainty.
          </p>
        </GlowCard>

        <GlowCard glowColor="green">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-neon-green/10">
              <Brain className="w-5 h-5 text-neon-green" />
            </div>
            <h3 className="text-xl font-bold text-white">Our Solution</h3>
          </div>
          <p className="text-white/50 leading-relaxed">
            Navisense AI is a <span className="text-neon-green">predictive, human-aware logistics platform</span> that 
            optimizes routes in real time by combining future traffic forecasting, weather-risk analysis, 
            delivery-priority scoring, rider fatigue monitoring, and carbon-aware routing. Using 
            <span className="text-neon-green"> machine learning and reinforcement learning</span>, it 
            continuously adapts routes and anticipates disruptions before they occur.
          </p>
        </GlowCard>
      </div>

      {/* ── DIFFERENTIATOR ── */}
      <GlowCard glowColor="blue" className="mb-12">
        <div className="text-center max-w-3xl mx-auto py-4">
          <h3 className="text-2xl font-bold text-white mb-4">
            Why It <span className="gradient-text">Stands Out</span>
          </h3>
          <p className="text-white/50 leading-relaxed">
            Unlike conventional systems that <span className="text-white/70">react after problems occur</span>, 
            Navisense AI <span className="text-neon-green">anticipates change and learns continuously</span>. 
            Traditional solutions fail because they ignore human factors, future uncertainty, and sustainability — 
            optimizing only for shortest distance. Navisense AI delivers faster deliveries, lower fuel consumption, 
            healthier riders, and smarter city-scale logistics.
          </p>
        </div>
      </GlowCard>

      {/* ── SYSTEM ARCHITECTURE ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          System <span className="gradient-text">Architecture</span>
        </h3>
        <div className="space-y-6">
          {architecture.map((layer, i) => (
            <div key={i}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ background: layer.color }} />
                <h4 className="text-lg font-semibold" style={{ color: layer.color }}>{layer.layer}</h4>
                <div className="flex-1 h-px" style={{ background: `${layer.color}20` }} />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 ml-6">
                {layer.items.map((item, j) => (
                  <div key={j} className="glass-card p-4 hover:border-white/10 transition-colors">
                    <div className="text-sm font-semibold text-white mb-1">{item.name}</div>
                    <div className="text-xs text-white/40">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── USE CASES ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          Use <span className="gradient-text">Cases</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {useCases.map((uc, i) => (
            <GlowCard key={i} glowColor={['green', 'blue', 'purple', 'orange'][i]}>
              <uc.icon className="w-8 h-8 text-neon-green mb-3" />
              <h4 className="text-lg font-bold text-white mb-2">{uc.title}</h4>
              <p className="text-white/40 text-sm">{uc.desc}</p>
            </GlowCard>
          ))}
        </div>
      </div>

      {/* ── CHALLENGES & MITIGATIONS ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          Challenges & <span className="gradient-text">Mitigations</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {challenges.map((ch, i) => (
            <GlowCard key={i}>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/[0.03] flex items-center justify-center text-sm font-bold text-white/20 flex-shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{ch.title}</h4>
                  <p className="text-xs text-white/40">{ch.desc}</p>
                </div>
              </div>
            </GlowCard>
          ))}
        </div>
      </div>

      {/* ── BENEFITS ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          Impact & <span className="gradient-text">Benefits</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { emoji: '🚀', title: 'Faster Deliveries', desc: 'Reduced delays through predictive routing' },
            { emoji: '💰', title: 'Cost Efficiency', desc: 'Lower fuel consumption & expenses' },
            { emoji: '❤️', title: 'Rider Well-Being', desc: 'Balanced workloads & reduced fatigue' },
            { emoji: '🌱', title: 'Sustainability', desc: 'Reduced CO₂ via eco-aware routing' },
            { emoji: '⭐', title: 'Satisfaction', desc: 'Reliable on-time deliveries' },
          ].map((b, i) => (
            <GlowCard key={i} className="text-center py-6">
              <div className="text-3xl mb-2">{b.emoji}</div>
              <h4 className="text-sm font-bold text-white mb-1">{b.title}</h4>
              <p className="text-[11px] text-white/40">{b.desc}</p>
            </GlowCard>
          ))}
        </div>
      </div>

      {/* ── FEASIBILITY ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          Feasibility <span className="gradient-text">Assessment</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { title: 'Technical', desc: 'Built on proven APIs, scalable cloud, and efficient ML', icon: Code, color: '#00f5a0' },
            { title: 'Operational', desc: 'Integrates with existing delivery workflows seamlessly', icon: Layers, color: '#00d9f5' },
            { title: 'Economic', desc: 'Reduces fuel costs, delays, and inefficiencies', icon: Gauge, color: '#a855f7' },
            { title: 'Scalability', desc: 'Small fleets to city-scale deployment', icon: Globe, color: '#f59e0b' },
            { title: 'Applicability', desc: 'E-commerce, food delivery, courier services', icon: Users, color: '#ec4899' },
          ].map((f, i) => (
            <GlowCard key={i}>
              <f.icon className="w-6 h-6 mb-2" style={{ color: f.color }} />
              <h4 className="text-sm font-bold text-white mb-1">{f.title}</h4>
              <p className="text-[11px] text-white/40">{f.desc}</p>
            </GlowCard>
          ))}
        </div>
      </div>

      {/* ── RESEARCH REFERENCES ── */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-white mb-6">
          Research <span className="gradient-text">References</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {research.map((ref, i) => (
            <a
              key={i}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
            >
              <GlowCard className="h-full">
                <div className="flex items-start justify-between mb-2">
                  <BookOpen className="w-5 h-5 text-neon-blue flex-shrink-0" />
                  <ExternalLink className="w-3 h-3 text-white/20 group-hover:text-neon-green transition-colors" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1 group-hover:text-neon-green transition-colors">
                  {ref.title}
                </h4>
                <p className="text-[11px] text-white/30 mb-2">{ref.source}</p>
                <p className="text-xs text-white/40">{ref.desc}</p>
              </GlowCard>
            </a>
          ))}
        </div>
      </div>

      {/* ── FOOTER TECH BADGES ── */}
      <div className="text-center pt-8 border-t border-white/5">
        <p className="text-white/20 text-sm mb-4">Built with</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['Python', 'FastAPI', 'React.js', 'LSTM', 'Reinforcement Learning', 'A*', 'Dijkstra', 'PostgreSQL', 'Redis', 'Docker', 'Leaflet', 'Tailwind CSS'].map((t, i) => (
            <span key={i} className="px-3 py-1 rounded-full bg-white/[0.03] text-white/30 text-xs border border-white/5">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
