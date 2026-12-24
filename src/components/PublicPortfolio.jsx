import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, Award, BookOpen, Brain, CalendarDays, Camera, CheckCircle2,
  ChevronRight, CircuitBoard, Clock, Code2, Compass, Cpu, Download,
  ExternalLink, FileBadge, FlaskConical, Globe, GraduationCap, Handshake,
  Lightbulb, Mail, Menu, MessageSquare, Moon, Phone, Presentation,
  RefreshCw, Search, Settings, Sparkles, Sun, Target, Trophy, Upload,
  UserRound, Users, Wrench, X,
} from 'lucide-react';
import { resolveThemeMeta } from '../data/defaults.js';
import { useMedia } from '../utils/storage.js';
import { timeInfo } from '../utils/time.js';
import { BackgroundLayer } from './BackgroundLayer.jsx';
import { AboutGalaxyStage } from './AboutGalaxyStage.jsx';
import { AchievementsHallStage } from './AchievementsHallStage.jsx';
import {
  CertificateViewer,
  MediaImage,
  Modal,
  SectionHeading,
  TiltCard,
} from './UI.jsx';
import { PhotoCropEditor } from './PhotoCropEditor.jsx';

const SKILL_ICON_MAP = {
  code: Code2,
  cpu: Cpu,
  flask: FlaskConical,
  globe: Globe,
  wrench: Wrench,
  message: MessageSquare,
  sparkles: Sparkles,
  lightbulb: Lightbulb,
  users: Users,
  compass: Compass,
  clock: Clock,
  refresh: RefreshCw,
  brain: Brain,
  target: Target,
  handshake: Handshake,
  presentation: Presentation,
  book: BookOpen,
};

