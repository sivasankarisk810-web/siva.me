import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, Award, BriefcaseBusiness, CalendarDays, ChevronRight, CircuitBoard,
  Download, Edit3, ExternalLink, GraduationCap, Mail, Menu, Moon, Plus,
  Sun, Trash2, Trophy, Upload, UserRound, X, Phone, Eye, EyeOff
} from 'lucide-react';

const STORAGE_KEY = 'sivasankari.portfolio.v1';

const defaults = {
  profile: {
    name: 'SIVASANKARI S.K.', headline: 'ECE Student | Technology Enthusiast | Aspiring Innovator',
    intro: 'I am an Electronics and Communication Engineering student passionate about technology, software development, electronics, IoT and innovative problem-solving.',
    father: 'Senthil Kumar K.', mother: 'Sindhu S.', college: 'M. Kumarasamy College of Engineering (MKCE), Thalavapalayam, Karur.',
    department: 'Electronics and Communication Engineering', year: 'Second Year', school: "St. Theresa's Girls Higher Secondary School",
    email: '', linkedin: '', github: '', phone: ''
  },
  sections: [
    { id: 'home', label: 'Home', title: 'Building ideas into meaningful technology', visible: true },
    { id: 'about', label: 'About', title: 'About Me', visible: true },
    { id: 'projects', label: 'Projects', title: 'Selected Projects', visible: true },
    { id: 'achievements', label: 'Achievements', title: 'Milestones & Recognition', visible: true },
    { id: 'expertise', label: 'Expertise', title: 'Expertise', visible: true },
    { id: 'events', label: 'Events', title: 'Events & Participation', visible: true },
    { id: 'contact', label: 'Contact', title: 'Let’s Create Something', visible: true }
  ],
  projects: [
    { id: 'p1', title: 'Gas Leakage Monitoring System', category: 'IoT', description: 'A monitoring project focused on detecting unsafe gas leakage conditions.', technologies: 'Sensors, Embedded Systems', image: '', details: 'Detailed specifications can be added from the admin dashboard.' },
    { id: 'p2', title: 'Smart Cold Storage System', category: 'IoT', description: 'An intelligent cold storage concept for temperature-aware monitoring.', technologies: 'Sensors, Microcontroller', image: '', details: 'Detailed specifications can be added from the admin dashboard.' },
    { id: 'p3', title: 'Smart Anti-Plastic Cow Collar', category: 'Innovation', description: 'A smart collar concept addressing plastic ingestion risks in cattle.', technologies: 'Embedded Systems, Sensors', image: '', details: 'Detailed specifications can be added from the admin dashboard.' },
    { id: 'p4', title: 'NEO-IV SENSE – Neonatal IV Monitoring System', category: 'Healthcare', description: 'An IV monitoring concept designed for neonatal care environments.', technologies: 'Sensors, Electronics', image: '', details: 'Detailed specifications can be added from the admin dashboard.' }
  ],
  achievements: [
    { id: 'a1', prize: 'Third Prize', event: 'Project Pitching Event', institution: 'Ramakrishnan College of Engineering, Trichy', description: 'Recognized for project pitching and presentation.', certificate: '' },
    { id: 'a2', prize: 'Second Prize', event: 'Project Expo', institution: 'M. Kumarasamy College of Engineering', description: 'Recognized for a project demonstrated at the institution expo.', certificate: '' },
    { id: 'a3', prize: 'First Prize', event: 'Capture The Flag', institution: 'Paavai Engineering College', description: 'Awarded first prize in a Capture The Flag event.', certificate: '' },
    { id: 'a4', prize: 'Third Prize', event: 'GenKraft 26 Hackathon', institution: 'M. Kumarasamy College of Engineering', description: 'Secured third prize at the GenKraft 26 Hackathon.', certificate: '' }
  ],
  events: [
    { id: 'e1', name: 'CIH Event', institution: 'Global Rathinam University, Coimbatore', date: 'Participation', description: 'Participated in the CIH Event.', photo: '', certificate: '' },
    { id: 'e2', name: 'Corex Hackathon', institution: 'Gnanamani College, Namakkal', date: 'Hackathon', description: 'Participated in a collaborative hackathon experience.', photo: '', certificate: '' },
    { id: 'e3', name: 'Hackathon', institution: 'Selvam College of Engineering, Namakkal', date: 'Hackathon', description: 'Participated in a technical hackathon event.', photo: '', certificate: '' },
    { id: 'e4', name: 'Capture The Flag', institution: 'Paavai Engineering College', date: 'Competition', description: 'Participated in a Capture The Flag competition.', photo: '', certificate: '' }
  ],
  expertise: [
    { id: 'x1', name: 'ECE', skills: ['Core Electronics', 'Communication Systems'], icon: 'circuit' },
    { id: 'x2', name: 'Programming', skills: ['Programming Fundamentals'], icon: 'code' },
    { id: 'x3', name: 'Web Development', skills: ['HTML', 'CSS', 'React'], icon: 'web' },
    { id: 'x4', name: 'IoT', skills: ['Sensors', 'Embedded Systems'], icon: 'iot' },
    { id: 'x5', name: 'Software Tools', skills: ['Technical Software'], icon: 'tools' },
    { id: 'x6', name: 'Technical Skills', skills: ['Problem Solving'], icon: 'tech' }
  ],
  settings: {
    mode: 'random', animations: true, intensity: 'medium', manualSection: 'home', manualVariant: 'sunrise',
    palette: { powder: '#F5FAFF', soft: '#DCEAF5', blush: '#F5D8D5', accent: '#B9D6E8', heading: '#34495E', text: '#263746' },
    variations: { home: 'sunrise', about: 'spring', projects: 'circuits', achievements: 'golden', expertise: 'nodes', events: 'sky', contact: 'nebula' }
  }
};

