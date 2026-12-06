import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Aperture, BarChart3,
  CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Download, Ellipsis, Eye, EyeOff, FileImage, Filter, Heart,
  Image, Instagram, LayoutDashboard, Link2, LoaderCircle, LockKeyhole,
  LogOut, Mail, Menu, MessageCircle, MoreHorizontal, Plus, QrCode, Search, Settings,
  ShieldCheck, Sparkles, Upload, Users, Video, X, Zap,
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || '/api';
const heroImage = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=88';
const portfolio = [
  { title: 'The beginning', type: 'Weddings', image: 'photo-1519741497674-611481863552', className: 'tile-tall' },
  { title: 'A golden hour', type: 'Pre-wedding', image: 'photo-1532712938310-34cb3982ef74', className: '' },
  { title: 'Little celebrations', type: 'Birthdays', image: 'photo-1464366400600-7168b8af9bc3', className: '' },
  { title: 'Always, together', type: 'Engagements', image: 'photo-1523438885200-e635ba2c371e', className: 'tile-wide' },
  { title: 'The in-between', type: 'Weddings', image: 'photo-1537633552985-df8429e8048b', className: '' },
];
const imageUrl = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

function Brand({ compact = false }) {
  return <a className={`brand ${compact ? 'brand-compact' : ''}`} href="/" aria-label="AR Captures home">
    <span className="brand-mark"><Aperture size={23} strokeWidth={1.6} /></span>
    <span className="brand-type"><strong>AR</strong><span>CAPTURES</span></span>
  </a>;
}

function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}

