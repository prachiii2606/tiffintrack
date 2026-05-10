import React, { useState } from 'react';
import { useUser } from '../context/UserContext';

const INIT_ORDERS = [
  { id: 'TT101', student: 'Rahul M.', status: 'Preparing',        time: '12:15 PM', plan: 'Daily',   amount: 80,   area: 'Deccan' },
  { id: 'TT102', student: 'Priya S.', status: 'Out for Delivery', time: '12:20 PM', plan: 'Monthly', amount: 1800, area: 'Kothrud' },
  { id: 'TT103', student: 'Aman V.',  status: 'Delivered',        time: '12:30 PM', plan: 'Weekly',  amount: 500,  area: 'Aundh' },
  { id: 'TT104', student: 'Sana K.',  status: 'Delivered',        time: '11:55 AM', plan: 'Daily',   amount: 80,   area: 'Deccan' },
];

function Stars({ val }) {
  return <span className="stars" style={{ fontSize: 14 }}>{'★'.repeat(Math.floor(val))}{'☆'.repeat(5 - Math.floor(val))}<span style={{ color: 'var(--text-3)', fontSize: 12, marginLeft: 5 }}>{val}</span></span>;
}

function StatusBadge({ status }) {
  const map = { 'Preparing': 'badge-preparing', 'Out for Delivery': 'badge-delivery', 'Delivered': 'badge-delivered' };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

export default function VendorApp({ onLogout }) {
  const { user } = useUser();
  const [page, setPage] = useState('dashboard');
  const [orders, setOrders] = useState(INIT_ORDERS);
  const [menuItems, setMenuItems] = useState(['Chapati ×4', 'Dal Tadka', 'Sabzi', 'Steamed Rice', 'Salad']);
  const [newItem, setNewItem] = useState('');
  const [pricing, setPricing] = useState({ daily: '80', weekly: '500', monthly: '1800' });
  const [replyText, setReplyText] = useState({});
  const [replies, setReplies] = useState({});

  const businessName = user?.businessName || user?.name || 'Your Kitchen';
  const ownerName    = user?.name || 'Vendor';
  const initials     = user?.avatar || 'V';

  const updateStatus = (id, status) => setOrders(o => o.map(x => x.id === id ? { ...x, status } : x));
  const addReply = (id) => { if (replyText[id]?.trim()) { setReplies(r => ({ ...r, [id]: replyText[id].trim() })); setReplyText(t => ({ ...t, [id]: '' })); } };

  const delivered = orders.filter(o => o.status === 'Delivered').length;
  const revenue   = orders.reduce((s, o) => o.status === 'Delivered' ? s + o.amount : s, 0);

  const NAV = [
    { id: 'dashboard', label: 'Dashboard',    icon: '📊' },
    { id: 'orders',    label: 'Orders',        icon: '📦', badge: orders.filter(o => o.status === 'Preparing').length || null },
    { id: 'menu',      label: 'Menu Manager',  icon: '📋' },
    { id: 'reviews',   label: 'Reviews',       icon: '⭐' },
    { id: 'profile',   label: 'Profile',       icon: '🏪' },
  ];

  const REVIEWS = [
    { id: 1, name: 'Rahul M.', rating: 5, text: 'Best tiffin in the city! Exactly like home food.', date: '2 days ago' },
    { id: 2, name: 'Priya S.', rating: 4, text: 'Consistent quality and generous portions. Love it!', date: '1 week ago' },
    { id: 3, name: 'Aman V.',  rating: 5, text: 'Love the weekly variety — never gets boring!', date: '2 weeks ago' },
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">🍱 TiffinTrack</div>
          <div className="logo-sub">Vendor Portal</div>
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
            <div className="avatar">{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{businessName}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{ownerName}</div>
            </div>
          </div>
          <button className="btn btn-sm btn-full" style={{ justifyContent: 'center' }} onClick={onLogout}>Sign Out</button>
        </div>
      </aside>

      <main className="page-wrap">
        <div className="page-inner">

          {/* ──── DASHBOARD ──── */}
          {page === 'dashboard' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-sub">Welcome back, {ownerName}! Here's your overview.</p>
              </div>
              <div className="stat-grid">
                {[
                  { icon: '📦', label: 'Total Orders', value: '147', sub: 'this month' },
                  { icon: '👥', label: 'Subscribers',  value: '89',  sub: 'active students' },
                  { icon: '💰', label: "Today's Revenue", value: `₹${revenue + 6460}`, sub: `${orders.length} deliveries` },
                  { icon: '⭐', label: 'Avg Rating',   value: '4.8', sub: '134 reviews' },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <span className="stat-icon">{s.icon}</span>
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-value">{s.value}</div>
                    <div className="stat-sub">{s.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Today's Orders</h3>
                  {orders.map(o => (
                    <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{o.student}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{o.plan} · {o.area} · {o.time}</div>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Revenue Breakdown</h3>
                  {[['Daily plans', 800, '10 orders'], ['Weekly plans', 2000, '4 plans'], ['Monthly plans', 4320, '2 plans']].map(([k, v, sub]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{k}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{sub}</div>
                      </div>
                      <span style={{ fontSize: 16, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹{v.toLocaleString()}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', marginTop: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>Total Today</span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹7,120</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ──── ORDERS ──── */}
          {page === 'orders' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Order Management</h1>
                <p className="page-sub">{orders.filter(o => o.status !== 'Delivered').length} pending · {delivered} delivered today</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {orders.map(o => (
                  <div key={o.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <h3 style={{ fontSize: 15, fontWeight: 700 }}>{o.student}</h3>
                        <p style={{ fontSize: 13, color: 'var(--text-3)' }}>#{o.id} · {o.plan} plan · {o.area} · {o.time}</p>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--primary)', fontFamily: 'Nunito' }}>₹{o.amount}</span>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                    <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                      {o.status === 'Preparing' && <button className="btn btn-primary btn-sm" onClick={() => updateStatus(o.id, 'Out for Delivery')}>🛵 Mark Out for Delivery</button>}
                      {o.status === 'Out for Delivery' && <button className="btn btn-primary btn-sm" onClick={() => updateStatus(o.id, 'Delivered')}>✓ Mark as Delivered</button>}
                      {o.status === 'Delivered' && <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 700 }}>✓ Delivery completed</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ──── MENU ──── */}
          {page === 'menu' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Menu Manager</h1>
                <p className="page-sub">Update today's menu and subscription pricing</p>
              </div>
              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Today's Menu  <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 400 }}>({menuItems.length} items)</span></h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                  {menuItems.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 14px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>🍽 {item}</span>
                      <button className="btn btn-xs btn-danger" onClick={() => setMenuItems(m => m.filter((_, j) => j !== i))}>Remove</button>
                    </div>
                  ))}
                  {menuItems.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '1rem', fontSize: 14 }}>No items yet. Add your first item below.</p>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input placeholder="e.g. Chapati ×4, Paneer Sabzi, Dal…" value={newItem} onChange={e => setNewItem(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && newItem.trim()) { setMenuItems(m => [...m, newItem.trim()]); setNewItem(''); } }} />
                  <button className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={() => { if (newItem.trim()) { setMenuItems(m => [...m, newItem.trim()]); setNewItem(''); } }}>+ Add Item</button>
                </div>
              </div>
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Subscription Pricing</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  {[['Daily Rate', 'daily', 'per day'], ['Weekly Rate', 'weekly', 'per week'], ['Monthly Rate', 'monthly', 'per month']].map(([label, key, unit]) => (
                    <div key={key} className="input-group">
                      <label>{label} <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>({unit})</span></label>
                      <div className="input-icon-wrap">
                        <span className="icon" style={{ fontWeight: 700, color: 'var(--text-2)', fontSize: 15 }}>₹</span>
                        <input type="number" value={pricing[key]} onChange={e => setPricing(p => ({ ...p, [key]: e.target.value }))} style={{ paddingLeft: 30 }} />
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => alert('Pricing saved!')}>Save Pricing</button>
              </div>
            </div>
          )}

          {/* ──── REVIEWS ──── */}
          {page === 'reviews' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Customer Reviews</h1>
                <p className="page-sub">See what students think about your food</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
                {[['😋 Taste', 4.8], ['🧼 Hygiene', 4.9], ['🍽 Quantity', 4.7]].map(([k, v]) => (
                  <div key={k} className="stat-card" style={{ textAlign: 'center' }}>
                    <div className="stat-label">{k}</div>
                    <div className="stat-value" style={{ color: 'var(--primary)' }}>{v}</div>
                    <Stars val={v} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {REVIEWS.map(r => (
                  <div key={r.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>{r.name[0]}</div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>{r.name}</div>
                          <Stars val={r.rating} />
                        </div>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{r.date}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12, marginLeft: 44 }}>{r.text}</p>
                    <div style={{ marginLeft: 44 }}>
                      {replies[r.id] ? (
                        <div style={{ background: 'var(--primary-light)', padding: '10px 14px', borderRadius: 8, borderLeft: '3px solid var(--primary)', fontSize: 13 }}>
                          <strong>Your reply:</strong> {replies[r.id]}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input placeholder="Write a reply to this review…" value={replyText[r.id] || ''} onChange={e => setReplyText(t => ({ ...t, [r.id]: e.target.value }))}
                            onKeyDown={e => e.key === 'Enter' && addReply(r.id)} />
                          <button className="btn btn-primary btn-sm" onClick={() => addReply(r.id)}>Reply</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ──── PROFILE ──── */}
          {page === 'profile' && (
            <div>
              <div className="page-header">
                <h1 className="page-title">Vendor Profile</h1>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="card">
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 18 }}>
                    <div style={{ fontSize: 56, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}>🍱</div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800 }}>{businessName}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 4 }}>by {ownerName}</div>
                      <Stars val={4.8} />
                    </div>
                  </div>
                  <div className="divider" />
                  {[['📧 Email', user?.email || 'vendor@email.com'], ['📞 Phone', '+91 9876543210'], ['📍 Location', 'Detected automatically'], ['🛵 Delivery Radius', '3 km'], ['🥦 Type', 'Pure Veg']].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>{k}</span>
                      <span style={{ fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Business Stats</h3>
                  {[['Member Since', 'Jan 2024'], ['Total Earnings', '₹1,24,320'], ['Total Deliveries', '893'], ['Active Subscribers', '89'], ['Repeat Customer Rate', '76%'], ['Avg Rating', '4.8 / 5.0']].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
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
    </div>
  );
}