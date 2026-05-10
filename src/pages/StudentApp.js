import React, { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { useLocation } from '../hooks/useLocation';

/* ─────────────────────────────────────────
   DATA — replace this with an API call later
───────────────────────────────────────── */
const VENDOR_DATA = [
  { id: 1, name: 'Annapurna Home Kitchen', owner: 'Meera Joshi', area: 'Deccan', distance: 0.8, rating: 4.8, reviews: 134, type: 'veg', img: '🍱', deliveryTime: '12:30 PM', hygiene: 4.9, taste: 4.8, quantity: 4.7, subscribers: 89, price: { daily: 80, weekly: 500, monthly: 1800 }, tags: ['Maharashtrian', 'Healthy', 'No Onion-Garlic'], menu: { today: ['Chapati ×4', 'Dal Tadka', 'Sabzi', 'Steamed Rice', 'Salad'], weekly: ['Mon: Pav Bhaji + Butter', 'Tue: Rajma Chawal', 'Wed: Vada Pav + Dal', 'Thu: Misal Pav', 'Fri: Poha + Upma'] } },
  { id: 2, name: 'Punjabi Rasoi', owner: 'Harpreet Kaur', area: 'Kothrud', distance: 1.2, rating: 4.6, reviews: 89, type: 'nonveg', img: '🥘', deliveryTime: '1:00 PM', hygiene: 4.5, taste: 4.8, quantity: 4.9, subscribers: 62, price: { daily: 100, weekly: 650, monthly: 2200 }, tags: ['North Indian', 'Homestyle', 'Generous'], menu: { today: ['Butter Roti ×3', 'Chicken Curry', 'Raita', 'Rice', 'Achaar'], weekly: ['Mon: Kadai Paneer', 'Tue: Chicken Biryani', 'Wed: Dal Makhani', 'Thu: Chicken Keema', 'Fri: Mix Veg Sabzi'] } },
  { id: 3, name: 'South Spice Corner', owner: 'Lakshmi Nair', area: 'Bibwewadi', distance: 2.1, rating: 4.5, reviews: 201, type: 'veg', img: '🍛', deliveryTime: '12:00 PM', hygiene: 4.6, taste: 4.5, quantity: 4.4, subscribers: 115, price: { daily: 75, weekly: 480, monthly: 1650 }, tags: ['South Indian', 'Light Meals', 'Sambar-Rice'], menu: { today: ['Idli ×4', 'Sambar', 'Coconut Chutney', 'Rice', 'Rasam'], weekly: ['Mon: Masala Dosa', 'Tue: Rice + Avial', 'Wed: Lemon Rice + Papad', 'Thu: Curd Rice + Pickle', 'Fri: Ven Pongal + Vada'] } },
  { id: 4, name: "Mom's Dabba", owner: 'Sunita Sharma', area: 'Shivajinagar', distance: 3.0, rating: 4.7, reviews: 178, type: 'veg', img: '🥗', deliveryTime: '12:45 PM', hygiene: 4.7, taste: 4.7, quantity: 4.6, subscribers: 143, price: { daily: 70, weekly: 440, monthly: 1500 }, tags: ['Home Style', 'Budget Friendly', 'Rajasthani'], menu: { today: ['Missi Roti ×3', 'Gatte ki Sabzi', 'Dal Fry', 'Rice', 'Papad'], weekly: ['Mon: Kadhi Chawal', 'Tue: Dal Baati Churma', 'Wed: Aloo Pyaz Sabzi', 'Thu: Besan Cheela', 'Fri: Khichdi + Kadhi'] } },
  { id: 5, name: 'Ghar Ka Khana', owner: 'Priya Verma', area: 'Aundh', distance: 1.8, rating: 4.4, reviews: 67, type: 'veg', img: '🍲', deliveryTime: '1:15 PM', hygiene: 4.4, taste: 4.5, quantity: 4.3, subscribers: 48, price: { daily: 65, weekly: 400, monthly: 1350 }, tags: ['Budget Pick', 'Simple & Light', 'Gujarati'], menu: { today: ['Phulka ×4', 'Toor Dal', 'Bhindi Sabzi', 'Rice', 'Buttermilk'], weekly: ['Mon: Dhokla + Dal', 'Tue: Khichdi', 'Wed: Roti + Shaak', 'Thu: Thepla + Curd', 'Fri: Handvo + Chutney'] } },
];

const SAMPLE_ORDERS = [
  { id: 'TT001', vendor: 'Annapurna Home Kitchen', status: 'Delivered', date: 'Today 12:38 PM', items: 'Chapati ×4, Dal Tadka, Rice', amount: 80 },
  { id: 'TT002', vendor: "Mom's Dabba", status: 'Out for Delivery', date: 'Today', items: 'Missi Roti, Gatte Sabzi, Dal', amount: 70 },
  { id: 'TT003', vendor: 'South Spice Corner', status: 'Delivered', date: 'Yesterday', items: 'Idli ×4, Sambar, Rasam', amount: 75 },
];

/* ─────────── Small reusable components ─────────── */
function Stars({ val, size = 14 }) {
  return (
    <span>
      <span className="stars" style={{ fontSize: size }}>
        {'★'.repeat(Math.floor(val))}{'☆'.repeat(5 - Math.floor(val))}
      </span>
      <span style={{ color: 'var(--text-3)', fontSize: size - 1, marginLeft: 5 }}>{val}</span>
    </span>
  );
}

function StatusBadge({ status }) {
  const map = {
    'Preparing':       'badge-preparing',
    'Out for Delivery':'badge-delivery',
    'Delivered':       'badge-delivered',
  };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div className="toast">✓ {msg}</div>;
}

function RatingBar({ label, val }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="flex justify-between mb-8">
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13.5, fontWeight: 700 }}>{val}<span style={{ color: 'var(--text-3)', fontWeight: 400 }}>/5</span></span>
      </div>
      <div className="progress"><div className="progress-fill" style={{ width: `${(val / 5) * 100}%` }} /></div>
    </div>
  );
}

