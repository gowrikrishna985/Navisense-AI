import { useState, useEffect } from 'react'
import { GlowCard, SectionHeader, StatusBadge, LoadingSpinner, MetricCard } from '../components/UI'
import {
  fetchAdminOverview, fetchAdminDrivers, fetchAdminCustomers, fetchAdminDeliveries,
  addDriver, updateDriver, deleteDriver, addCustomer, updateCustomer, deleteCustomer,
  fetchCities, selectCity,
} from '../api'
import {
  Users, Truck, Package, ShieldCheck, MapPin, Plus, Pencil, Trash2,
  X, Save, User, Phone, Mail, Globe, Clock, Star, Activity,
  DollarSign, CheckCircle, AlertTriangle, ChevronDown,
} from 'lucide-react'

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'drivers',  label: 'Drivers',  icon: Truck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'deliveries', label: 'Deliveries', icon: Package },
  { id: 'cities',   label: 'Cities',   icon: Globe },
]

/* ─── Small reusable modal ─── */
function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-card p-6 w-full max-w-lg animate-slide-up max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white/40 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ─── Form input helper ─── */
function FormInput({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-xs text-white/40 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-sm
                   placeholder-white/20 focus:outline-none focus:border-neon-green/40 transition-colors"
      />
    </div>
  )
}