function loadStore() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }; }
  catch { return defaults; }
}

function saveStore(store) { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('portfolio-media', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function putFile(file) {
  const db = await openDb();
  const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(file, key);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  return key;
}
async function getFile(key) {
  if (!key) return '';
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction('files', 'readonly').objectStore('files').get(key);
    request.onsuccess = () => resolve(request.result ? URL.createObjectURL(request.result) : '');
    request.onerror = () => reject(request.error);
  });
}

function useFile(key) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let active = true;
    let created = '';
    getFile(key).then(value => { if (active) { created = value; setUrl(value); } }).catch(() => setUrl(''));
    return () => { active = false; if (created) URL.revokeObjectURL(created); };
  }, [key]);
  return url;
}

function timeInfo() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).formatToParts(new Date());
  const get = type => parts.find(part => part.type === type)?.value || '';
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : hour < 21 ? 'Good Evening' : 'Good Night';
  const period = hour >= 5 && hour < 11 ? 'morning' : hour >= 11 && hour < 16 ? 'afternoon' : hour >= 16 && hour < 19 ? 'evening' : 'night';
  return { date: `${get('weekday')}, ${get('month')} ${get('day')}, ${get('year')}`, time: `${get('hour')}:${get('minute')}:${get('second')} ${get('dayPeriod')}`, greeting, period };
}

function Background({ section, settings }) {
  const [clockTick, setClockTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setClockTick(v => v + 1), 60000); return () => clearInterval(id); }, []);
  void clockTick;
  const period = timeInfo().period;
  const selected = settings.mode === 'time' ? period : settings.mode === 'manual' ? settings.manualVariant : settings.mode === 'section' ? settings.variations[section] : (settings.variations[section] || 'sunrise');
  return <div className={`world world-${section} variant-${selected} intensity-${settings.intensity}`} aria-hidden="true">
    <div className="atmosphere" />
    <div className="celestial" />
    <div className="cloud cloud-a" /><div className="cloud cloud-b" /><div className="cloud cloud-c" />
    <div className="terrain"><span /><span /><span /></div>
    <div className="horizon" />
    <div className="particles">{Array.from({ length: 18 }, (_, i) => <i key={i} />)}</div>
  </div>;
}