function Landing({ onAdmin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [enquiry, setEnquiry] = useState({ name: '', email: '', eventType: 'Wedding', eventDate: '', message: '' });
  const [sending, setSending] = useState(false);
  const submitEnquiry = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const response = await fetch(`${API}/enquiries`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enquiry),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your enquiry.');
      setToast('Thank you — your enquiry is on its way.');
      setEnquiry({ name: '', email: '', eventType: 'Wedding', eventDate: '', message: '' });
    } catch (error) {
      setToast(error.message);
    } finally {
      setSending(false);
      window.setTimeout(() => setToast(''), 4500);
    }
  };

  return <main className="landing">
    <header className="site-header">
      <div className="nav-shell"><Brand />
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
          <a href="#studio" onClick={() => setMenuOpen(false)}>Our studio</a><a href="#work" onClick={() => setMenuOpen(false)}>Selected work</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
        <button className="nav-client" onClick={() => { window.location.hash = 'find-photos'; setMenuOpen(false); }}>Find your photos <ArrowUpRight size={14} /></button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-photo" style={{ backgroundImage: `url("${heroImage}")` }} />
      <div className="hero-vignette" />
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-line" /> A PHOTOGRAPHY STUDIO FOR THE FEELING</div>
        <h1>Every Moment<br />Deserves to Be <em>Captured.</em></h1>
        <p>Preserving your precious memories with creativity, passion, and technology.</p>
        <div className="hero-actions"><a className="button button-primary" href="#work">Explore our work <ArrowRight size={16} /></a><button className="button button-glass" onClick={() => { window.location.hash = 'find-photos'; }}>View event photos <Image size={16} /></button></div>
        <div className="hero-note"><span className="live-dot" /> ENQUIRE TO CHECK YOUR DATE <span className="hero-note-line" /></div>
      </div>
      <div className="hero-caption"><span>01 — 05</span><span>LOVE, IN ITS NATURAL ELEMENT</span><span>WHEREVER YOUR STORY TAKES US</span></div>
      <a className="scroll-cue" href="#studio"><ArrowDown size={16} /> SCROLL TO FEEL</a>
      <div className="hero-stamp"><Aperture size={17} /> <span>PHOTO<br /><b>STUDIO</b></span></div>
    </section>

    <section className="intro-section section-wrap" id="studio">
      <div className="intro-overline"><span>01 / THE STUDIO</span><span className="hairline" /><span>MADE TO BE REMEMBERED</span></div>
      <div className="intro-grid">
        <div><h2>We don't just take<br />pictures. We <em>keep</em><br />the feeling.</h2></div>
        <div className="intro-copy"><p className="large-copy">The happy tears. The hands held a little tighter. The beautiful, unplanned in-between.</p><p>We’re a close-knit team of photographers and filmmakers who believe the best images don’t feel posed — they feel like you. Thoughtful, intentional, and made to live with long after the day is done.</p><a className="text-link" href="#contact">A little more about us <ArrowRight size={15} /></a></div>
      </div>
      <div className="stats-row"><div><strong>One</strong><span>STORY AT A TIME</span></div><div><strong>Made</strong><span>WITH INTENTION</span></div><div><strong>Yours</strong><span>IN EVERY FRAME</span></div><div className="stats-note">Small team. Big feelings.<br />Always personal.</div></div>
    </section>

    <section className="work-section" id="work">
      <div className="section-wrap">
        <div className="section-heading"><div><div className="eyebrow dark-eyebrow"><span className="eyebrow-line" /> 02 / STUDIO VISUAL PREVIEW</div><h2>Stories, <em>in stills.</em></h2></div><a className="text-link" href="#contact">Let’s make yours <ArrowUpRight size={16} /></a></div>
        <div className="portfolio-grid">{portfolio.map((item, index) => <article className={`portfolio-tile ${item.className}`} key={item.title}>
          <img src={imageUrl(item.image, 1150)} alt={`${item.type} photography by AR Captures`} loading={index > 1 ? 'lazy' : 'eager'} />
          <div className="tile-gradient" /><div className="tile-info"><span>{item.type} · STUDIO PREVIEW</span><h3>{item.title}</h3></div><span className="tile-index">0{index + 1}</span>
          <button className="tile-arrow" aria-label={`View ${item.title}`} onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}><ArrowUpRight size={18} /></button>
        </article>)}</div>
        <div className="work-foot"><span>PREVIEW IMAGERY · REPLACE WITH COMMISSIONED WORK BEFORE LAUNCH.</span><span>MORE MEMORIES, ALWAYS IN THE MAKING&nbsp; <ArrowRight size={14} /></span></div>
      </div>
    </section>

    <section className="services-section section-wrap" id="services">
      <div className="services-top"><div><div className="eyebrow"><span className="eyebrow-line" /> 03 / WHAT WE DO</div><h2>For the days<br />you’ll <em>talk about.</em></h2></div><p>We show up, blend in, and make something that feels like being there all over again.</p></div>
      <div className="services-list">
        {[['01', 'Wedding photography', 'The big day, the little moments. Full-day storytelling that’s unmistakably yours.', 'PHOTOGRAPHY'], ['02', 'Films & moving pictures', 'Honest, cinematic films with the voices, happy chaos, and dance-floor energy intact.', 'CINEMATOGRAPHY'], ['03', 'Engagement & pre-wedding', 'A little time together, somewhere beautiful. No scripts, no stiff posing.', 'PORTRAITS'], ['04', 'Celebrations & events', 'Birthdays, intimate gatherings, and all the milestones worth keeping.', 'EVENTS']].map(([n, title, copy, tag]) => <article className="service-row" key={n}><span className="service-number">{n}</span><div className="service-title"><h3>{title}</h3><span>{tag}</span></div><p>{copy}</p><ArrowUpRight className="service-arrow" size={20} /></article>)}
      </div>
    </section>

    <section className="quote-section">
      <div className="quote-backdrop" />
      <div className="quote-inner"><span className="quote-mark">“</span><blockquote>They gave us our day back.<br />Every time we look at these, <em>we’re there.</em></blockquote><div className="quote-byline"><div className="sample-note-mark"><Aperture size={16} /></div><div><strong>Sample testimonial</strong><span>REPLACE WITH A CLIENT-APPROVED REVIEW</span></div></div></div>
      <div className="quote-side">SAMPLE COPY · PREVIEW ONLY</div>
    </section>

    <section className="find-section section-wrap" id="find-photos">
      <div className="find-graphic"><div className="find-sparkle"><Sparkles size={18} /></div><div className="photo-stack"><img src={imageUrl('photo-1519741497674-611481863552', 500)} alt="A wedding memory" /><img src={imageUrl('photo-1537633552985-df8429e8048b', 500)} alt="A wedding memory" /><div className="face-scan"><span /><i /><i /><i /><i /></div><div className="scan-chip"><Sparkles size={13} /> YOUR MOMENT, FOUND</div></div></div>
      <div className="find-copy"><div className="eyebrow"><span className="eyebrow-line" /> YOUR PHOTOS, YOUR WAY</div><h2>Find yourself<br />in the <em>moment.</em></h2><p>Got an event QR code? Find every photo you’re in, privately and in seconds. No account needed — just a selfie and your permission.</p><button className="button button-primary" onClick={() => document.getElementById('event-code')?.focus()}>Find my event photos <ArrowRight size={16} /></button>
        <div className="event-lookup"><label htmlFor="event-code">HAVE AN EVENT LINK?</label><div><input id="event-code" placeholder="Paste your event link or code" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.value.trim() && (window.location.href = e.currentTarget.value.trim().startsWith('http') ? e.currentTarget.value.trim() : `/events/${e.currentTarget.value.trim()}`)} /><button aria-label="Open event" onClick={() => { const val = document.getElementById('event-code')?.value.trim(); if (val) window.location.href = val.startsWith('http') ? val : `/events/${val}`; }}><ArrowRight size={16} /></button></div></div>
      </div>
    </section>

    <section className="contact-section" id="contact"><div className="section-wrap contact-wrap">
      <div className="contact-heading"><div className="eyebrow"><span className="eyebrow-line" /> 04 / THE FIRST STEP</div><h2>Tell us what<br />you’re <em>dreaming of.</em></h2><p>We take on a limited number of stories each year to keep every one personal. Tell us a little about yours.</p><a href="mailto:hello@arcaptures.studio" className="contact-email"><Mail size={15} /> hello@arcaptures.studio</a></div>
      <form className="enquiry-form" onSubmit={submitEnquiry}>
        <div className="form-pair"><label>Your name<input value={enquiry.name} onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })} required placeholder="What should we call you?" /></label><label>Your email<input type="email" value={enquiry.email} onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })} required placeholder="So we can write back" /></label></div>
        <div className="form-pair"><label>What are we celebrating?<select value={enquiry.eventType} onChange={(e) => setEnquiry({ ...enquiry, eventType: e.target.value })}>{['Wedding', 'Engagement', 'Pre-wedding', 'Birthday', 'Event', 'Other'].map((type) => <option key={type}>{type}</option>)}</select></label><label>When is the day?<input type="date" value={enquiry.eventDate} onChange={(e) => setEnquiry({ ...enquiry, eventDate: e.target.value })} /></label></div>
        <label>A little about it<textarea rows="3" value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} placeholder="The place, the feeling, anything you’d like us to know..." /></label>
        <div className="form-submit"><span>NO PRESSURE. JUST A CONVERSATION.</span><Button disabled={sending}>{sending ? 'Sending…' : 'Send your note'} <ArrowRight size={15} /></Button></div>
      </form>
    </div></section>

    <footer className="site-footer"><div className="section-wrap footer-main"><div><Brand /><p>Photographs for the way it felt.</p></div><div className="footer-details"><span>FIND US AROUND THE INTERNET</span><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram <Instagram size={15} /></a><a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest <ArrowUpRight size={15} /></a></div><div className="footer-details"><span>HERE WHEN YOU NEED US</span><a href="mailto:hello@arcaptures.studio">hello@arcaptures.studio <ArrowUpRight size={15} /></a><button onClick={onAdmin} className="admin-entry">Studio team <LockKeyhole size={13} /></button></div></div><div className="section-wrap footer-bottom"><span>© 2026 AR CAPTURES STUDIO</span><span>MADE WITH CARE, KEPT FOREVER</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>BACK TO THE TOP ↑</button></div></footer>
    {toast && <div className="toast"><Check size={16} />{toast}</div>}
  </main>;
}