export default function Admin() {
  const [tab, setTab] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [drivers, setDrivers] = useState([])
  const [customers, setCustomers] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [cities, setCities] = useState([])
  const [activeCity, setActiveCity] = useState('')
  const [loading, setLoading] = useState(true)

  // Modals
  const [driverModal, setDriverModal] = useState({ open: false, mode: 'add', data: {} })
  const [customerModal, setCustomerModal] = useState({ open: false, mode: 'add', data: {} })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [ov, dr, cu, dl, ci] = await Promise.all([
        fetchAdminOverview(), fetchAdminDrivers(), fetchAdminCustomers(),
        fetchAdminDeliveries(), fetchCities(),
      ])
      setOverview(ov)
      setDrivers(dr.drivers || [])
      setCustomers(cu.customers || [])
      setDeliveries(dl.deliveries || [])
      setCities(ci.cities || [])
      setActiveCity(ci.activeCity || 'bangalore')
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  /* ── Driver CRUD ── */
  async function handleSaveDriver() {
    const d = driverModal.data
    if (driverModal.mode === 'add') {
      await addDriver(d)
    } else {
      await updateDriver(d.id, d)
    }
    setDriverModal({ open: false, mode: 'add', data: {} })
    const res = await fetchAdminDrivers()
    setDrivers(res.drivers || [])
  }

  async function handleDeleteDriver(id) {
    await deleteDriver(id)
    const res = await fetchAdminDrivers()
    setDrivers(res.drivers || [])
  }

  /* ── Customer CRUD ── */
  async function handleSaveCustomer() {
    const c = customerModal.data
    if (customerModal.mode === 'add') {
      await addCustomer(c)
    } else {
      await updateCustomer(c.id, c)
    }
    setCustomerModal({ open: false, mode: 'add', data: {} })
    const res = await fetchAdminCustomers()
    setCustomers(res.customers || [])
  }

  async function handleDeleteCustomer(id) {
    await deleteCustomer(id)
    const res = await fetchAdminCustomers()
    setCustomers(res.customers || [])
  }

  /* ── City switching ── */
  async function handleCitySwitch(cityId) {
    await selectCity(cityId)
    setActiveCity(cityId)
    const ov = await fetchAdminOverview()
    setOverview(ov)
  }

  if (loading) return <div className="pt-24"><LoadingSpinner /></div>

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="ADMIN PANEL"
        title="Management Console"
        subtitle="Manage drivers, customers, deliveries, and city configurations"
      />

      {/* ── TAB NAVIGATION ── */}
      <div className="flex gap-1 mb-8 overflow-x-auto pb-2">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.id
                ? 'bg-neon-green/10 text-neon-green border border-neon-green/20'
                : 'text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ══════════════ OVERVIEW TAB ══════════════ */}
      {tab === 'overview' && overview && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <MetricCard icon={Truck} label="Total Drivers" value={overview.totalDrivers} change={`${overview.activeDrivers} active`} color="green" />
            <MetricCard icon={Users} label="Total Customers" value={overview.totalCustomers} change={`${overview.activeCustomers} active`} color="blue" />
            <MetricCard icon={Package} label="Deliveries Today" value={overview.deliveriesToday} change="real-time" color="purple" />
            <MetricCard icon={DollarSign} label="Revenue Today" value={`₹${overview.revenueToday?.toLocaleString()}`} change="estimated" color="orange" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <GlowCard glowColor="green">
              <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button onClick={() => { setTab('drivers'); setDriverModal({ open: true, mode: 'add', data: {} }) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-white/60 hover:text-white transition-all text-sm">
                  <Plus className="w-4 h-4 text-neon-green" /> Add New Driver
                </button>
                <button onClick={() => { setTab('customers'); setCustomerModal({ open: true, mode: 'add', data: {} }) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-white/60 hover:text-white transition-all text-sm">
                  <Plus className="w-4 h-4 text-neon-blue" /> Add New Customer
                </button>
                <button onClick={() => setTab('deliveries')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-white/60 hover:text-white transition-all text-sm">
                  <Package className="w-4 h-4 text-purple-400" /> View Delivery Log
                </button>
              </div>
            </GlowCard>

            <GlowCard glowColor="blue">
              <h3 className="text-lg font-bold text-white mb-4">System Status</h3>
              <div className="space-y-3">
                {[
                  { label: 'Active City', value: overview.activeCity, icon: Globe, color: 'text-neon-green' },
                  { label: 'Pending Orders', value: overview.pendingOrders, icon: Clock, color: 'text-orange-400' },
                  { label: 'Active Drivers', value: `${overview.activeDrivers} / ${overview.totalDrivers}`, icon: Truck, color: 'text-neon-blue' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
                    <div className="flex items-center gap-2">
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                      <span className="text-sm text-white/50">{item.label}</span>
                    </div>
                    <span className={`text-sm font-mono ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </GlowCard>

            <GlowCard glowColor="purple">
              <h3 className="text-lg font-bold text-white mb-4">Recent Deliveries</h3>
              <div className="space-y-2">
                {deliveries.slice(0, 5).map((d, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] text-sm">
                    <div>
                      <div className="text-white/70 font-mono text-xs">{d.orderId}</div>
                      <div className="text-white/40 text-[10px]">{d.customer}</div>
                    </div>
                    <StatusBadge status="info">{d.status}</StatusBadge>
                  </div>
                ))}
                {deliveries.length === 0 && (
                  <p className="text-white/30 text-sm text-center py-4">No deliveries yet. Dispatch one from the Dashboard.</p>
                )}
              </div>
            </GlowCard>
          </div>
        </>
      )}

      {/* ══════════════ DRIVERS TAB ══════════════ */}
      {tab === 'drivers' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">{drivers.length} Drivers</h3>
            <button
              onClick={() => setDriverModal({ open: true, mode: 'add', data: {} })}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,245,160,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Driver
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {drivers.map(d => (
              <GlowCard key={d.id} glowColor="green" className="relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neon-green/10 flex items-center justify-center text-neon-green font-bold text-sm">
                      {d.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-white font-medium">{d.name}</div>
                      <div className="text-white/30 text-xs font-mono">{d.id}</div>
                    </div>
                  </div>
                  <StatusBadge status={d.status === 'active' ? 'good' : 'caution'}>{d.status}</StatusBadge>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-white/40">
                    <Phone className="w-3 h-3" /> {d.phone}
                  </div>
                  <div className="flex items-center gap-2 text-white/40">
                    <MapPin className="w-3 h-3" /> Zone: {d.zone}
                  </div>
                  <div className="flex items-center gap-2 text-white/40">
                    <Clock className="w-3 h-3" /> Shift: {d.shiftStart}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-white/40">
                      <Star className="w-3 h-3" /> {d.rating}
                    </span>
                    <span className="text-white/30 text-xs">{d.totalDeliveries} deliveries</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setDriverModal({ open: true, mode: 'edit', data: { ...d } })}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white text-xs transition-all"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteDriver(d.id)}
                    className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 text-xs transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </GlowCard>
            ))}
          </div>

          {/* Driver Modal */}
          <Modal
            open={driverModal.open}
            onClose={() => setDriverModal({ open: false, mode: 'add', data: {} })}
            title={driverModal.mode === 'add' ? 'Add New Driver' : 'Edit Driver'}
          >
            <div className="space-y-4">
              <FormInput label="Name" value={driverModal.data.name || ''} onChange={v => setDriverModal(p => ({ ...p, data: { ...p.data, name: v } }))} placeholder="Driver name" />
              <FormInput label="Phone" value={driverModal.data.phone || ''} onChange={v => setDriverModal(p => ({ ...p, data: { ...p.data, phone: v } }))} placeholder="+91 ..." />
              <FormInput label="Zone" value={driverModal.data.zone || ''} onChange={v => setDriverModal(p => ({ ...p, data: { ...p.data, zone: v } }))} placeholder="d1, d2, etc." />
              <FormInput label="Shift Start" value={driverModal.data.shiftStart || ''} onChange={v => setDriverModal(p => ({ ...p, data: { ...p.data, shiftStart: v } }))} placeholder="08:00" />
              <div>
                <label className="block text-xs text-white/40 mb-1">Vehicle Type</label>
                <select
                  value={driverModal.data.vehicleType || 'Bike'}
                  onChange={e => setDriverModal(p => ({ ...p, data: { ...p.data, vehicleType: e.target.value } }))}
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-neon-green/40"
                >
                  <option value="Bike">Bike</option>
                  <option value="Scooter">Scooter</option>
                  <option value="E-Bike">E-Bike</option>
                </select>
              </div>
              {driverModal.mode === 'edit' && (
                <div>
                  <label className="block text-xs text-white/40 mb-1">Status</label>
                  <select
                    value={driverModal.data.status || 'active'}
                    onChange={e => setDriverModal(p => ({ ...p, data: { ...p.data, status: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-neon-green/40"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on-leave">On Leave</option>
                  </select>
                </div>
              )}
              <button
                onClick={handleSaveDriver}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,245,160,0.3)] transition-all"
              >
                <Save className="w-4 h-4" />
                {driverModal.mode === 'add' ? 'Add Driver' : 'Save Changes'}
              </button>
            </div>
          </Modal>
        </>
      )}

      {/* ══════════════ CUSTOMERS TAB ══════════════ */}
      {tab === 'customers' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">{customers.length} Customers</h3>
            <button
              onClick={() => setCustomerModal({ open: true, mode: 'add', data: {} })}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,245,160,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Customer
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map(c => (
              <GlowCard key={c.id} glowColor="blue" className="relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neon-blue/10 flex items-center justify-center text-neon-blue font-bold text-sm">
                      {c.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-white font-medium">{c.name}</div>
                      <div className="text-white/30 text-xs font-mono">{c.id}</div>
                    </div>
                  </div>
                  <StatusBadge status={c.status === 'active' ? 'good' : 'caution'}>{c.status}</StatusBadge>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-white/40">
                    <Mail className="w-3 h-3" /> {c.email}
                  </div>
                  <div className="flex items-center gap-2 text-white/40">
                    <Phone className="w-3 h-3" /> {c.phone}
                  </div>
                  <div className="flex items-center gap-2 text-white/40">
                    <MapPin className="w-3 h-3" /> {c.address}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/30 text-xs">{c.totalOrders} orders</span>
                    <span className="text-white/30 text-xs">Since {c.joinedDate}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setCustomerModal({ open: true, mode: 'edit', data: { ...c } })}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white text-xs transition-all"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCustomer(c.id)}
                    className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 text-xs transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </GlowCard>
            ))}
          </div>

          {/* Customer Modal */}
          <Modal
            open={customerModal.open}
            onClose={() => setCustomerModal({ open: false, mode: 'add', data: {} })}
            title={customerModal.mode === 'add' ? 'Add New Customer' : 'Edit Customer'}
          >
            <div className="space-y-4">
              <FormInput label="Name" value={customerModal.data.name || ''} onChange={v => setCustomerModal(p => ({ ...p, data: { ...p.data, name: v } }))} placeholder="Customer name" />
              <FormInput label="Email" value={customerModal.data.email || ''} onChange={v => setCustomerModal(p => ({ ...p, data: { ...p.data, email: v } }))} placeholder="email@example.com" type="email" />
              <FormInput label="Phone" value={customerModal.data.phone || ''} onChange={v => setCustomerModal(p => ({ ...p, data: { ...p.data, phone: v } }))} placeholder="+91 ..." />
              <FormInput label="Address" value={customerModal.data.address || ''} onChange={v => setCustomerModal(p => ({ ...p, data: { ...p.data, address: v } }))} placeholder="Delivery address" />
              {customerModal.mode === 'edit' && (
                <div>
                  <label className="block text-xs text-white/40 mb-1">Status</label>
                  <select
                    value={customerModal.data.status || 'active'}
                    onChange={e => setCustomerModal(p => ({ ...p, data: { ...p.data, status: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-neon-green/40"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}
              <button
                onClick={handleSaveCustomer}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-neon-green to-neon-blue text-navy-950 font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,245,160,0.3)] transition-all"
              >
                <Save className="w-4 h-4" />
                {customerModal.mode === 'add' ? 'Add Customer' : 'Save Changes'}
              </button>
            </div>
          </Modal>
        </>
      )}

      {/* ══════════════ DELIVERIES TAB ══════════════ */}
      {tab === 'deliveries' && (
        <>
          <h3 className="text-xl font-bold text-white mb-6">Delivery Log</h3>
          {deliveries.length === 0 ? (
            <GlowCard glowColor="blue">
              <div className="text-center py-8">
                <Package className="w-12 h-12 text-white/10 mx-auto mb-3" />
                <p className="text-white/30">No deliveries dispatched yet.</p>
                <p className="text-white/20 text-sm mt-1">Go to the Dashboard and click "Dispatch Delivery" to create one.</p>
              </div>
            </GlowCard>
          ) : (
            <div className="space-y-3">
              {deliveries.map((d, i) => (
                <GlowCard key={i} glowColor="green" className="!p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-neon-green/10 flex items-center justify-center">
                        <Package className="w-5 h-5 text-neon-green" />
                      </div>
                      <div>
                        <div className="text-white font-mono font-medium">{d.orderId}</div>
                        <div className="text-white/40 text-xs">
                          {d.customer} &bull; {d.destination}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="text-right">
                        <div className="text-white/50">{d.rider}</div>
                        <div className="text-white/30 text-xs">ETA: {d.eta}</div>
                      </div>
                      <StatusBadge status="info">{d.status}</StatusBadge>
                    </div>
                  </div>
                </GlowCard>
              ))}
            </div>
          )}
        </>
      )}

      {/* ══════════════ CITIES TAB ══════════════ */}
      {tab === 'cities' && (
        <>
          <h3 className="text-xl font-bold text-white mb-2">City Configuration</h3>
          <p className="text-white/40 text-sm mb-6">
            Switch the active operating city. Route optimization and rider locations will update accordingly.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cities.map(c => (
              <GlowCard key={c.id} glowColor={activeCity === c.id ? 'green' : 'blue'}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-bold text-white">{c.name}</h4>
                    <p className="text-white/40 text-sm">{c.state}</p>
                  </div>
                  {activeCity === c.id && (
                    <StatusBadge status="good">Active</StatusBadge>
                  )}
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between text-white/40">
                    <span>Drop Points</span>
                    <span className="font-mono text-white/60">{c.dropPoints}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/40">
                    <span>Center</span>
                    <span className="font-mono text-white/60 text-xs">
                      {c.center.lat.toFixed(3)}, {c.center.lng.toFixed(3)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleCitySwitch(c.id)}
                  disabled={activeCity === c.id}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeCity === c.id
                      ? 'bg-neon-green/10 text-neon-green cursor-default'
                      : 'bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {activeCity === c.id ? (
                    <><CheckCircle className="w-4 h-4" /> Currently Active</>
                  ) : (
                    <><Globe className="w-4 h-4" /> Switch to {c.name}</>
                  )}
                </button>
              </GlowCard>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