function Nav({ store, active, onNavigate, menu, setMenu }) {
  const [hashRoute] = useState(() => window.location.hash);
  void hashRoute;
  const visible = store.sections.filter(section => section.visible);
  return <header className="nav-wrap">
    <nav className="nav">
      <button className="brand" onClick={() => onNavigate('home')} aria-label="Go to home">
        <span className="brand-mark">S</span><span>{store.profile.name}</span>
      </button>
      <button className="menu-button" onClick={() => setMenu(!menu)} aria-label="Toggle menu"><Menu size={22} /></button>
      <div className={`nav-links ${menu ? 'open' : ''}`}>
        {visible.map(section => <button key={section.id} className={active === section.id ? 'active' : ''} onClick={() => onNavigate(section.id)}>{section.label}</button>)}
        <button className="resume-nav" onClick={() => document.getElementById('resume-download')?.click()}><Download size={16} /> Resume</button>
      </div>
    </nav>
  </header>;
}

function ClockCard({ store }) {
  const [now, setNow] = useState(timeInfo());
  useEffect(() => { const id = setInterval(() => setNow(timeInfo()), 1000); return () => clearInterval(id); }, []);
  return <aside className="clock-card">
    <div className="clock-icon">{now.period === 'night' ? <Moon size={18} /> : <Sun size={18} />}</div>
    <div><strong>{now.greeting}</strong><span>{now.time} · Asia/Kolkata</span><small>{now.date}</small></div>
  </aside>;
}

function SectionHeading({ eyebrow, title }) {
  return <div className="section-heading"><span>{eyebrow}</span><h2>{title}</h2><div className="heading-line" /></div>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={onClose}>
    <div className="modal" onMouseDown={event => event.stopPropagation()}>
      <div className="modal-head"><h3>{title}</h3><button onClick={onClose} aria-label="Close"><X size={20} /></button></div>
      {children}
    </div>
  </div>;
}

function ProjectImage({ item }) { const url = useFile(item.image); return url ? <img src={url} alt={item.title} loading="lazy" /> : <div className="image-placeholder"><CircuitBoard size={38} /><span>Project Image</span></div>; }