function Login({ onLogin, onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to sign in.');
      onLogin(data.token);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  return <main className="login-screen"><div className="login-photo" style={{ backgroundImage: `url("${heroImage}")` }} /><div className="login-content"><button className="login-back" onClick={onClose}><ArrowLeft size={15} /> BACK TO SITE</button><div className="login-card"><Brand /><div className="login-kicker">STUDIO ACCESS · PRIVATE</div><h1>Good to have<br />you <em>back.</em></h1><p>Sign in to your studio workspace.</p><form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required placeholder="you@arcaptures.studio" /></label><label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required placeholder="Your password" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>{error && <div className="form-error">{error}</div>}<Button disabled={loading}>{loading ? 'Signing in…' : 'Sign in to studio'} <ArrowRight size={16} /></Button></form><div className="login-security"><ShieldCheck size={15} /> PRIVATE STUDIO ACCESS — NO PUBLIC SIGN-UP</div></div><div className="login-footer">AR CAPTURES · PRIVATE STUDIO</div></div></main>;
}

function apiFetch(path, token, options = {}) {
  return fetch(`${API}${path}`, { ...options, headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` } });
}

function Admin({ token, onLogout }) {
  const [section, setSection] = useState('Dashboard');
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [filter, setFilter] = useState('');
  const refresh = async () => {
    setLoading(true);
    try {
      const [dashResponse, eventResponse, enquiryResponse] = await Promise.all([
        apiFetch('/admin/dashboard', token), apiFetch('/events', token), apiFetch('/admin/enquiries', token),
      ]);
      if ([dashResponse, eventResponse, enquiryResponse].some((response) => response.status === 401)) return onLogout();
      const [dash, eventData, enquiryData] = await Promise.all([dashResponse.json(), eventResponse.json(), enquiryResponse.json()]);
      setStats(dash); setEvents(eventData.events || []); setEnquiries(enquiryData.enquiries || []);
    } catch (error) { notify(error.message); } finally { setLoading(false); }
  };
  const notify = (text) => { setNotice(text); window.setTimeout(() => setNotice(''), 3500); };
  useEffect(() => { refresh(); }, []);
  const filteredEvents = events.filter((event) => `${event.name} ${event.event_type}`.toLowerCase().includes(filter.toLowerCase()));
  const nav = [
    { title: 'WORKSPACE', items: [['Dashboard', LayoutDashboard], ['Events', CalendarDays], ['Photo uploads', FileImage]] },
    { title: 'STUDIO', items: [['Customers', Users], ['QR Code Management', QrCode], ['Analytics', BarChart3], ['Settings', Settings]] },
  ];
  return <main className="admin-shell"><aside className="sidebar">
    <Brand compact />
    <div className="sidebar-label">YOUR STUDIO</div>
    {nav.map((group) => <div className="nav-group" key={group.title}><span className="sidebar-group-label">{group.title}</span>{group.items.map(([label, Icon]) => <button key={label} onClick={() => setSection(label)} className={`side-link ${section === label ? 'side-active' : ''}`}><Icon size={17} /><span>{label}</span>{label === 'Events' && <b>{events.length}</b>}</button>)}</div>)}
    <button className="create-event-side" onClick={() => setModal('event')}><Plus size={16} /> Create an event</button>
    <div className="sidebar-bottom"><div className="admin-avatar">AR</div><div className="admin-user"><strong>Studio admin</strong><span>AR CAPTURES</span></div><button onClick={onLogout} aria-label="Log out"><LogOut size={17} /></button></div>
  </aside>
  <section className="admin-main">
    <header className="admin-topbar"><div className="admin-breadcrumb">YOUR STUDIO <span>/</span> <b>{section.toUpperCase()}</b></div><div className="topbar-actions"><span className="topbar-date"><span className="live-dot" /> YOUR WORKSPACE IS PRIVATE</span><button onClick={() => setModal('event')} className="button button-small"><Plus size={15} /> New event</button></div></header>
    <div className="admin-content">
      {loading && !stats ? <div className="loading-state"><LoaderCircle className="spin" /> Preparing your studio…</div> : <>
        <div className="dashboard-welcome"><div><div className="eyebrow"><span className="eyebrow-line" /> {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}</div><h1>{section === 'Dashboard' ? <>A little space<br />for <em>big memories.</em></> : section}</h1><p>{section === 'Dashboard' ? 'Your studio at a glance. Everything you make, all in one place.' : `A considered view of your ${section.toLowerCase()}, all in one place.`}</p></div><div className="welcome-stamp"><Aperture size={24} /><span>STORIES<br /><b>MATTER.</b></span></div></div>
        {section === 'Dashboard' && <>
          <div className="metric-grid">{[['TOTAL EVENTS', stats?.totalEvents || 0, CalendarDays, 'In your studio'], ['PHOTOGRAPHS', stats?.totalPhotos || 0, Image, 'Across all events'], ['CUSTOMERS', stats?.totalCustomers || 0, Users, 'Enquiries received'], ['DOWNLOADS', stats?.totalDownloads || 0, Download, 'Photos downloaded']].map(([label, value, Icon, note]) => <article className="metric-card" key={label}><div className="metric-label">{label}<span><Icon size={16} /></span></div><strong>{Number(value).toLocaleString()}</strong><small>{note}</small></article>)}</div>
          <div className="dash-columns"><section className="panel recent-events"><div className="panel-heading"><div><span className="panel-eyebrow">KEEPING IT ALL TOGETHER</span><h2>Recent events</h2></div><button className="panel-link" onClick={() => setSection('Events')}>All events <ArrowRight size={14} /></button></div>{events.slice(0, 4).map((event) => <EventRow key={event.id} event={event} onClick={() => { setSelectedEvent(event.id); setSection('Photo uploads'); }} />)}{!events.length && <Empty text="Your first event is waiting to happen." action="Create an event" onClick={() => setModal('event')} />}</section><section className="panel storage-panel"><div className="panel-heading"><div><span className="panel-eyebrow">THE DIGITAL DARKROOM</span><h2>Storage</h2></div><div className="storage-icon"><Image size={17} /></div></div><div className="storage-total"><strong>{formatBytes(stats?.storageBytes || 0)}</strong><span>UPLOADED SO FAR</span></div><div className="storage-track"><i style={{ width: `${Math.min(100, (stats?.storageBytes || 0) / (20 * 1024 * 1024 * 1024) * 100)}%` }} /></div><div className="storage-foot"><span>LOCAL SERVER STORAGE</span><span>Capacity depends on your host</span></div><div className="storage-note"><ShieldCheck size={15} /><span>Your full-resolution photographs stay on your server and are delivered privately.</span></div><button className="storage-upload" onClick={() => { setSection('Photo uploads'); setSelectedEvent(events[0]?.id || ''); }}>Upload photographs <ArrowUpRight size={15} /></button></section></div>
          <section className="panel quick-panel"><div className="panel-heading"><div><span className="panel-eyebrow">A GOOD PLACE TO START</span><h2>Quick actions</h2></div></div><div className="quick-actions"><button onClick={() => setModal('event')}><span><Plus size={18} /></span><strong>Create an event</strong><small>Give the next story a home</small><ArrowUpRight size={15} /></button><button onClick={() => { setSection('Photo uploads'); setSelectedEvent(events[0]?.id || ''); }}><span><Upload size={18} /></span><strong>Upload photographs</strong><small>Add the moments worth keeping</small><ArrowUpRight size={15} /></button><button onClick={() => setSection('Events')}><span><Zap size={18} /></span><strong>Manage QR codes</strong><small>Share event galleries with guests</small><ArrowUpRight size={15} /></button></div></section>
          <section className="panel recent-uploads"><div className="panel-heading"><div><span className="panel-eyebrow">JUST ADDED TO THE COLLECTION</span><h2>Recent uploads</h2></div><button className="panel-link" onClick={() => setSection('Photo uploads')}>Browse photos <ArrowRight size={14} /></button></div>{stats?.recentUploads?.length ? stats.recentUploads.map((photo) => <button className="recent-upload-row" key={photo.id} onClick={() => { setSelectedEvent(photo.event_id); setSection('Photo uploads'); }}><span className="recent-upload-icon"><Image size={15} /></span><span><strong>{photo.original_name}</strong><small>{photo.event_name}</small></span><time>{new Date(photo.created_at).toLocaleDateString()}</time><ArrowRight size={14} /></button>) : <Empty text="Uploaded photographs will appear here." />}</section>
          <div className="dashboard-signoff"><span>MADE WITH CARE, KEPT FOREVER.</span><Aperture size={17} /><span>AR CAPTURES · STUDIO</span></div>
        </>}
        {section === 'Events' && <div className="panel table-panel"><div className="panel-heading"><div><span className="panel-eyebrow">YOUR STORIES, ALL IN ONE PLACE</span><h2>All events <span className="count-pill">{events.length}</span></h2></div><button className="button button-small" onClick={() => setModal('event')}><Plus size={15} /> Create event</button></div><div className="table-toolbar"><label className="search-field"><Search size={16} /><input placeholder="Find an event…" value={filter} onChange={(e) => setFilter(e.target.value)} /></label><span><Filter size={14} /> {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}</span></div><div className="events-list">{filteredEvents.map((event) => <EventRow key={event.id} event={event} onClick={() => { setSelectedEvent(event.id); setSection('Photo uploads'); }} actions={<EventActions event={event} token={token} refresh={refresh} notify={notify} onEdit={() => { setSelectedEvent(event.id); setModal('edit-event'); }} />} />)}{!filteredEvents.length && <Empty text={filter ? 'No events match that search.' : 'Your first event is waiting to happen.'} action={!filter ? 'Create an event' : undefined} onClick={() => setModal('event')} />}</div></div>}
        {section === 'QR Code Management' && <QrManager events={events} notify={notify} />}
        {section === 'Photo uploads' && <UploadPanel events={events} initialEvent={selectedEvent} token={token} onUploaded={refresh} notify={notify} />}
        {section === 'Customers' && <div className="panel table-panel"><div className="panel-heading"><div><span className="panel-eyebrow">A NOTE FROM SOMEONE NEW</span><h2>Customer enquiries <span className="count-pill">{enquiries.length}</span></h2></div></div>{enquiries.length ? <div className="enquiry-list">{enquiries.map((item) => <article key={item.id}><div className="customer-initial">{item.name.slice(0, 1).toUpperCase()}</div><div className="enquiry-person"><strong>{item.name}</strong><a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></div><span className="enquiry-type">{item.event_type}</span><span className="enquiry-date">{item.event_date ? new Date(`${item.event_date}T00:00:00`).toLocaleDateString() : 'Date to be decided'}</span><p>{item.message || 'No note included.'}</p></article>)}</div> : <Empty text="New enquiries will find their way here." />}</div>}
        {section === 'Analytics' && <div className="metric-grid analytics-grid">{[['TOTAL EVENTS', stats?.totalEvents || 0, CalendarDays, 'Events created'], ['PHOTOGRAPHS', stats?.totalPhotos || 0, Image, 'Securely uploaded'], ['CUSTOMERS', stats?.totalCustomers || 0, Users, 'People who reached out'], ['DOWNLOADS', stats?.totalDownloads || 0, Download, 'Individual and bulk downloads']].map(([label, value, Icon, note]) => <article className="metric-card" key={label}><div className="metric-label">{label}<span><Icon size={16} /></span></div><strong>{Number(value).toLocaleString()}</strong><small>{note}</small></article>)}</div>}
        {section === 'Settings' && <div className="panel settings-panel"><div className="panel-heading"><div><span className="panel-eyebrow">BUILT FOR YOUR STUDIO</span><h2>Studio settings</h2></div></div><div className="setting-row"><div><strong>Private image delivery</strong><p>Original photographs and matched galleries are delivered through protected, short-lived access links.</p></div><ShieldCheck size={20} /></div><div className="setting-row"><div><strong>Face search similarity</strong><p>Matches use the server-configured similarity threshold. Adjust <code>FACE_MATCH_THRESHOLD</code> in your environment to tune precision.</p></div><Sparkles size={20} /></div><div className="setting-row"><div><strong>Face recognition service</strong><p>DeepFace / FaceNet512. Face embeddings are created when photos are uploaded; guest selfie searches run only after consent. Use face search only for events where you have secured all required participant permissions.</p></div><CircleHelp size={20} /></div><div className="settings-note"><LockKeyhole size={15} />Admin accounts are created from the server CLI only. Public registration is disabled.</div></div>}
      </>}
    </div>
  </section>
  {modal && <EventModal mode={modal} event={events.find((item) => item.id === selectedEvent)} token={token} onClose={() => setModal('')} onSaved={() => { setModal(''); refresh(); notify(modal === 'edit-event' ? 'Event updated.' : 'Your event is ready.'); }} />}
  {notice && <div className="toast"><Check size={16} />{notice}</div>}
  </main>;
}

function EventRow({ event, onClick, actions }) {
  return <article className="event-row"><button className="event-row-main" onClick={onClick}><div className="event-icon"><CalendarDays size={18} /></div><div className="event-row-title"><strong>{event.name}</strong><span>{event.event_type} · {formatDate(event.event_date)}</span></div><span className={`event-status ${event.active ? 'status-live' : 'status-paused'}`}><i />{event.active ? 'ACTIVE' : 'PAUSED'}</span><span className="event-photo-count">{Number(event.photo_count || 0).toLocaleString()} <Image size={14} /></span><ArrowRight size={15} className="event-row-arrow" /></button>{actions}</article>;
}
function EventActions({ event, token, refresh, notify, onEdit }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close);
  }, []);
  const toggle = async () => {
    if (!window.confirm(`${event.active ? 'Pause' : 'Activate'} “${event.name}”?`)) return;
    const response = await apiFetch(`/events/${event.id}`, token, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !event.active }) });
    if (!response.ok) return notify('Could not update this event.');
    notify(event.active ? 'Event paused.' : 'Event activated.'); refresh();
  };
  const remove = async () => {
    if (!window.confirm(`Permanently delete “${event.name}” and all its photographs? This cannot be undone.`)) return;
    const response = await apiFetch(`/events/${event.id}`, token, { method: 'DELETE' });
    if (!response.ok) return notify('Could not delete this event.');
    notify('Event and its photographs deleted.'); refresh();
  };
  const openQr = async () => {
    const win = window.open('about:blank', '_blank');
    if (!win) return notify('Allow pop-ups to open and print the event QR code.');
    win.opener = null;
    const target = `${window.location.origin}/events/${event.slug}`;
    const dataUrl = await QRCode.toDataURL(target, { width: 900, margin: 2, color: { dark: '#15121F', light: '#ffffff' } });
    win.document.write(`<html><head><title>AR CAPTURES · ${escapeHtml(event.name)} QR</title><style>body{font-family:Arial,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#15121f}main{text-align:center}img{width:360px}button{padding:14px 28px;background:#8b5cf6;color:white;border:0;border-radius:4px;cursor:pointer}@media print{button{display:none}}</style></head><body><main><img src="${dataUrl}" alt="Event QR code"/><h1>${escapeHtml(event.name)}</h1><p>Scan to find your event photos</p><button onclick="window.print()">Download / print QR</button></main></body></html>`);
    win.document.close();
  };
  return <div className="event-actions" ref={menuRef}><button aria-label="Event options" onClick={() => setOpen(!open)}><MoreHorizontal size={18} /></button>{open && <div className="event-menu"><button onClick={() => { setOpen(false); onEdit(); }}>Edit event</button><button onClick={() => { setOpen(false); openQr(); }}>View / print QR</button><button onClick={() => { setOpen(false); toggle(); }}>{event.active ? 'Pause event' : 'Activate event'}</button><button className="danger-text" onClick={() => { setOpen(false); remove(); }}>Delete event</button></div>}</div>;
}
function EventModal({ mode, event, token, onClose, onSaved }) {
  const [form, setForm] = useState({ name: event?.name || '', eventDate: event?.event_date?.slice(0, 10) || '', eventType: event?.event_type || 'Wedding', description: event?.description || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const editing = mode === 'edit-event';
      const response = await apiFetch(editing ? `/events/${event.id}` : '/events', token, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save your event.');
      onSaved();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  };
  useEffect(() => { const handle = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', handle); return () => document.removeEventListener('keydown', handle); }, []);
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="modal-card"><button className="modal-close" onClick={onClose}><X size={18} /></button><div className="eyebrow"><span className="eyebrow-line" /> {mode === 'edit-event' ? 'UPDATE THE DETAILS' : 'GIVE THIS STORY A HOME'}</div><h2>{mode === 'edit-event' ? <>A few details,<br /><em>refined.</em></> : <>A new story<br /><em>begins here.</em></>}</h2><p>Every event gets its own private gallery and guest QR code.</p><form onSubmit={submit}><label>Event name<input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ananya & Rohan’s wedding" maxLength="120" /></label><div className="form-pair"><label>Event date<input type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></label><label>Celebration<select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })}>{['Wedding', 'Engagement', 'Pre-wedding', 'Birthday', 'Event', 'Other'].map((type) => <option key={type}>{type}</option>)}</select></label></div><label>A little context <span className="optional-label">OPTIONAL</span><textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Anything worth remembering about the day..." /></label>{error && <div className="form-error">{error}</div>}<div className="modal-foot"><span><ShieldCheck size={15} /> Private guest access</span><Button disabled={saving}>{saving ? 'Saving…' : mode === 'edit-event' ? 'Save changes' : 'Create event'} <ArrowRight size={15} /></Button></div></form></section></div>;
}
function UploadPanel({ events, initialEvent, token, onUploaded, notify }) {
  const [eventId, setEventId] = useState(initialEvent || events[0]?.id || '');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadErrors, setUploadErrors] = useState([]);
  const [libraryVersion, setLibraryVersion] = useState(0);
  const inputRef = useRef(null);
  const upload = async () => {
    if (!files.length || !eventId) return;
    setUploading(true); setProgress(0); setError(''); setUploadErrors([]);
    const data = new FormData(); files.forEach((file) => data.append('photos', file));
    try {
      await new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open('POST', `${API}/events/${eventId}/photos`);
        request.setRequestHeader('Authorization', `Bearer ${token}`);
        request.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round(e.loaded / e.total * 94));
        request.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'));
        request.onload = () => {
          let result; try { result = JSON.parse(request.responseText); } catch { result = {}; }
          if (request.status < 200 || request.status >= 300) {
            if (result.errors?.length) {
              setUploadErrors(result.errors);
              setError('No photographs were uploaded. See the image-specific errors below.');
              return resolve();
            }
            return reject(new Error(result.error || 'Upload could not be completed.'));
          }
          setProgress(100);
          if (result.errors?.length) {
            setUploadErrors(result.errors);
            notify(`${result.uploaded} uploaded; ${result.errors.length} could not be indexed.`);
          }
          else notify(`${result.uploaded} photographs uploaded and indexed.`);
          setFiles([]); setLibraryVersion((version) => version + 1); onUploaded(); resolve();
        };
        request.send(data);
      });
    } catch (err) { setError(err.message); } finally { setUploading(false); }
  };
  if (!events.length) return <div className="panel upload-empty"><div className="upload-empty-icon"><Image size={26} /></div><h2>First, create an event.</h2><p>Every photograph belongs to a private event gallery.</p></div>;
  return <div className="upload-page"><div className="upload-layout"><section className="panel uploader"><div className="panel-heading"><div><span className="panel-eyebrow">ADD THE MOMENTS WORTH KEEPING</span><h2>Photo uploads</h2></div><Upload size={19} className="upload-heading-icon" /></div>
    <label className="upload-event-label">ADD TO EVENT<select value={eventId} onChange={(e) => setEventId(e.target.value)}>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label>
    <button className={`drop-zone ${files.length ? 'drop-ready' : ''}`} onClick={() => inputRef.current?.click()} onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-active'); }} onDragLeave={(e) => e.currentTarget.classList.remove('drag-active')} onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('drag-active'); setFiles((current) => [...current, ...Array.from(e.dataTransfer.files).filter((file) => file.type.startsWith('image/'))]); }}>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => setFiles((current) => [...current, ...Array.from(e.target.files || [])])} />
      <span className="drop-icon"><Upload size={19} /></span>{files.length ? <><strong>{files.length} {files.length === 1 ? 'photograph' : 'photographs'} ready</strong><span>{formatBytes(files.reduce((sum, file) => sum + file.size, 0))} · click to add more</span></> : <><strong>Drop your photographs here</strong><span>Or click to browse · JPG, PNG, WebP, TIFF, AVIF</span></>}
      <small>UP TO 80 MB PER PHOTO · BULK UPLOAD SUPPORTED</small>
    </button>
    {!!files.length && <div className="selected-files">{files.slice(0, 4).map((file) => <div key={`${file.name}${file.lastModified}`}><Image size={14} /><span>{file.name}</span><small>{formatBytes(file.size)}</small><button onClick={() => setFiles((current) => current.filter((item) => item !== file))} aria-label={`Remove ${file.name}`}><X size={14} /></button></div>)}{files.length > 4 && <span className="more-files">+ {files.length - 4} more</span>}</div>}
    {uploading && <div className="upload-progress"><div><span>Uploading & indexing photographs</span><b>{progress}%</b></div><div className="progress-track"><i style={{ width: `${progress}%` }} /></div><small>Thumbnails and private face-search data are being prepared.</small></div>}
    {error && <div className="form-error">{error}</div>}
    {!!uploadErrors.length && <div className="upload-error-list" role="status"><strong>{uploadErrors.length} photograph{uploadErrors.length === 1 ? '' : 's'} could not be uploaded:</strong>{uploadErrors.slice(0, 10).map((item) => <p key={`${item.filename}-${item.error}`}><b>{item.filename}</b> — {item.error}</p>)}{uploadErrors.length > 10 && <small>And {uploadErrors.length - 10} more errors.</small>}</div>}
    <div className="upload-actions"><span><ShieldCheck size={15} /> Private to this event</span><Button onClick={upload} disabled={uploading || !files.length}>{uploading ? <><LoaderCircle className="spin" size={16} /> Uploading…</> : <><Upload size={15} /> Upload {files.length || ''} photographs</>}</Button></div>
  </section>
  <aside className="upload-aside"><div className="upload-tip"><div className="upload-tip-icon"><Sparkles size={18} /></div><span className="panel-eyebrow">A LITTLE MAGIC</span><h3>Guests find their own moments.</h3><p>When face search is configured, each photograph is securely indexed as it arrives. Guests choose to use a selfie — face data isn’t stored from their search.</p><div className="tip-check"><Check size={14} /> Optimized thumbnails</div><div className="tip-check"><Check size={14} /> Private image delivery</div><div className="tip-check"><Check size={14} /> Consent-first face matching</div></div><div className="upload-tip subtle-tip"><span className="panel-eyebrow">TRANSFER YOUR CAMERA ROLL</span><p>Copy directly from an SD card or phone into this upload window. A camera tethering integration can be added to your studio workflow.</p><Camera size={19} /></div></aside></div><PhotoLibrary key={`${eventId}-${libraryVersion}`} eventId={eventId} token={token} notify={notify} onChanged={onUploaded} /></div>;
}

function PhotoLibrary({ eventId, token, notify, onChanged }) {
  const [photos, setPhotos] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const loadPage = async (offset = 0) => {
    const response = await apiFetch(`/events/${eventId}/photos?limit=48&offset=${offset}`, token);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load event photographs.');
    setPhotos((current) => offset ? [...current, ...data.photos] : data.photos);
    setTotal(data.total);
  };
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setPhotos([]);
    apiFetch(`/events/${eventId}/photos?limit=48&offset=0`, token)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load event photographs.');
        if (active) { setPhotos(data.photos); setTotal(data.total); }
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [eventId, token]);
  const loadMore = async () => {
    setLoadingMore(true);
    try { await loadPage(photos.length); } catch (err) { setError(err.message); } finally { setLoadingMore(false); }
  };
  const remove = async (photo) => {
    if (!window.confirm(`Permanently delete “${photo.original_name}” and its associated face data?`)) return;
    const response = await apiFetch(`/events/${eventId}/photos/${photo.id}`, token, { method: 'DELETE' });
    if (!response.ok) { const data = await response.json(); return setError(data.error || 'Could not delete this photograph.'); }
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
    setTotal((count) => count - 1);
    notify('Photograph and associated face data deleted.');
    onChanged();
  };
  const downloadPhoto = async (photo) => {
    const response = await apiFetch(`/events/${eventId}/photos/${photo.id}/file`, token);
    if (!response.ok) return setError('Could not download this photograph.');
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl; link.download = photo.original_name; link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  };
  return <section className="panel photos-panel"><div className="panel-heading"><div><span className="panel-eyebrow">THIS STORY, FRAME BY FRAME</span><h2>Event photographs <span className="count-pill">{total.toLocaleString()}</span></h2></div><span className="photos-private"><LockKeyhole size={13} /> PRIVATE</span></div>
    {error && <div className="form-error">{error}</div>}
    {loading ? <div className="photos-loading"><LoaderCircle className="spin" size={17} /> Loading private photographs…</div> : !photos.length ? <Empty text="No photographs in this event yet. Add the first moments above." /> : <div className="admin-photo-grid">{photos.map((photo) => <article className="admin-photo" key={photo.id}><PhotoThumbnail photo={photo} eventId={eventId} token={token} /><div className="admin-photo-details"><strong title={photo.original_name}>{photo.original_name}</strong><span>{formatBytes(photo.size_bytes)} · {new Date(photo.created_at).toLocaleDateString()}</span></div><div className="admin-photo-actions"><button onClick={() => downloadPhoto(photo)} aria-label={`Download ${photo.original_name}`}><Download size={14} /></button><button onClick={() => remove(photo)} aria-label={`Delete ${photo.original_name}`}><X size={14} /></button></div></article>)}</div>}
    {!loading && photos.length < total && <button className="button button-glass load-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? <LoaderCircle className="spin" size={14} /> : null}Load more photographs <ArrowDown size={14} /></button>}
  </section>;
}

function PhotoThumbnail({ photo, eventId, token }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true; let objectUrl = '';
    apiFetch(`/events/${eventId}/photos/${photo.id}/file?thumb=1`, token)
      .then((response) => { if (!response.ok) throw new Error('Thumbnail unavailable.'); return response.blob(); })
      .then((blob) => { objectUrl = URL.createObjectURL(blob); if (active) setSrc(objectUrl); else URL.revokeObjectURL(objectUrl); })
      .catch(() => { if (active) setSrc(''); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [eventId, photo.id, token]);
  return <div className="admin-photo-image">{src ? <img src={src} alt={photo.original_name} loading="lazy" /> : <Image size={20} />}</div>;
}

function QrManager({ events, notify, onCreate }) {
  const [codes, setCodes] = useState({});
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all(events.map(async (event) => {
      const url = `${window.location.origin}/events/${event.slug}`;
      const code = await QRCode.toDataURL(url, { width: 480, margin: 2, color: { dark: '#15121F', light: '#ffffff' } });
      return [event.id, { url, code }];
    })).then((entries) => { if (active) setCodes(Object.fromEntries(entries)); })
      .catch((err) => { if (active) setError(`Could not prepare event QR codes: ${err.message}`); });
    return () => { active = false; };
  }, [events]);
  const downloadCode = (event) => {
    const code = codes[event.id];
    if (!code) return;
    const anchor = document.createElement('a');
    anchor.href = code.code; anchor.download = `${event.slug}-qr.png`; anchor.click();
    notify('Event QR code downloaded as PNG.');
  };
  const printCode = (event) => {
    const code = codes[event.id];
    if (!code) return;
    const win = window.open('about:blank', '_blank');
    if (!win) return notify('Allow pop-ups to print the event QR code.');
    win.opener = null;
    win.document.write(`<html><head><title>AR CAPTURES · ${escapeHtml(event.name)} QR</title><style>body{font-family:Arial,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#15121f}main{text-align:center}img{width:360px}button{padding:14px 28px;background:#8b5cf6;color:white;border:0;border-radius:4px;cursor:pointer}@media print{button{display:none}}</style></head><body><main><img src="${code.code}" alt="Event QR code"/><h1>${escapeHtml(event.name)}</h1><p>Scan to find your event photos</p><button onclick="window.print()">Print QR code</button></main></body></html>`);
    win.document.close();
  };
  return <div className="qr-page">{error && <div className="form-error">{error}</div>}{!events.length ? <div className="panel"><Empty text="Create an event to generate its guest QR code." action="Create an event" onClick={onCreate} /></div> : <div className="qr-grid">{events.map((event) => <article className="panel qr-card" key={event.id}><div className="qr-preview">{codes[event.id] ? <img src={codes[event.id].code} alt={`Guest QR code for ${event.name}`} /> : <LoaderCircle className="spin" size={20} />}</div><div className="qr-card-copy"><div className="panel-eyebrow">GUEST GALLERY · {event.event_type.toUpperCase()}</div><h2>{event.name}</h2><p>{formatDate(event.event_date)} · <span className={event.active ? 'qr-active' : 'qr-paused'}>{event.active ? 'ACTIVE' : 'PAUSED'}</span></p><div className="qr-link" title={codes[event.id]?.url}><Link2 size={13} /><span>{codes[event.id]?.url || 'Generating guest link…'}</span></div><div className="qr-actions"><Button className="button-small" onClick={() => downloadCode(event)} disabled={!codes[event.id]}><Download size={14} /> PNG</Button><button className="qr-print" onClick={() => printCode(event)} disabled={!codes[event.id]}><QrCode size={14} /> Print</button></div></div></article>)}</div>}</div>;
}

function EventGallery({ slug }) {
  const [event, setEvent] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [preview, setPreview] = useState('');
  const [matches, setMatches] = useState(null);
  const [visibleCount, setVisibleCount] = useState(48);
  const [accessToken, setAccessToken] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState([]);
  const [serviceAvailable, setServiceAvailable] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const selfieRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);
  useEffect(() => { fetch(`${API}/public/events/${encodeURIComponent(slug)}`).then(async (res) => { const data = await res.json(); if (!res.ok) throw new Error(data.error || 'This event could not be found.'); setEvent(data.event); }).catch((err) => setError(err.message)); }, [slug]);
  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);
  const openSearch = async () => {
    if (!selfie || !consent) return setError('Add a selfie and give consent before searching.');
    setLoading(true); setError(''); setMatches(null); setSelected([]);
    const body = new FormData(); body.append('selfie', selfie); body.append('consent', 'true');
    try {
      const response = await fetch(`${API}/public/events/${encodeURIComponent(slug)}/search`, { method: 'POST', body });
      const data = await response.json();
      if (response.status === 503) setServiceAvailable(false);
      if (!response.ok) throw new Error(data.error || 'Face search could not be completed.');
      setAccessToken(data.accessToken); setMatches(data.matches || []); setVisibleCount(48); setServiceAvailable(true);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  const download = async (ids) => {
    if (!ids.length) return;
    setDownloading(true); setError('');
    try {
      if (ids.length === 1) {
        const response = await fetch(`${API}/public/photos/${ids[0]}/file?token=${encodeURIComponent(accessToken)}`);
        if (!response.ok) throw new Error('This photograph is no longer available.');
        const image = await response.blob();
        const extension = image.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
        saveBlob(image, `${slug}-photo.${extension}`);
      } else {
        const response = await fetch(`${API}/public/events/${encodeURIComponent(slug)}/download?token=${encodeURIComponent(accessToken)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photoIds: ids }) });
        if (!response.ok) { const data = await response.json(); throw new Error(data.error || 'Could not prepare your download.'); }
        saveBlob(await response.blob(), `${slug}-your-photos.zip`);
      }
    } catch (err) { setError(err.message); } finally { setDownloading(false); }
  };
  const saveBlob = (blob, name) => { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const toggle = (id) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const allSelected = matches?.length > 0 && selected.length === matches.length;
  return <main className="event-page">
    <header className="event-header"><Brand /><div className="event-header-right"><span><ShieldCheck size={14} /> PRIVATE EVENT GALLERY</span><a href="/">AR CAPTURES <ArrowUpRight size={13} /></a></div></header>
    {!event && !error ? <div className="loading-state event-loading"><LoaderCircle className="spin" /> Opening this story…</div> : error && !event ? <div className="event-error"><div className="not-found-icon"><Image size={23} /></div><span>THIS LINK NEEDS A SECOND LOOK</span><h1>We can’t find<br />this <em>gallery.</em></h1><p>{error}</p><a href="/" className="button button-primary">Back to AR Captures <ArrowLeft size={15} /></a></div> : <><div className="event-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,8,8,.9),rgba(8,8,8,.46)),url("${heroImage}")` }}><div className="event-hero-content"><span className="eyebrow"><span className="eyebrow-line" /> A DAY WORTH KEEPING</span><h1>{event.name}</h1><p>{event.event_type} <span>·</span> {formatDate(event.event_date)}</p><span className="event-private"><LockKeyhole size={13} /> YOUR PHOTOS ARE PRIVATE</span></div><div className="event-flower">AR<br /><span>MEMORIES</span></div></div>
    <section className="face-search-wrap"><div className="face-search-card"><div className="face-search-copy"><div className="eyebrow"><Sparkles size={14} /> A LITTLE HELP FROM TECHNOLOGY</div><h2>Find your moments<br /><em>in a moment.</em></h2><p>Choose a clear selfie and we’ll privately look for you across this event. Your selfie is processed for this search only — it won’t be saved.</p><div className="privacy-points"><span><ShieldCheck size={14} /> Private to this event</span><span><Heart size={14} /> Your choice, always</span></div></div>
      <div className="face-search-form"><button className={`selfie-drop ${selfie ? 'has-selfie' : ''}`} onClick={() => selfieRef.current?.click()}>{selfie && preview ? <img src={preview} alt="Selfie selected for private photo search" /> : <><div className="selfie-placeholder"><Camera size={19} /></div><strong>Choose a selfie</strong><span>Use camera or choose a photo</span></>}<input ref={selfieRef} type="file" accept="image/*" capture="user" hidden onChange={(e) => { const next = e.target.files?.[0]; if (next) { setSelfie(next); setPreview(URL.createObjectURL(next)); } }} />{selfie && <span className="selfie-replace">CHANGE SELFIE</span>}</button>
        <label className="consent-row"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>I agree to let AR CAPTURES temporarily process my face to find my event photos. My selfie is not stored, and I can stop here without searching.</span></label>
        {error && event && <div className="form-error search-error">{error}</div>}
        <button className="button button-primary search-button" onClick={openSearch} disabled={loading || !selfie || !consent}>{loading ? <><LoaderCircle className="spin" size={16} /> Finding your moments…</> : <>Find my photos <ArrowRight size={16} /></>}</button>
        {!serviceAvailable && <small className="service-unavailable">Face recognition is temporarily unavailable. Please try again later.</small>}
      </div></div></section>
    {matches && <section className="matches-section"><div className="matches-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> A PRIVATE GALLERY, JUST FOR YOU</div><h2>{matches.length ? <>There you <em>are.</em></> : <>A moment to <em>reframe.</em></>}</h2><p>{matches.length ? `${matches.length} ${matches.length === 1 ? 'photograph' : 'photographs'} matched just for you.` : 'No confident matches this time. Try a different, clear, front-facing photo in good light.'}</p></div>{matches.length > 0 && <div className="matches-actions"><button className="select-all" onClick={() => setSelected(allSelected ? [] : matches.map((photo) => photo.id))}>{allSelected ? 'Deselect all' : 'Select all'}</button><button className="button button-small" onClick={() => download(selected.length ? selected : matches.map((photo) => photo.id))} disabled={downloading}>{downloading ? <LoaderCircle className="spin" size={15} /> : <Download size={15} />}{downloading ? 'Preparing…' : `Download ${selected.length ? `${selected.length} selected` : 'all'}`}</button></div>}</div>
      {matches.length > 0 && <><div className="match-grid">{matches.slice(0, visibleCount).map((photo, index) => <article className={`match-card ${selected.includes(photo.id) ? 'match-selected' : ''}`} key={photo.id}><button className="match-image" onClick={() => setLightbox(photo)}><img loading="lazy" src={`${API}/public/photos/${photo.id}/file?token=${encodeURIComponent(accessToken)}&thumb=1`} alt={`Matched event photo ${index + 1}`} /><span className="match-view"><Eye size={16} /> VIEW</span></button><button className="match-select" onClick={() => toggle(photo.id)} aria-label={selected.includes(photo.id) ? 'Deselect photo' : 'Select photo'}>{selected.includes(photo.id) && <Check size={14} />}</button><button className="match-download" onClick={() => download([photo.id])} aria-label="Download photograph"><Download size={15} /></button></article>)}</div>{visibleCount < matches.length && <button className="button button-glass load-more" onClick={() => setVisibleCount((count) => Math.min(count + 48, matches.length))}>Show more photographs <ArrowDown size={15} /></button>}</>}</section>}
    <footer className="event-footer"><span>THESE MEMORIES ARE YOURS TO KEEP.</span><Brand compact /><span>PHOTOGRAPHED WITH CARE · AR CAPTURES</span></footer>
    </>}
    {lightbox && <div className="lightbox" onClick={() => setLightbox(null)}><button aria-label="Close preview"><X size={22} /></button><img src={`${API}/public/photos/${lightbox.id}/file?token=${encodeURIComponent(accessToken)}&preview=1`} alt="Selected event photograph" onClick={(e) => e.stopPropagation()} /><button className="lightbox-download" onClick={(e) => { e.stopPropagation(); download([lightbox.id]); }}><Download size={15} /> Download photo</button></div>}
  </main>;
}
function Empty({ text, action, onClick }) { return <div className="empty-state"><div><CalendarDays size={20} /></div><p>{text}</p>{action && <button className="panel-link" onClick={onClick}>{action} <ArrowRight size={14} /></button>}</div>; }
function formatBytes(bytes) { const value = Number(bytes); if (!value) return '0 B'; const units = ['B', 'KB', 'MB', 'GB', 'TB']; const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1); return `${(value / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`; }
function formatDate(value) { if (!value) return 'Date to be decided'; const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }); }
function escapeHtml(text) { return String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [token, setToken] = useState('');
  useEffect(() => { const change = () => setRoute(window.location.pathname); window.addEventListener('popstate', change); return () => window.removeEventListener('popstate', change); }, []);
  const onLogin = (value) => { setToken(value); window.history.pushState({}, '', '/studio'); setRoute('/studio'); };
  const onLogout = () => { setToken(''); window.history.pushState({}, '', '/'); setRoute('/'); };
  const adminRoute = route === '/studio';
  const eventSlug = route.match(/^\/events\/([^/]+)\/?$/)?.[1];
  if (eventSlug) return <EventGallery slug={decodeURIComponent(eventSlug)} />;
  if (adminRoute && token) return <Admin token={token} onLogout={onLogout} />;
  if (adminRoute) return <Login onLogin={onLogin} onClose={onLogout} />;
  return <Landing onAdmin={() => { window.history.pushState({}, '', '/studio'); setRoute('/studio'); }} />;
}

export default App;