/* ─────────── Main component ─────────── */
export default function StudentApp({ onLogout }) {
  const { user } = useUser();
  const loc = useLocation();

  const [page, setPage] = useState('discover');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: 'all', minRating: 0, maxPrice: 5000, sort: 'distance' });
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [subs, setSubs] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [budget, setBudget] = useState(2000);
  const [toast, setToast] = useState(null);
  const [cityInput, setCityInput] = useState('');
  const [editingCity, setEditingCity] = useState(false);

  const cityLabel = loc.loading ? 'Detecting location…' : (loc.city || 'Your City');

  const filtered = VENDOR_DATA
    .filter(v => {
      if (search && !v.name.toLowerCase().includes(search.toLowerCase()) && !v.area.toLowerCase().includes(search.toLowerCase())) return false;
      if (filters.type !== 'all' && v.type !== filters.type) return false;
      if (v.rating < filters.minRating) return false;
      if (v.price.daily > filters.maxPrice) return false;
      return true;
    })
    .sort((a, b) => {
      if (filters.sort === 'rating') return b.rating - a.rating;
      if (filters.sort === 'price') return a.price.daily - b.price.daily;
      return a.distance - b.distance;
    });

  const subscribe = useCallback((vendor, plan) => {
    setSubs(s => {
      if (s.find(x => x.id === vendor.id)) return s;
      setToast(`Subscribed to ${vendor.name}!`);
      return [...s, { ...vendor, plan, status: 'active', startDate: 'Today', nextDelivery: 'Tomorrow 12:30 PM' }];
    });
    setPage('subscriptions');
    setSelectedVendor(null);
  }, []);

  const togglePause = id => setSubs(s => s.map(x => x.id === id ? { ...x, status: x.status === 'active' ? 'paused' : 'active' } : x));
  const unsubscribe = id => { setSubs(s => s.filter(x => x.id !== id)); setToast('Subscription cancelled.'); };
  const toggleCompare = v => setCompareList(c => c.find(x => x.id === v.id) ? c.filter(x => x.id !== v.id) : [...c, v].slice(0, 3));

  const NAV = [
    { id: 'discover', label: 'Discover', icon: '🔍' },
    { id: 'subscriptions', label: 'Subscriptions', icon: '📋', badge: subs.filter(s => s.status === 'active').length || null },
    { id: 'orders', label: 'Orders', icon: '🛵' },
    { id: 'budget', label: 'Budget Planner', icon: '💰' },
    { id: 'profile', label: 'Profile', icon: '👤' },
  ];

  /* ── Compare View ── */
  if (showCompare && compareList.length >= 2) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
        <button className="btn btn-sm" onClick={() => setShowCompare(false)}>← Back</button>
        <h2 style={{ fontSize: 17, fontWeight: 800 }}>Compare Vendors ({compareList.length})</h2>
      </div>
      <div style={{ padding: 28, display: 'grid', gridTemplateColumns: `repeat(${compareList.length}, 1fr)`, gap: 16, maxWidth: 900, margin: '0 auto' }}>
        {compareList.map(v => (
          <div key={v.id} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 10, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.1))' }}>{v.img}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>{v.name}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 14 }}>{v.area} • {v.distance} km</p>
            {[['⭐ Rating', v.rating + '/5'], ['📅 Daily', '₹' + v.price.daily], ['🗓 Monthly', '₹' + v.price.monthly], ['🧼 Hygiene', v.hygiene + '/5'], ['😋 Taste', v.taste + '/5'], ['🍽 Quantity', v.quantity + '/5'], ['👥 Subscribers', v.subscribers]].map(([k, val]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-2)' }}>{k}</span>
                <span style={{ fontWeight: 700 }}>{val}</span>
              </div>
            ))}
            <button className="btn btn-primary btn-sm btn-full" style={{ marginTop: 16 }} onClick={() => { subscribe(v, 'monthly'); setShowCompare(false); }}>Subscribe Monthly</button>
          </div>
        ))}
      </div>
    </div>
  );

  /* ── Vendor Detail View ── */
  if (selectedVendor) {
    const v = selectedVendor;
    const isSub = subs.find(s => s.id === v.id);
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
          <button className="btn btn-sm" onClick={() => setSelectedVendor(null)}>← Discover</button>
          <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{v.area}, {cityLabel} • {v.distance} km away</span>
          {isSub && <span className="badge badge-active" style={{ marginLeft: 'auto' }}>✓ Subscribed</span>}
        </div>

        <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 760, margin: '0 auto' }}>
          {/* Hero card */}
          <div className="card" style={{ display: 'flex', gap: 20 }}>
            <div style={{ fontSize: 80, lineHeight: 1, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.1))', flexShrink: 0 }}>{v.img}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 2 }}>{v.name}</h1>
                  <p style={{ fontSize: 13.5, color: 'var(--text-3)', marginBottom: 10 }}>by {v.owner} &nbsp;·&nbsp; 📍 {v.area}, {cityLabel}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito', lineHeight: 1 }}>₹{v.price.daily}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>per day</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className={`tag tag-${v.type}`}>{v.type === 'veg' ? '🥦 Veg' : '🍗 Non-Veg'}</span>
                {v.tags.map(t => <span key={t} className="tag tag-orange">{t}</span>)}
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <Stars val={v.rating} />
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{v.reviews} reviews</span>
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>🕐 By {v.deliveryTime}</span>
                <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>👥 {v.subscribers} active</span>
              </div>
            </div>
          </div>

          {/* Rating breakdown */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Rating Breakdown</h3>
            <RatingBar label="😋 Taste" val={v.taste} />
            <RatingBar label="🧼 Hygiene" val={v.hygiene} />
            <RatingBar label="🍽 Quantity" val={v.quantity} />
          </div>

          {/* Menu */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Today's Menu</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
              {v.menu.today.map(item => (
                <span key={item} style={{ background: 'var(--bg)', padding: '5px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)' }}>{item}</span>
              ))}
            </div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Weekly Preview</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {v.menu.weekly.map(day => (
                <div key={day} style={{ fontSize: 13, color: 'var(--text-2)', background: 'var(--bg)', padding: '7px 11px', borderRadius: 8, border: '1px solid var(--border)' }}>{day}</div>
              ))}
            </div>
          </div>

          {/* Plans */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Subscription Plans</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[['Daily', 'daily', v.price.daily, 'Flexible, cancel anytime'], ['Weekly', 'weekly', v.price.weekly, 'Save ~8% vs daily'], ['Monthly', 'monthly', v.price.monthly, '🔥 Best savings']].map(([label, key, price, note]) => (
                <div key={key} className="card-flat" style={{ textAlign: 'center', background: key === 'monthly' ? 'var(--primary-light)' : 'var(--bg)', border: key === 'monthly' ? '2px solid var(--primary)' : '1px solid var(--border)', padding: '16px 10px', borderRadius: 'var(--r-md)', position: 'relative', overflow: 'hidden' }}>
                  {key === 'monthly' && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px', textAlign: 'center', letterSpacing: 0.5 }}>BEST VALUE</div>}
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, marginTop: key === 'monthly' ? 10 : 0 }}>{label}</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito', lineHeight: 1, marginBottom: 4 }}>₹{price}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 12 }}>{note}</div>
                  <button className={`btn btn-sm btn-full ${!isSub ? 'btn-primary' : ''}`}
                    style={{ justifyContent: 'center', background: isSub ? 'var(--green-bg)' : '', color: isSub ? 'var(--green)' : '', borderColor: isSub ? 'var(--green)' : '' }}
                    onClick={() => !isSub && subscribe(v, key)}>
                    {isSub ? '✓ Subscribed' : 'Choose Plan'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Student Reviews</h3>
            {[{ name: 'Riya P.', rating: 5, text: 'Exactly like home food — so hygienic and consistent. Never missed a day!', date: '2 days ago' }, { name: 'Amit K.', rating: 4, text: 'Generous portions and great taste. My go-to for 3 months now.', date: '1 week ago' }, { name: 'Sana M.', rating: 5, text: 'Affordable and always on time. The weekly menu keeps it interesting!', date: '2 weeks ago' }].map((r, i) => (
              <div key={i} style={{ padding: '13px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{r.name[0]}</div>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{r.date}</span>
                </div>
                <div style={{ marginLeft: 42 }}>
                  <Stars val={r.rating} size={13} />
                  <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 5 }}>{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
      </div>
    );
  }

  /* ── Main Dashboard ── */
  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">🍱 TiffinTrack</div>
          <div className="logo-sub">Student Portal</div>
        </div>
        <nav className="nav-section">
          {NAV.map(p => (
            <div key={p.id} className={`nav-item ${page === p.id ? 'active' : ''}`} onClick={() => setPage(p.id)}>
              <span className="nav-icon">{p.icon}</span>
              {p.label}
              {p.badge ? <span style={{ marginLeft: 'auto', background: 'var(--primary)', color: '#fff', borderRadius: 20, fontSize: 11, fontWeight: 700, padding: '1px 7px' }}>{p.badge}</span> : null}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-row">
            <div className="avatar">{user?.avatar || 'U'}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Student'}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.college || user?.email || ''}</div>
            </div>
          </div>
          <button className="btn btn-sm btn-full" style={{ justifyContent: 'center' }} onClick={onLogout}>Sign Out</button>
        </div>
      </aside>

      {/* Content */}
      <main className="page-wrap">
        <div className="page-inner">

          {/* ──── DISCOVER ──── */}
          {page === 'discover' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
                <div className="page-header" style={{ marginBottom: 0 }}>
                  <h1 className="page-title">Discover Tiffins</h1>
                  <p className="page-sub">Home-cooked meals near you — {filtered.length} results</p>
                </div>
                {/* Location control */}
                {editingCity ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input value={cityInput} onChange={e => setCityInput(e.target.value)} placeholder="Enter your city…"
                      style={{ width: 180 }} autoFocus
                      onKeyDown={e => { if (e.key === 'Enter' && cityInput.trim()) { loc.setManualCity(cityInput.trim()); setEditingCity(false); } if (e.key === 'Escape') setEditingCity(false); }} />
                    <button className="btn btn-primary btn-sm" onClick={() => { if (cityInput.trim()) { loc.setManualCity(cityInput.trim()); setEditingCity(false); } }}>Set</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => setEditingCity(false)}>✕</button>
                  </div>
                ) : (
                  <div className={`loc-bar ${loc.loading ? 'loc-loading' : ''}`} onClick={() => { setCityInput(loc.city || ''); setEditingCity(true); }}>
                    <span className="loc-dot" />
                    <span>{cityLabel}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-3)' }}>✏ change</span>
                  </div>
                )}
              </div>

              {/* Filters */}
              <div className="filter-bar">
                <div className="search-wrap">
                  <input className="search-input" placeholder="Search by name or area…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))} style={{ width: 140 }}>
                  <option value="all">🍽 All Types</option>
                  <option value="veg">🥦 Veg Only</option>
                  <option value="nonveg">🍗 Non-Veg</option>
                </select>
                <select value={filters.minRating} onChange={e => setFilters(f => ({ ...f, minRating: +e.target.value }))} style={{ width: 140 }}>
                  <option value="0">⭐ Any Rating</option>
                  <option value="4.4">4.4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.7">4.7+ Stars</option>
                </select>
                <select value={filters.maxPrice} onChange={e => setFilters(f => ({ ...f, maxPrice: +e.target.value }))} style={{ width: 150 }}>
                  <option value="5000">💰 Any Price</option>
                  <option value="80">Under ₹80/day</option>
                  <option value="75">Under ₹75/day</option>
                  <option value="70">Under ₹70/day</option>
                </select>
                <select value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))} style={{ width: 140 }}>
                  <option value="distance">📍 Nearest First</option>
                  <option value="rating">⭐ Top Rated</option>
                  <option value="price">💸 Lowest Price</option>
                </select>
              </div>

              {/* Compare banner */}
              {compareList.length >= 2 && (
                <div className="compare-bar">
                  <span style={{ fontSize: 14, color: 'var(--blue)', fontWeight: 600 }}>
                    {compareList.length} vendors selected — compare side by side
                  </span>
                  <button className="btn btn-sm" style={{ background: 'var(--blue)', color: '#fff', border: 'none' }} onClick={() => setShowCompare(true)}>
                    Compare Now →
                  </button>
                </div>
              )}

              {/* Vendor list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {filtered.map(v => {
                  const inCompare = !!compareList.find(c => c.id === v.id);
                  const subbed = !!subs.find(s => s.id === v.id);
                  return (
                    <div key={v.id} className="vendor-card" onClick={() => setSelectedVendor(v)}>
                      <div className="vendor-emoji">{v.img}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                          <div>
                            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 2 }}>{v.name}</h3>
                            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8 }}>📍 {v.area}, {cityLabel} &nbsp;·&nbsp; {v.distance} km away</p>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito', lineHeight: 1 }}>₹{v.price.daily}<span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 400 }}>/day</span></div>
                            <div style={{ fontSize: 12, color: 'var(--text-3)' }}>₹{v.price.monthly}/month</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 9 }}>
                          <span className={`tag tag-${v.type}`}>{v.type === 'veg' ? '🥦 Veg' : '🍗 Non-Veg'}</span>
                          {v.tags.slice(0, 2).map(t => <span key={t} className="tag tag-orange">{t}</span>)}
                          {subbed && <span className="tag tag-green">✓ Subscribed</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                          <Stars val={v.rating} />
                          <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{v.reviews} reviews</span>
                          <span style={{ fontSize: 13, color: 'var(--text-3)' }}>🕐 By {v.deliveryTime}</span>
                          <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>👥 {v.subscribers}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, justifyContent: 'center', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                        <button className="btn btn-primary btn-sm" onClick={() => subscribe(v, 'monthly')} disabled={subbed}>
                          {subbed ? '✓ Subscribed' : 'Subscribe'}
                        </button>
                        <button className="btn btn-sm" style={{ background: inCompare ? 'var(--primary-mid)' : '', borderColor: inCompare ? 'var(--primary)' : '', color: inCompare ? 'var(--primary)' : '' }} onClick={() => toggleCompare(v)}>
                          {inCompare ? '✓ Added' : '⚖ Compare'}
                        </button>
                      </div>
                    </div>
                  );
                })}
                {filtered.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-3)' }}>
                    <div style={{ fontSize: 44, marginBottom: 12 }}>🔍</div>
                    <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No tiffins found</p>
                    <p style={{ fontSize: 14 }}>Try adjusting your filters or search term.</p>
                    <button className="btn btn-sm" style={{ marginTop: 14 }} onClick={() => { setSearch(''); setFilters({ type: 'all', minRating: 0, maxPrice: 5000, sort: 'distance' }); }}>Clear All Filters</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ──── SUBSCRIPTIONS ──── */}
          {page === 'subscriptions' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">My Subscriptions</h1>
                <p className="page-sub">{subs.length} plan{subs.length !== 1 ? 's' : ''} · {subs.filter(s => s.status === 'active').length} active</p>
              </div>
              {subs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-3)' }}>
                  <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
                  <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No subscriptions yet</p>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => setPage('discover')}>Browse Tiffins →</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {subs.map(s => (
                    <div key={s.id} className="card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                        <div style={{ display: 'flex', gap: 14 }}>
                          <div style={{ fontSize: 44, lineHeight: 1 }}>{s.img}</div>
                          <div>
                            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 3 }}>{s.name}</h3>
                            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8 }}>📍 {s.area}, {cityLabel}</p>
                            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                              <span className="tag tag-orange">{s.plan} plan</span>
                              <span className={`badge ${s.status === 'active' ? 'badge-active' : 'badge-paused'}`}>{s.status}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹{s.price[s.plan]}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>per {s.plan}</div>
                        </div>
                      </div>
                      <div className="divider" />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                        <div>
                          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 2 }}>Next delivery: <strong>{s.nextDelivery}</strong></p>
                          <p style={{ fontSize: 12, color: 'var(--text-3)' }}>Today: {s.menu.today.slice(0, 3).join(', ')}…</p>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-sm" onClick={() => togglePause(s.id)}>
                            {s.status === 'active' ? '⏸ Pause' : '▶ Resume'}
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => unsubscribe(s.id)}>Cancel</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ──── ORDERS ──── */}
          {page === 'orders' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Order History</h1>
                <p className="page-sub">Your recent deliveries</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {SAMPLE_ORDERS.map(o => (
                  <div key={o.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <h3 style={{ fontSize: 15, fontWeight: 700 }}>{o.vendor}</h3>
                        <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>#{o.id} · {o.date}</p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12 }}>{o.items}</p>
                    {o.status === 'Out for Delivery' && (
                      <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '14px 16px', marginBottom: 14 }}>
                        <div className="track-wrap">
                          {['Preparing', 'Out for Delivery', 'Delivered'].map((step, i) => (
                            <React.Fragment key={step}>
                              <div className="track-step">
                                <div className="track-circle" style={{ background: i <= 1 ? 'var(--primary)' : '#e4e4e7', color: i <= 1 ? '#fff' : '#a1a1aa' }}>{i + 1}</div>
                                <div className="track-label" style={{ color: i <= 1 ? 'var(--primary)' : 'var(--text-3)', fontWeight: i <= 1 ? 600 : 400 }}>{step}</div>
                              </div>
                              {i < 2 && <div className="track-line" style={{ background: i < 1 ? 'var(--primary)' : '#e4e4e7' }} />}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 18, fontWeight: 900, fontFamily: 'Nunito' }}>₹{o.amount}</span>
                      {o.status === 'Delivered' && <button className="btn btn-sm">⭐ Rate this meal</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ──── BUDGET ──── */}
          {page === 'budget' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Budget Planner</h1>
                <p className="page-sub">Plan your monthly meal spending smartly</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Set Your Budget</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>Monthly food budget</span>
                    <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹{budget}</span>
                  </div>
                  <input type="range" min="500" max="5000" step="100" value={budget} onChange={e => setBudget(+e.target.value)} style={{ width: '100%', accentColor: 'var(--primary)', marginBottom: 6 }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-3)' }}>
                    <span>₹500</span><span>₹2,500</span><span>₹5,000</span>
                  </div>
                </div>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Cost Breakdown</h3>
                  {[['Per day (avg)', Math.round(budget / 30)], ['Per week', Math.round(budget / 4)], ['Per meal (3/day)', Math.round(budget / 90)]].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <span style={{ color: 'var(--text-2)' }}>{k}</span>
                      <span style={{ fontWeight: 800, fontFamily: 'Nunito', color: 'var(--primary)' }}>₹{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Tiffins within ₹{budget}/month</h3>
                <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16 }}>{VENDOR_DATA.filter(v => v.price.monthly <= budget).length} options found in {cityLabel}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {VENDOR_DATA.filter(v => v.price.monthly <= budget).map(v => (
                    <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: 'var(--bg)', borderRadius: 12, cursor: 'pointer', border: '1px solid var(--border)', transition: 'all 0.15s' }}
                      onClick={() => setSelectedVendor(v)}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <span style={{ fontSize: 32, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.08))' }}>{v.img}</span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>{v.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{v.area} · {v.distance} km · <Stars val={v.rating} size={11} /></div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹{v.price.monthly}<span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 400 }}>/mo</span></div>
                        <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>saves ₹{budget - v.price.monthly}</div>
                      </div>
                    </div>
                  ))}
                  {VENDOR_DATA.filter(v => v.price.monthly <= budget).length === 0 && (
                    <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '1.5rem', fontSize: 14 }}>No tiffins in your budget. Try increasing to ₹{Math.min(...VENDOR_DATA.map(v => v.price.monthly))}.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ──── PROFILE ──── */}
          {page === 'profile' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">My Profile</h1>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="card">
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 18 }}>
                    <div className="avatar avatar-lg">{user?.avatar || 'U'}</div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800 }}>{user?.name || 'Student'}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{user?.email}</div>
                      {user?.college && <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{user.college}</div>}
                    </div>
                  </div>
                  <div className="divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>📍 Detected Location</div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{cityLabel}</div>
                      {loc.error && <div style={{ fontSize: 11, color: 'var(--text-3)' }}>({loc.error})</div>}
                    </div>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => { setPage('discover'); setEditingCity(true); }}>Change</button>
                  </div>
                </div>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Activity Summary</h3>
                  {[['Active Subscriptions', subs.filter(s => s.status === 'active').length], ['Total Orders', SAMPLE_ORDERS.length + subs.length * 6], ['Reviews Given', 3], ['Cities Explored', 1], ['Budget Set', '₹' + budget + '/mo']].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <span style={{ color: 'var(--text-2)' }}>{k}</span>
                      <span style={{ fontWeight: 700 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}