function PublicPortfolio({ store, setStore }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [project, setProject] = useState(null);
  const [flipping, setFlipping] = useState(false);
  const profileImage = useFile(store.profileImage);
  const resume = useFile(store.resume);

  useEffect(() => {
    const handlePointer = event => {
      const x = ((event.clientX / window.innerWidth) - 0.5) * 22;
      const y = ((event.clientY / window.innerHeight) - 0.5) * 22;
      document.documentElement.style.setProperty('--mx', `${x}px`);
      document.documentElement.style.setProperty('--my', `${y}px`);
    };
    window.addEventListener('pointermove', handlePointer, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointer);
  }, []);

  useEffect(() => {
    const sections = store.sections.filter(item => item.visible);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-40% 0px -55%', threshold: 0 });
    sections.forEach(section => { const element = document.getElementById(section.id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [store.sections]);

  const navigate = id => {
    setMenu(false);
    if (id !== active) {
      setFlipping(true);
      window.setTimeout(() => setFlipping(false), 760);
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };
  const section = store.sections.find(item => item.id === active) || store.sections[0];
  const palette = store.settings.palette;
  const rootStyle = { '--powder': palette.powder, '--soft': palette.soft, '--blush': palette.blush, '--accent': palette.accent, '--heading': palette.heading, '--text': palette.text };

  return <div className="app" style={rootStyle}>
    <Background section={active} settings={store.settings} />
    <Nav store={store} active={active} onNavigate={navigate} menu={menu} setMenu={setMenu} />
    <main className={flipping ? 'section-flip' : ''}>
      {store.sections.filter(item => item.visible).map(item => {
        if (item.id === 'home') return <section id="home" className="hero section" key="home">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Portfolio / {store.profile.year}</p>
            <h1>{store.profile.name}</h1>
            <h2>{store.profile.headline}</h2>
            <p className="intro">“{store.profile.intro}”</p>
            <div className="hero-actions">
              <button className="button primary" onClick={() => navigate('projects')}>Explore My Work <ArrowRight size={17} /></button>
              {resume ? <a id="resume-download" className="button secondary" href={resume} download="Sivasankari-Resume">Download Resume <Download size={17} /></a> : <button id="resume-download" className="button secondary" onClick={() => navigate('contact')}>Upload Resume in Admin <Upload size={17} /></button>}
              <button className="button text-button" onClick={() => navigate('contact')}>Contact Me</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="profile-frame">{profileImage ? <img src={profileImage} alt={store.profile.name} /> : <div className="profile-placeholder"><UserRound size={90} /><span>Profile photo</span></div>}</div>
            <ClockCard store={store} />
          </div>
        </section>;
        if (item.id === 'about') return <section id="about" className="section about-section" key="about">
          <SectionHeading eyebrow="01 / PROFILE" title={item.title} />
          <div className="about-grid">
            <div className="about-copy"><p>{store.profile.intro}</p><div className="info-grid">
              {[['Name', store.profile.name], ['Father', store.profile.father], ['Mother', store.profile.mother], ['College', store.profile.college], ['Department', store.profile.department], ['Current Year', store.profile.year], ['School', store.profile.school]].map(([label, value]) => <div className="info-item" key={label}><small>{label}</small><strong>{value}</strong></div>)}
            </div></div>
            <div className="timeline"><div className="timeline-item"><GraduationCap /><div><small>Higher Secondary</small><strong>{store.profile.school}</strong></div></div><div className="timeline-item"><CircuitBoard /><div><small>Undergraduate</small><strong>{store.profile.department}</strong><span>{store.profile.college}</span></div></div></div>
          </div>
        </section>;
        if (item.id === 'projects') return <section id="projects" className="section" key="projects">
          <SectionHeading eyebrow="02 / WORK" title={item.title} />
          <div className="project-grid">{store.projects.map(projectItem => <article className="project-card" key={projectItem.id}><ProjectImage item={projectItem} /><div className="project-content"><div className="tag">{projectItem.category}</div><h3>{projectItem.title}</h3><p>{projectItem.description}</p><div className="tech-row">{projectItem.technologies.split(',').map(tech => <span key={tech}>{tech.trim()}</span>)}</div><button onClick={() => setProject(projectItem)}>View Details <ChevronRight size={16} /></button></div></article>)}</div>
        </section>;
        if (item.id === 'achievements') return <section id="achievements" className="section" key="achievements">
          <SectionHeading eyebrow="03 / RECOGNITION" title={item.title} /><div className="achievement-grid">{store.achievements.map((achievement, index) => <article className="achievement-card" key={achievement.id}><div className="achievement-index">0{index + 1}</div><Trophy /><p>{achievement.prize}</p><h3>{achievement.event}</h3><strong>{achievement.institution}</strong><span>{achievement.description}</span></article>)}</div>
        </section>;
        if (item.id === 'expertise') return <section id="expertise" className="section" key="expertise">
          <SectionHeading eyebrow="04 / CAPABILITIES" title={item.title} /><div className="expertise-grid">{store.expertise.map((category, index) => <article className="skill-card" key={category.id}><div className="skill-top"><span>0{index + 1}</span><CircuitBoard /></div><h3>{category.name}</h3><div>{category.skills.map(skill => <span className="skill-chip" key={skill}>{skill}</span>)}</div></article>)}</div>
        </section>;
        if (item.id === 'events') return <section id="events" className="section" key="events">
          <SectionHeading eyebrow="05 / JOURNEY" title={item.title} /><div className="event-timeline">{store.events.map((event, index) => <article className="event-row" key={event.id}><div className="event-date"><span>{index + 1}</span><CalendarDays /></div><div className="event-body"><small>{event.date}</small><h3>{event.name}</h3><strong>{event.institution}</strong><p>{event.description}</p></div></article>)}</div>
        </section>;
        if (item.id === 'contact') return <section id="contact" className="section contact-section" key="contact">
          <SectionHeading eyebrow="06 / CONNECT" title={item.title} /><div className="contact-grid"><div className="contact-details"><p>For academic opportunities, collaborations and project conversations.</p>{store.profile.email && <a href={`mailto:${store.profile.email}`}><Mail />{store.profile.email}</a>}<a href={store.profile.linkedin || '#'}><ExternalLink />LinkedIn</a><a href={store.profile.github || '#'}><ExternalLink />GitHub</a>{store.profile.phone && <a href={`tel:${store.profile.phone}`}><Phone />{store.profile.phone}</a>}</div><form className="contact-form" onSubmit={event => event.preventDefault()}>
            <div className="form-row"><label>Name<input required placeholder="Your name" /></label><label>Email<input required type="email" placeholder="you@example.com" /></label></div><label>Subject<input placeholder="What would you like to discuss?" /></label><label>Message<textarea required rows="5" placeholder="Write your message" /></label><p className="demo-note">Demo form: no backend or email service is configured, so messages are not sent.</p><button className="button primary" type="submit">Send Demo Message <ArrowRight size={16} /></button>
          </form></div>
        </section>;
        return null;
      })}
    </main>
    {project && <Modal title={project.title} onClose={() => setProject(null)}><ProjectImage item={project} /><div className="modal-details"><span className="tag">{project.category}</span><p>{project.details}</p><div className="tech-row">{project.technologies.split(',').map(tech => <span key={tech}>{tech.trim()}</span>)}</div></div></Modal>}
  </div>;
}

function Field({ label, value, onChange, textarea, type = 'text' }) {
  return <label className="admin-field">{label}{textarea ? <textarea rows="3" value={value || ''} onChange={event => onChange(event.target.value)} /> : <input type={type} value={value || ''} onChange={event => onChange(event.target.value)} />}</label>;
}

function Admin({ store, setStore }) {
  const [tab, setTab] = useState('profile');
  const updateProfile = (key, value) => setStore(prev => ({ ...prev, profile: { ...prev.profile, [key]: value } }));
  const updateList = (listName, next) => setStore(prev => ({ ...prev, [listName]: typeof next === 'function' ? next(prev[listName]) : next }));
  const [fileBusy, setFileBusy] = useState(false);
  const upload = async (event, callback) => { const file = event.target.files?.[0]; if (!file) return; setFileBusy(true); try { callback(await putFile(file)); } finally { setFileBusy(false); } };
  const reset = () => { if (confirm('Reset all portfolio content to defaults?')) setStore(structuredClone(defaults)); };

  const tabs = [['profile','Profile'], ['sections','Sections'], ['projects','Projects'], ['achievements','Achievements'], ['events','Events'], ['expertise','Expertise'], ['background','Background']];
  return <div className="admin-shell">
    <aside className="admin-sidebar"><div className="admin-brand"><span>S</span><div><strong>Portfolio Admin</strong><small>Local dashboard</small></div></div><nav>{tabs.map(([id, label]) => <button className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}>{label}</button>)}</nav><a className="view-site" href="#/">View Portfolio <ExternalLink size={15} /></a></aside>
    <main className="admin-main"><header className="admin-head"><div><small>CONTENT MANAGEMENT</small><h1>{tabs.find(([id]) => id === tab)?.[1]}</h1></div><button className="danger-outline" onClick={reset}><Trash2 size={15} /> Reset defaults</button></header>
      <div className="admin-content">
        <div className="admin-quick-actions">
          <span>Quick file actions</span>
          <button type="button" onClick={() => setStore(prev => ({ ...prev, profileImage: '' }))}>Remove profile photo</button>
          <button type="button" onClick={() => setStore(prev => ({ ...prev, resume: '' }))}>Remove resume</button>
          <button type="button" onClick={() => setStore(prev => ({ ...prev, profile: { ...prev.profile, email: '', linkedin: '', github: '', phone: '' } }))}>Clear contact links</button>
        </div>
        {tab === 'profile' && <div className="panel-grid"><section className="admin-panel"><h2>Profile details</h2><div className="form-grid"><Field label="Name" value={store.profile.name} onChange={v => updateProfile('name', v)} /><Field label="Headline" value={store.profile.headline} onChange={v => updateProfile('headline', v)} /><Field label="Introduction" textarea value={store.profile.intro} onChange={v => updateProfile('intro', v)} /><Field label="Father" value={store.profile.father} onChange={v => updateProfile('father', v)} /><Field label="Mother" value={store.profile.mother} onChange={v => updateProfile('mother', v)} /><Field label="College" value={store.profile.college} onChange={v => updateProfile('college', v)} /><Field label="Department" value={store.profile.department} onChange={v => updateProfile('department', v)} /><Field label="Current Year" value={store.profile.year} onChange={v => updateProfile('year', v)} /><Field label="School" value={store.profile.school} onChange={v => updateProfile('school', v)} /></div></section><section className="admin-panel"><h2>Photo & resume</h2><label className="upload-box"><Upload /><span>Upload profile photo</span><input type="file" accept="image/*" onChange={event => upload(event, key => setStore(prev => ({ ...prev, profileImage: key })))} /></label><label className="upload-box"><Upload /><span>Upload resume</span><input type="file" accept=".pdf,.doc,.docx" onChange={event => upload(event, key => setStore(prev => ({ ...prev, resume: key })))} /></label><h2>Contact</h2><div className="form-grid"><Field label="Email" type="email" value={store.profile.email} onChange={v => updateProfile('email', v)} /><Field label="LinkedIn" value={store.profile.linkedin} onChange={v => updateProfile('linkedin', v)} /><Field label="GitHub" value={store.profile.github} onChange={v => updateProfile('github', v)} /><Field label="Phone" value={store.profile.phone} onChange={v => updateProfile('phone', v)} /></div></section></div>}
        {tab === 'sections' && <section className="admin-panel"><h2>Navigation and sections</h2><div className="editor-list">{store.sections.map((section, index) => <div className="editor-row" key={section.id}><div className="row-actions"><button aria-label="Move up" disabled={index === 0} onClick={() => updateList('sections', list => list.with(index, list[index - 1]).with(index - 1, list[index]))}>↑</button><button aria-label="Move down" disabled={index === store.sections.length - 1} onClick={() => updateList('sections', list => list.with(index, list[index + 1]).with(index + 1, list[index]))}>↓</button></div><Field label="Navigation label" value={section.label} onChange={v => updateList('sections', store.sections.map(s => s.id === section.id ? { ...s, label: v } : s))} /><Field label="Section title" value={section.title} onChange={v => updateList('sections', store.sections.map(s => s.id === section.id ? { ...s, title: v } : s))} /><button className="icon-button" onClick={() => updateList('sections', store.sections.map(s => s.id === section.id ? { ...s, visible: !s.visible } : s))}>{section.visible ? <Eye size={18} /> : <EyeOff size={18} />}</button></div>)}</div></section>}
        {tab === 'projects' && <ListEditor store={store} setStore={setStore} type="projects" upload={upload} />}
        {tab === 'achievements' && <ListEditor store={store} setStore={setStore} type="achievements" upload={upload} />}
        {tab === 'events' && <ListEditor store={store} setStore={setStore} type="events" upload={upload} />}
        {tab === 'expertise' && <ExpertiseEditor store={store} setStore={setStore} />}
        {tab === 'background' && <BackgroundEditor store={store} setStore={setStore} />}
        {fileBusy && <div className="busy-note">Saving file…</div>}
      </div>
    </main>
  </div>;
}

function ListEditor({ store, setStore, type, upload }) {
  const items = store[type];
  const labels = { projects: 'Project', achievements: 'Achievement', events: 'Event' };
  const [expanded, setExpanded] = useState(items[0]?.id);
  const update = (id, key, value) => setStore(prev => ({ ...prev, [type]: prev[type].map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const add = () => {
    const item = type === 'projects' ? { id: crypto.randomUUID(), title: 'New Project', category: 'Category', description: 'Add a short description.', technologies: 'Technologies', details: 'Add project details.', image: '' } : type === 'achievements' ? { id: crypto.randomUUID(), prize: 'Prize', event: 'Event Name', institution: 'Institution', description: 'Achievement description.', certificate: '' } : { id: crypto.randomUUID(), name: 'Event Name', institution: 'Institution', date: 'Date', description: 'Event description.', photo: '', certificate: '' };
    setStore(prev => ({ ...prev, [type]: [...prev[type], item] })); setExpanded(item.id);
  };
  const remove = id => { if (confirm(`Delete this ${labels[type].toLowerCase()}?`)) setStore(prev => ({ ...prev, [type]: prev[type].filter(item => item.id !== id) })); };
  return <section className="admin-panel"><div className="panel-title"><h2>{labels[type]}s</h2><button className="button primary small" onClick={add}><Plus size={16} /> Add {labels[type]}</button></div><div className="editor-list">{items.map(item => <div className="list-editor" key={item.id}><button className="list-editor-head" onClick={() => setExpanded(expanded === item.id ? '' : item.id)}><strong>{item.title || item.event || item.name}</strong><Edit3 size={16} /></button>{expanded === item.id && <div className="form-grid">{type === 'projects' && <><Field label="Title" value={item.title} onChange={v => update(item.id, 'title', v)} /><Field label="Category" value={item.category} onChange={v => update(item.id, 'category', v)} /><Field label="Description" textarea value={item.description} onChange={v => update(item.id, 'description', v)} /><Field label="Technologies" value={item.technologies} onChange={v => update(item.id, 'technologies', v)} /><Field label="Detailed information" textarea value={item.details} onChange={v => update(item.id, 'details', v)} /><label className="upload-box"><Upload /><span>Project image</span><input type="file" accept="image/*" onChange={event => upload(event, key => update(item.id, 'image', key))} /></label></>}{type === 'achievements' && <><Field label="Prize position" value={item.prize} onChange={v => update(item.id, 'prize', v)} /><Field label="Event name" value={item.event} onChange={v => update(item.id, 'event', v)} /><Field label="Institution" value={item.institution} onChange={v => update(item.id, 'institution', v)} /><Field label="Description" textarea value={item.description} onChange={v => update(item.id, 'description', v)} /><label className="upload-box"><Upload /><span>Certificate</span><input type="file" accept="image/*,.pdf" onChange={event => upload(event, key => update(item.id, 'certificate', key))} /></label></>}{type === 'events' && <><Field label="Event name" value={item.name} onChange={v => update(item.id, 'name', v)} /><Field label="Institution" value={item.institution} onChange={v => update(item.id, 'institution', v)} /><Field label="Date / type" value={item.date} onChange={v => update(item.id, 'date', v)} /><Field label="Description" textarea value={item.description} onChange={v => update(item.id, 'description', v)} /><label className="upload-box"><Upload /><span>Event photo</span><input type="file" accept="image/*" onChange={event => upload(event, key => update(item.id, 'photo', key))} /></label><label className="upload-box"><Upload /><span>Certificate</span><input type="file" accept="image/*,.pdf" onChange={event => upload(event, key => update(item.id, 'certificate', key))} /></label></>}<button className="danger-button" onClick={() => remove(item.id)}><Trash2 size={15} /> Delete</button></div>}</div>)}</div></section>;
}

function ExpertiseEditor({ store, setStore }) {
  const update = (id, key, value) => setStore(prev => ({ ...prev, expertise: prev.expertise.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const add = () => setStore(prev => ({ ...prev, expertise: [...prev.expertise, { id: crypto.randomUUID(), name: 'New Category', skills: ['New Skill'] }] }));
  return <section className="admin-panel"><div className="panel-title"><h2>Skill categories</h2><button className="button primary small" onClick={add}><Plus size={16} /> Add Category</button></div><div className="form-grid">{store.expertise.map(category => <div className="skill-editor" key={category.id}><Field label="Category name" value={category.name} onChange={v => update(category.id, 'name', v)} /><Field label="Skills (comma separated)" value={category.skills.join(', ')} onChange={v => update(category.id, 'skills', v.split(',').map(skill => skill.trim()).filter(Boolean))} /><button className="danger-button" onClick={() => setStore(prev => ({ ...prev, expertise: prev.expertise.filter(item => item.id !== category.id) }))}><Trash2 size={15} /> Delete</button></div>)}</div></section>;
}

function BackgroundEditor({ store, setStore }) {
  const settings = store.settings;
  const update = (key, value) => setStore(prev => ({ ...prev, settings: { ...prev.settings, [key]: value } }));
  const updateVariation = (section, value) => setStore(prev => ({ ...prev, settings: { ...prev.settings, variations: { ...prev.settings.variations, [section]: value } } }));
  const sections = ['home','about','projects','achievements','expertise','events','contact'];
  const paletteKeys = [['powder','Powder Blue'],['soft','Soft Blue'],['blush','Blush Pink'],['accent','Accent Blue'],['heading','Heading'],['text','Text']];
  return <div className="panel-grid"><section className="admin-panel"><h2>Dynamic background mode</h2><div className="segmented">{[['random','Random'],['time','Time'],['section','Section'],['manual','Manual']].map(([value,label]) => <button className={settings.mode === value ? 'active' : ''} onClick={() => update('mode', value)} key={value}>{label}</button>)}</div><div className="switch-row"><div><strong>Animations</strong><small>Enable decorative motion</small></div><input type="checkbox" checked={settings.animations} onChange={event => update('animations', event.target.checked)} /></div><label className="admin-field">Animation intensity<select value={settings.intensity} onChange={event => update('intensity', event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><h2>Section previews</h2><div className="variation-grid">{sections.map(section => <label className="admin-field" key={section}>{section}<select value={settings.variations[section]} onChange={event => updateVariation(section, event.target.value)}><option value={section === 'home' ? 'sunrise' : section === 'about' ? 'spring' : section === 'projects' ? 'circuits' : section === 'achievements' ? 'golden' : section === 'expertise' ? 'nodes' : section === 'events' ? 'sky' : 'nebula'}>{settings.variations[section]}</option><option value="alternate">alternate</option></select></label>)}</div></section><section className="admin-panel"><h2>Colour palette</h2><div className="palette-grid">{paletteKeys.map(([key,label]) => <label key={key}><span>{label}</span><input type="color" value={settings.palette[key]} onChange={event => setStore(prev => ({ ...prev, settings: { ...prev.settings, palette: { ...prev.settings.palette, [key]: event.target.value } } }))} /></label>)}</div><button className="danger-outline" onClick={() => setStore(prev => ({ ...prev, settings: structuredClone(defaults.settings) }))}>Reset background settings</button></section></div>;
}

export default function App() {
  const [store, setStore] = useState(loadStore);
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => saveStore(store), [store]);
  useEffect(() => {
    const handler = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  useEffect(() => {
    const selectionsKey = 'sivasankari.visit.backgrounds';
    const options = {
      home: ['sunrise', 'afternoon', 'evening', 'night'], about: ['spring', 'summer', 'autumn', 'winter'],
      projects: ['circuits', 'alternate'], achievements: ['golden', 'alternate'], expertise: ['nodes', 'alternate'],
      events: ['sky', 'alternate'], contact: ['nebula', 'alternate']
    };
    const variations = Object.fromEntries(Object.entries(options).map(([section, values]) =>
      [section, values[Math.floor(Math.random() * values.length)]]
    ));
    sessionStorage.setItem(selectionsKey, JSON.stringify(variations));
    setStore(prev => prev.settings.mode === 'random'
      ? { ...prev, settings: { ...prev.settings, variations } }
      : prev
    );
  }, []);
  return route === '#/admin' ? <Admin store={store} setStore={setStore} /> : <PublicPortfolio store={store} setStore={setStore} />;
}