function GreetingClockWidget() {
  const [now, setNow] = useState(() => timeInfo());
  useEffect(() => {
    const id = setInterval(() => setNow(timeInfo()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hero-greeting-widget" aria-label="Local greeting, date and live clock in India">
      <div className="greeting-icon-orb">
        {now.period === 'night' ? <Moon size={20} /> : <Sun size={20} />}
      </div>
      <div className="greeting-copy">
        <strong className="greeting-title">{now.greeting}</strong>
        <span className="greeting-date">{now.date}</span>
      </div>
      <div className="greeting-clock-pill">
        <Clock size={14} />
        <span className="greeting-clock-digits">{now.time}</span>
      </div>
    </div>
  );
}

function CgpaBadge({ cgpa, scale = '10.0', label = 'Current CGPA' }) {
  const numeric = Math.min(Math.max(parseFloat(cgpa) || 0, 0), parseFloat(scale) || 10);
  const ratio = numeric / (parseFloat(scale) || 10);
  const circumference = 2 * Math.PI * 30;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="hero-cgpa-card" aria-label={`${label}: ${cgpa} out of ${scale}`}>
      <div className="cgpa-ring-wrap">
        <svg className="cgpa-ring" viewBox="0 0 72 72">
          <circle className="cgpa-ring-track" cx="36" cy="36" r="30" />
          <circle
            className="cgpa-ring-fill"
            cx="36"
            cy="36"
            r="30"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="cgpa-ring-value">{cgpa || '—'}</span>
      </div>
      <div className="cgpa-copy">
        <span className="cgpa-eyebrow">{label}</span>
        <strong className="cgpa-big">{cgpa || '—'} CGPA</strong>
        <small>Out of {scale}</small>
      </div>
    </div>
  );
}

function Navbar({ store, active, onNavigate, menu, setMenu, resumeUrl, resumeName }) {
  const visible = store.sections.filter(section => section.visible);

  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Primary navigation">
        <button type="button" className="brand" onClick={() => onNavigate('home')}>
          <span className="brand-mark">S</span>
          <span className="brand-name">{store.profile.name}</span>
        </button>

        <button
          type="button"
          className="menu-button"
          onClick={() => setMenu(!menu)}
          aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menu}
        >
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`nav-links ${menu ? 'open' : ''}`}>
          {visible.map(section => (
            <button
              type="button"
              key={section.id}
              className={active === section.id ? 'active' : ''}
              onClick={() => onNavigate(section.id)}
            >
              {section.label}
            </button>
          ))}
          {resumeUrl ? (
            <a
              className="nav-resume-btn"
              href={resumeUrl}
              download={resumeName || 'Sivasankari-Resume.pdf'}
            >
              <Download size={14} /> Resume
            </a>
          ) : (
            <a className="nav-resume-btn" href="#/admin" title="Manage portfolio in Admin Dashboard">
              <Settings size={14} /> Admin
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}

export function PublicPortfolio({ store, setStore, onNotify, sessionHomeScene }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [period, setPeriod] = useState(() => timeInfo().period);
  const [projectModal, setProjectModal] = useState(null);
  const [certModal, setCertModal] = useState(null);
  const [photoModal, setPhotoModal] = useState(false);
  const [domainFilter, setDomainFilter] = useState('All Projects');
  const [projectQuery, setProjectQuery] = useState('');
  const [achievementTab, setAchievementTab] = useState('all');

  const profileMedia = useMedia(store.profileImage);
  const resumeMedia = useMedia(store.resume);

  // Update day period every minute for time-based sky theme
  useEffect(() => {
    const id = setInterval(() => setPeriod(timeInfo().period), 60000);
    return () => clearInterval(id);
  }, []);

  // Track active section reliably without layout shift
  useEffect(() => {
    const visibleSections = store.sections.filter(item => item.visible);
    const elements = visibleSections.map(s => document.getElementById(s.id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      entries => {
        const intersecting = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (intersecting[0]?.target?.id) {
          setActive(intersecting[0].target.id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0, 0.25, 0.5] }
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [store.sections]);

  // Subtle GPU-only reveal on scroll (never shifts layout heights)
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal-block');
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [store.sections]);

  const activeTheme = useMemo(
    () => resolveThemeMeta(active, store.settings, period, sessionHomeScene),
    [active, store.settings, period, sessionHomeScene]
  );

  const visibleProjects = useMemo(
    () => store.projects.filter(p => p.visible !== false),
    [store.projects]
  );

  const domains = useMemo(() => {
    const set = new Set();
    visibleProjects.forEach(p => {
      if (p.domain) set.add(p.domain);
    });
    return ['All Projects', ...Array.from(set)];
  }, [visibleProjects]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    return visibleProjects.filter(project => {
      const domainMatch = domainFilter === 'All Projects' || project.domain === domainFilter;
      if (!domainMatch) return false;
      if (!q) return true;
      return [
        project.title,
        project.domain,
        project.type,
        project.technologies,
        project.description,
      ]
        .filter(Boolean)
        .some(field => field.toLowerCase().includes(q));
    });
  }, [visibleProjects, domainFilter, projectQuery]);

  const navigate = id => {
    setMenu(false);
    setActive(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const palette = store.settings.palette;
  const rootStyle = {
    '--user-powder': palette.powder,
    '--user-soft': palette.soft,
    '--user-blush': palette.blush,
    '--user-accent': palette.accent,
    '--user-heading': palette.heading,
    '--user-text': palette.text,
  };

  const visibleCerts = useMemo(
    () => store.certifications.filter(c => c.visible !== false),
    [store.certifications]
  );
  const visibleAwards = useMemo(
    () => store.achievements.filter(a => a.visible !== false),
    [store.achievements]
  );
  const visibleParticipation = useMemo(
    () => store.participationCertificates.filter(p => p.visible !== false),
    [store.participationCertificates]
  );
  const visibleEvents = useMemo(
    () => store.events.filter(e => e.visible !== false),
    [store.events]
  );

  const achievementsTabs = [
    { id: 'all', label: 'Royal Hall (All)', envLabel: 'Royal Hall of Excellence' },
    { id: 'awards', label: `Awards & Achievements (${visibleAwards.length})`, envLabel: 'Royal Trophy Gallery' },
    { id: 'certifications', label: `Certifications (${visibleCerts.length})`, envLabel: 'Premium Certificate Gallery' },
    { id: 'events', label: `Hackathons & Events (${visibleEvents.length})`, envLabel: 'Innovation Exhibition' },
    { id: 'participation', label: `Participation (${visibleParticipation.length})`, envLabel: 'Grand Event Showcase' },
  ];

  const activeAchMeta = achievementsTabs.find(t => t.id === achievementTab) || achievementsTabs[0];
  const achTone = achievementTab === 'certifications' ? 'light' : 'dark';

  const hasDetailContent = project =>
    Boolean(project?.description || project?.technologies || project?.objectives || project?.features || project?.outcomes);

  return (
    <div
      className={`app tone-${activeTheme.tone} ${store.settings.animations ? 'motion-on' : 'motion-off'}`}
      data-theme={activeTheme.tone}
      style={rootStyle}
    >
      <BackgroundLayer section={active} themeMeta={activeTheme} settings={store.settings} />

      <Navbar
        store={store}
        active={active}
        onNavigate={navigate}
        menu={menu}
        setMenu={setMenu}
        resumeUrl={resumeMedia.url}
        resumeName={resumeMedia.name}
      />

      <main className="portfolio-main">
        {store.sections
          .filter(item => item.visible)
          .map(item => {
            if (item.id === 'home') {
              return (
                <section id="home" className="section hero-section" key="home">
                  <div className="hero-grid">
                    <div className="hero-copy">
                      <GreetingClockWidget />

                      <h1 className="hero-name">{store.profile.name}</h1>
                      <h2 className="hero-headline">{store.profile.headline}</h2>
                      <p className="hero-intro">{store.profile.intro}</p>

                      <div className="hero-actions">
                        <button type="button" className="btn btn-primary" onClick={() => navigate('projects')}>
                          Explore My Projects <ArrowRight size={17} />
                        </button>
                        {resumeMedia.url ? (
                          <a
                            id="resume-download"
                            className="btn btn-secondary"
                            href={resumeMedia.url}
                            download={resumeMedia.name || 'Sivasankari-Resume.pdf'}
                          >
                            <Download size={17} /> Download Resume
                          </a>
                        ) : (
                          <a className="btn btn-secondary" href="#/admin">
                            <Upload size={17} /> Upload Resume
                          </a>
                        )}
                        <button type="button" className="btn btn-ghost" onClick={() => navigate('contact')}>
                          Contact Me
                        </button>
                      </div>
                    </div>

                    <div className="hero-visual">
                      <div className="profile-stage">
                        <div className="profile-aura-ring" aria-hidden="true" />
                        <div className="profile-frame">
                          {profileMedia.url ? (
                            <img src={profileMedia.url} alt={store.profile.name} />
                          ) : (
                            <div className="profile-placeholder">
                              <div className="placeholder-monogram">S</div>
                              <UserRound size={58} strokeWidth={1.3} />
                              <span>Upload Your Photo</span>
                              <small>via Admin Studio</small>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="profile-edit-trigger"
                          onClick={() => setPhotoModal(true)}
                          title="Upload, crop, reposition, or remove profile photo"
                          aria-label="Edit profile photo"
                        >
                          <Camera size={17} />
                        </button>

                        <CgpaBadge
                          cgpa={store.profile.cgpa}
                          scale={store.profile.cgpaScale}
                          label={store.profile.cgpaLabel}
                        />
                        <div className="hero-scene-chip">
                          <Sparkles size={13} />
                          <span>{activeTheme.label}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );
            }

            if (item.id === 'about') {
              return (
                <section id="about" className="section about-galaxy-section tone-dark reveal-block" key="about">
                  <AboutGalaxyStage
                    customBgKey={store.settings.customBackgrounds?.about?.file || ''}
                    animations={store.settings.animations}
                    intensity={store.settings.intensity}
                  />
                  <div className="section-stage-foreground">
                    <div className="section-env-badge galaxy-badge">
                      <Sparkles size={13} />
                      <span>Galaxy of Success</span>
                    </div>
                    <SectionHeading
                      eyebrow="01 / Profile"
                      title={item.title}
                      subtitle="Personality, ambitions, academic foundation, and learning journey."
                    />
                    <div className="about-grid">
                      <div className="glass-surface cosmic-glass about-main-card">
                        <p className="about-lead">{store.profile.intro}</p>
                        <div className="info-grid">
                          {[
                            ['Name', store.profile.name],
                            ['Current CGPA', `${store.profile.cgpa} / ${store.profile.cgpaScale || '10.0'}`],
                            ['Father', store.profile.father],
                            ['Mother', store.profile.mother],
                            ['College', store.profile.college],
                            ['Department', store.profile.department],
                            ['Current Year', store.profile.year],
                            ['School', store.profile.school],
                          ].map(([label, value]) => (
                            <div className="info-item" key={label}>
                              <small>{label}</small>
                              <strong>{value}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="glass-surface cosmic-glass timeline-card">
                        <h3 className="card-section-title">Education Timeline</h3>
                        <div className="edu-timeline">
                          <div className="edu-item">
                            <div className="edu-icon"><CircuitBoard size={18} /></div>
                            <div>
                              <small>Undergraduate · {store.profile.year}</small>
                              <strong>{store.profile.department}</strong>
                              <span>{store.profile.college}</span>
                              <span className="edu-cgpa-pill">CGPA: {store.profile.cgpa}</span>
                            </div>
                          </div>
                          <div className="edu-item">
                            <div className="edu-icon"><GraduationCap size={18} /></div>
                            <div>
                              <small>Higher Secondary</small>
                              <strong>{store.profile.school}</strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );
            }

            if (item.id === 'projects') {
              return (
                <section id="projects" className="section reveal-block" key="projects">
                  <SectionHeading
                    eyebrow="02 / Work & Research"
                    title={item.title}
                    subtitle={`Showing ${filteredProjects.length} of ${visibleProjects.length} projects across ${domains.length - 1} domains.`}
                  />

                  <div className="projects-toolbar glass-surface">
                    <div className="search-box">
                      <Search size={18} />
                      <input
                        type="search"
                        value={projectQuery}
                        onChange={e => setProjectQuery(e.target.value)}
                        placeholder="Search projects by name, domain, type, or technology…"
                        aria-label="Search projects"
                      />
                      {projectQuery && (
                        <button type="button" className="search-clear" onClick={() => setProjectQuery('')} aria-label="Clear search">
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    <div className="domain-filters" role="tablist" aria-label="Filter projects by domain">
                      {domains.map(domain => {
                        const count =
                          domain === 'All Projects'
                            ? visibleProjects.length
                            : visibleProjects.filter(p => p.domain === domain).length;
                        return (
                          <button
                            type="button"
                            key={domain}
                            role="tab"
                            aria-selected={domainFilter === domain}
                            className={`filter-pill ${domainFilter === domain ? 'active' : ''}`}
                            onClick={() => setDomainFilter(domain)}
                          >
                            <span>{domain}</span>
                            <em>{count}</em>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredProjects.length === 0 ? (
                    <div className="glass-surface empty-state">
                      <Search size={32} />
                      <h3>No matching projects found</h3>
                      <p>Try a different keyword or select “All Projects” to view the full gallery.</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setDomainFilter('All Projects');
                          setProjectQuery('');
                        }}
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="project-grid">
                      {filteredProjects.map((project, index) => (
                        <TiltCard className="project-card glass-surface" key={project.id}>
                          <div className="project-media">
                            <MediaImage
                              fileKey={project.image}
                              alt={project.title}
                              fallback={
                                <div className="project-placeholder">
                                  <CircuitBoard size={34} strokeWidth={1.5} />
                                  <span>{String(index + 1).padStart(2, '0')}</span>
                                </div>
                              }
                            />
                            <span className="project-type-badge">{project.type}</span>
                          </div>

                          <div className="project-body">
                            <span className="project-domain">{project.domain}</span>
                            <h3>{project.title}</h3>
                            {project.description ? (
                              <p className="project-desc">{project.description}</p>
                            ) : (
                              <p className="project-desc is-muted">
                                Details can be added from the Admin Dashboard.
                              </p>
                            )}
                            {project.technologies && (
                              <div className="chip-row">
                                {project.technologies
                                  .split(',')
                                  .map(t => t.trim())
                                  .filter(Boolean)
                                  .slice(0, 4)
                                  .map(tech => (
                                    <span className="meta-chip" key={tech}>{tech}</span>
                                  ))}
                              </div>
                            )}
                            <button
                              type="button"
                              className="card-link-btn"
                              onClick={() => setProjectModal(project)}
                            >
                              View Details <ChevronRight size={16} />
                            </button>
                          </div>
                        </TiltCard>
                      ))}
                    </div>
                  )}
                </section>
              );
            }

            if (item.id === 'achievements') {
              return (
                <section
                  id="achievements"
                  className={`section achievements-hall-section tone-${achTone} reveal-block`}
                  key="achievements"
                >
                  <AchievementsHallStage
                    activeTab={achievementTab}
                    categoryBgKeys={store.settings.achievementBackgrounds || {}}
                    animations={store.settings.animations}
                    intensity={store.settings.intensity}
                  />
                  <div className="section-stage-foreground">
                    <div className="ach-header-row">
                      <SectionHeading
                        eyebrow="03 / Recognition"
                        title={item.title}
                        subtitle="Certifications, awards, hackathons, and participation showcased inside bespoke 3D galleries."
                      />
                      <div className="section-env-badge royal-badge">
                        <Trophy size={14} />
                        <span>{activeAchMeta.envLabel}</span>
                      </div>
                    </div>

                    <div className="category-tabs ach-sticky-tabs" role="tablist" aria-label="Achievement categories">
                      {achievementsTabs.map(tab => (
                        <button
                          type="button"
                          key={tab.id}
                          role="tab"
                          aria-selected={achievementTab === tab.id}
                          className={`filter-pill ach-tab-pill ${achievementTab === tab.id ? 'active' : ''}`}
                          onClick={() => setAchievementTab(tab.id)}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Dynamic animated category showcase — smooth crossfade, stable layout */}
                    <div className="ach-showcase-panel" key={achievementTab}>
                      {/* A. Awards & Achievements — Royal Trophy Gallery */}
                      {(achievementTab === 'all' || achievementTab === 'awards') && (
                        <div className="achievement-subgroup">
                          <h3 className="subgroup-title"><Trophy size={20} /> Awards & Achievements</h3>
                          <div className="awards-grid">
                            {visibleAwards.map((award, index) => (
                              <TiltCard className="award-card royal-award-card glass-surface" key={award.id}>
                                <span className="award-glint" aria-hidden="true" />
                                <div className="award-top">
                                  <div className="award-trophy-wrap"><Trophy size={24} /></div>
                                  <span className="award-index">{String(index + 1).padStart(2, '0')}</span>
                                </div>
                                <span className="award-prize">{award.prize}</span>
                                <h4>{award.event}</h4>
                                <strong className="award-inst">{award.institution}</strong>
                                <p className="award-desc">{award.description}</p>
                                {award.certificate && (
                                  <button
                                    type="button"
                                    className="card-link-btn"
                                    onClick={() => setCertModal({ title: `${award.prize} – ${award.event}`, subtitle: award.institution, fileKey: award.certificate })}
                                  >
                                    View Certificate <ChevronRight size={16} />
                                  </button>
                                )}
                              </TiltCard>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* B. Certifications — Premium Framed Certificate Gallery */}
                      {(achievementTab === 'all' || achievementTab === 'certifications') && (
                        <div className="achievement-subgroup">
                          <h3 className="subgroup-title"><FileBadge size={20} /> Certifications</h3>
                          <div className="cert-grid">
                            {visibleCerts.map(cert => (
                              <TiltCard className="cert-card framed-cert-card glass-surface" key={cert.id}>
                                <div className="cert-mat-border">
                                  <div className="cert-frame-preview">
                                    <MediaImage
                                      fileKey={cert.certificate}
                                      alt={cert.name}
                                      fallback={
                                        <div className="cert-placeholder">
                                          <FileBadge size={34} strokeWidth={1.4} />
                                          <span className="cert-platform-stamp">{cert.platform || 'Certificate'}</span>
                                          <small>Upload certificate in Admin Studio</small>
                                        </div>
                                      }
                                    />
                                    <span className="cert-platform-pill">{cert.platform}</span>
                                  </div>
                                </div>
                                <div className="cert-card-body">
                                  <h4>{cert.name}</h4>
                                  <div className="cert-meta-row">
                                    {cert.score && <span className="cert-score-badge">Score: {cert.score}</span>}
                                    {cert.issued && <span className="meta-chip">{cert.issued}</span>}
                                  </div>
                                  {cert.note && <p className="cert-note">{cert.note}</p>}
                                  <button
                                    type="button"
                                    className="card-link-btn"
                                    onClick={() => setCertModal({ title: cert.name, subtitle: `${cert.platform}${cert.score ? ` · Score: ${cert.score}` : ''}`, fileKey: cert.certificate })}
                                  >
                                    View Certificate <ChevronRight size={16} />
                                  </button>
                                </div>
                              </TiltCard>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* C. Hackathons & Events — Innovation Exhibition */}
                      {(achievementTab === 'all' || achievementTab === 'events') && (
                        <div className="achievement-subgroup">
                          <h3 className="subgroup-title"><CalendarDays size={20} /> Hackathons & Events</h3>
                          <div className="awards-grid">
                            {visibleEvents.map((ev, index) => (
                              <TiltCard className="award-card expo-card glass-surface" key={ev.id}>
                                {ev.photo && (
                                  <div className="card-thumb-strip">
                                    <MediaImage fileKey={ev.photo} alt={ev.name} />
                                  </div>
                                )}
                                <div className="award-top">
                                  <div className="award-trophy-wrap expo-icon"><CalendarDays size={22} /></div>
                                  <span className="award-index">{String(index + 1).padStart(2, '0')}</span>
                                </div>
                                <span className="award-prize">{ev.date}</span>
                                <h4>{ev.name}</h4>
                                <strong className="award-inst">{ev.institution}</strong>
                                <p className="award-desc">{ev.description}</p>
                                {ev.certificate && (
                                  <button
                                    type="button"
                                    className="card-link-btn"
                                    onClick={() => setCertModal({ title: ev.name, subtitle: ev.institution, fileKey: ev.certificate })}
                                  >
                                    View Certificate <ChevronRight size={16} />
                                  </button>
                                )}
                              </TiltCard>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* D. Participation — Grand Event Showcase */}
                      {(achievementTab === 'all' || achievementTab === 'participation') && (
                        <div className="achievement-subgroup">
                          <h3 className="subgroup-title"><Award size={20} /> Participation</h3>
                          {visibleParticipation.length === 0 ? (
                            <div className="glass-surface empty-state compact-empty">
                              <Award size={28} />
                              <div>
                                <strong>Ready for your participation certificates</strong>
                                <p>Add participation, workshop, and technical event certificates through Admin Studio.</p>
                              </div>
                              <a href="#/admin" className="btn btn-secondary btn-sm">Open Admin</a>
                            </div>
                          ) : (
                            <div className="cert-grid">
                              {visibleParticipation.map(pc => (
                                <TiltCard className="cert-card showcase-cert-card glass-surface" key={pc.id}>
                                  <div className="cert-mat-border">
                                    <div className="cert-frame-preview">
                                      <MediaImage
                                        fileKey={pc.certificate || pc.photo}
                                        alt={pc.title}
                                        fallback={
                                          <div className="cert-placeholder">
                                            <Award size={32} strokeWidth={1.4} />
                                            <span className="cert-platform-stamp">{pc.category || 'Participation'}</span>
                                            <small>Upload certificate in Admin Studio</small>
                                          </div>
                                        }
                                      />
                                      <span className="cert-platform-pill">{pc.category || 'Participation'}</span>
                                    </div>
                                  </div>
                                  <div className="cert-card-body">
                                    <h4>{pc.title}</h4>
                                    {pc.issuer && <span className="award-inst">{pc.issuer}</span>}
                                    {pc.date && <small className="cert-date">{pc.date}</small>}
                                    {pc.description && <p className="cert-note">{pc.description}</p>}
                                    <button
                                      type="button"
                                      className="card-link-btn"
                                      onClick={() => setCertModal({ title: pc.title, subtitle: `${pc.category || 'Participation'}${pc.issuer ? ` · ${pc.issuer}` : ''}`, fileKey: pc.certificate })}
                                    >
                                      View Certificate <ChevronRight size={16} />
                                    </button>
                                  </div>
                                </TiltCard>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            }

            if (item.id === 'technical-skills') {
              return (
                <section id="technical-skills" className="section reveal-block" key="technical-skills">
                  <SectionHeading
                    eyebrow="04 / Technical Expertise"
                    title={item.title}
                    subtitle="Core programming, electronics, research, web development, and tools — editable in the Admin Dashboard."
                  />
                  <div className="tech-skills-grid">
                    {store.technicalSkills.map((category, idx) => {
                      const Icon = SKILL_ICON_MAP[category.icon] || Cpu;
                      return (
                        <TiltCard className="tech-skill-card glass-surface" key={category.id}>
                          <div className="skill-card-head">
                            <div className="skill-icon-box"><Icon size={22} /></div>
                            <span className="skill-index">{String(idx + 1).padStart(2, '0')}</span>
                          </div>
                          <h3>{category.name}</h3>
                          <div className="skill-tag-list">
                            {category.skills.length === 0 ? (
                              <span className="muted-inline">Add entries via Admin Dashboard</span>
                            ) : (
                              category.skills.map(skill => (
                                <span className="tech-tag" key={skill.id || skill.name}>
                                  <span>{skill.name}</span>
                                  {skill.level && <em>{skill.level}</em>}
                                </span>
                              ))
                            )}
                          </div>
                        </TiltCard>
                      );
                    })}
                  </div>
                </section>
              );
            }

            if (item.id === 'hard-skills') {
              return (
                <section id="hard-skills" className="section reveal-block" key="hard-skills">
                  <SectionHeading
                    eyebrow="05 / Engineering Capabilities"
                    title={item.title}
                    subtitle="Practical engineering and development competencies across hardware, software, and research."
                  />
                  <div className="hard-skills-grid">
                    {store.hardSkills.map((skill, idx) => (
                      <TiltCard className="hard-skill-card glass-surface" key={skill.id}>
                        <div className="hard-skill-top">
                          <span className="hard-skill-num">{String(idx + 1).padStart(2, '0')}</span>
                          {skill.category && <span className="meta-chip">{skill.category}</span>}
                        </div>
                        <h3>{skill.name}</h3>
                        {skill.note && <p>{skill.note}</p>}
                        <div className="hard-skill-accent" aria-hidden="true" />
                      </TiltCard>
                    ))}
                  </div>
                </section>
              );
            }

            if (item.id === 'soft-skills') {
              return (
                <section id="soft-skills" className="section reveal-block" key="soft-skills">
                  <SectionHeading
                    eyebrow="06 / Interpersonal Strengths"
                    title={item.title}
                    subtitle="Collaboration, leadership, communication, and continuous learning strengths."
                  />
                  <div className="soft-skills-grid">
                    {store.softSkills.map(skill => {
                      const Icon = SKILL_ICON_MAP[skill.icon] || Sparkles;
                      return (
                        <TiltCard className="soft-skill-card glass-surface" key={skill.id}>
                          <div className="soft-skill-icon"><Icon size={22} /></div>
                          <h3>{skill.name}</h3>
                          {skill.note && <p>{skill.note}</p>}
                        </TiltCard>
                      );
                    })}
                  </div>
                </section>
              );
            }

            if (item.id === 'events') {
              return (
                <section id="events" className="section reveal-block" key="events">
                  <SectionHeading
                    eyebrow="07 / Journey"
                    title={item.title}
                    subtitle="Competitions, hackathons, and technical events participated in."
                  />
                  <div className="events-timeline">
                    {store.events.map((ev, index) => (
                      <article className="event-item" key={ev.id}>
                        <div className="event-marker">
                          <span>{String(index + 1).padStart(2, '0')}</span>
                        </div>
                        <div className="event-card glass-surface">
                          <div className="event-content">
                            <span className="meta-chip">{ev.date}</span>
                            <h3>{ev.name}</h3>
                            <strong className="event-inst">{ev.institution}</strong>
                            <p>{ev.description}</p>
                            {ev.certificate && (
                              <button
                                type="button"
                                className="card-link-btn"
                                onClick={() => setCertModal({ title: ev.name, subtitle: ev.institution, fileKey: ev.certificate })}
                              >
                                View Certificate <ChevronRight size={16} />
                              </button>
                            )}
                          </div>
                          {ev.photo && (
                            <div className="event-photo-wrap">
                              <MediaImage fileKey={ev.photo} alt={ev.name} />
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            }

            if (item.id === 'contact') {
              return (
                <section id="contact" className="section reveal-block" key="contact">
                  <SectionHeading
                    eyebrow="08 / Connect"
                    title={item.title}
                    subtitle="For academic opportunities, collaborations, research discussions, and project conversations."
                  />
                  <div className="contact-grid">
                    <div className="glass-surface contact-info-card">
                      <h3>Get in Touch</h3>
                      <p>Reach out through any of the links below or send a message using the form.</p>
                      <div className="contact-links">
                        {store.profile.email && (
                          <a href={`mailto:${store.profile.email}`}>
                            <Mail size={18} /> <span>{store.profile.email}</span>
                          </a>
                        )}
                        {store.profile.linkedin && (
                          <a href={store.profile.linkedin} target="_blank" rel="noreferrer">
                            <ExternalLink size={18} /> <span>LinkedIn</span>
                          </a>
                        )}
                        {store.profile.github && (
                          <a href={store.profile.github} target="_blank" rel="noreferrer">
                            <ExternalLink size={18} /> <span>GitHub</span>
                          </a>
                        )}
                        {store.profile.phone && (
                          <a href={`tel:${store.profile.phone}`}>
                            <Phone size={18} /> <span>{store.profile.phone}</span>
                          </a>
                        )}
                        {!store.profile.email && !store.profile.linkedin && !store.profile.github && !store.profile.phone && (
                          <p className="muted-inline">
                            Contact details can be added from the Admin Dashboard.
                          </p>
                        )}
                      </div>
                    </div>

                    <form
                      className="glass-surface contact-form"
                      onSubmit={event => {
                        event.preventDefault();
                        onNotify?.('Demo form submitted locally (no email backend configured).', 'info');
                      }}
                    >
                      <div className="form-two-col">
                        <label>
                          Name
                          <input required placeholder="Your name" />
                        </label>
                        <label>
                          Email
                          <input required type="email" placeholder="you@example.com" />
                        </label>
                      </div>
                      <label>
                        Subject
                        <input placeholder="What would you like to discuss?" />
                      </label>
                      <label>
                        Message
                        <textarea required rows="5" placeholder="Write your message" />
                      </label>
                      <p className="demo-note">
                        Demo form: no backend or email service is configured, so messages are not sent externally.
                      </p>
                      <button className="btn btn-primary" type="submit">
                        Send Demo Message <ArrowRight size={16} />
                      </button>
                    </form>
                  </div>
                </section>
              );
            }

            return null;
          })}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p>© {new Date().getFullYear()} {store.profile.name} · {store.profile.department}</p>
          <a href="#/admin" className="footer-admin-link">
            <Settings size={14} /> Admin Dashboard
          </a>
        </div>
      </footer>

      <a href="#/admin" className="floating-admin-pill" title="Open Admin Dashboard">
        <Settings size={16} />
        <span>Customize</span>
      </a>

      {/* Project Detail Modal */}
      {projectModal && (
        <Modal title={projectModal.title} onClose={() => setProjectModal(null)} wide>
          <div className="project-modal-layout">
            <div className="project-modal-image">
              <MediaImage
                fileKey={projectModal.image}
                alt={projectModal.title}
                fallback={
                  <div className="project-placeholder modal-placeholder">
                    <CircuitBoard size={44} strokeWidth={1.4} />
                    <span>Project image can be uploaded in Admin</span>
                  </div>
                }
              />
            </div>

            <div className="project-modal-badges">
              <span className="meta-chip strong-chip">{projectModal.domain}</span>
              <span className="meta-chip">{projectModal.type}</span>
            </div>

            {hasDetailContent(projectModal) ? (
              <div className="project-detail-blocks">
                {projectModal.description && (
                  <div className="detail-block">
                    <h4>Description</h4>
                    <p>{projectModal.description}</p>
                  </div>
                )}
                {projectModal.technologies && (
                  <div className="detail-block">
                    <h4>Technologies</h4>
                    <div className="chip-row">
                      {projectModal.technologies
                        .split(',')
                        .map(t => t.trim())
                        .filter(Boolean)
                        .map(t => <span className="meta-chip" key={t}>{t}</span>)}
                    </div>
                  </div>
                )}
                {projectModal.objectives && (
                  <div className="detail-block">
                    <h4>Objectives</h4>
                    <p>{projectModal.objectives}</p>
                  </div>
                )}
                {projectModal.features && (
                  <div className="detail-block">
                    <h4>Features</h4>
                    <p>{projectModal.features}</p>
                  </div>
                )}
                {projectModal.outcomes && (
                  <div className="detail-block">
                    <h4>Outcomes</h4>
                    <p>{projectModal.outcomes}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="detail-empty-note">
                <CheckCircle2 size={20} />
                <p>
                  Description, technologies, objectives, features, outcomes, and project images have not been added yet. You can update them anytime from the <strong>Admin Dashboard</strong>.
                </p>
              </div>
            )}

            <div className="modal-footer-actions">
              <a href="#/admin" className="btn btn-secondary btn-sm">
                <Settings size={14} /> Edit in Admin Dashboard
              </a>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setProjectModal(null)}>
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Certificate Viewer Modal */}
      {certModal && (
        <Modal title={certModal.title} onClose={() => setCertModal(null)} wide>
          {certModal.subtitle && <p className="cert-modal-subtitle">{certModal.subtitle}</p>}
          <CertificateViewer fileKey={certModal.fileKey} title={certModal.title} />
        </Modal>
      )}

      {/* Quick Profile Photo Upload/Crop/Reposition Modal */}
      {photoModal && (
        <Modal title="Profile Photo — Upload, Crop & Reposition" onClose={() => setPhotoModal(false)} wide>
          <PhotoCropEditor
            currentKey={store.profileImage}
            originalKey={store.profileImageOriginal}
            onSave={({ profileImage, profileImageOriginal }) =>
              setStore(prev => ({ ...prev, profileImage, profileImageOriginal }))
            }
            onRemove={() =>
              setStore(prev => ({ ...prev, profileImage: '', profileImageOriginal: '' }))
            }
            onNotify={onNotify}
          />
        </Modal>
      )}
    </div>
  );
}
