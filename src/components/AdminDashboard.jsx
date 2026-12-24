import React, { useState } from 'react';
import {
  ArrowDown, ArrowUp, Award, Download, Edit3, ExternalLink, Eye, EyeOff,
  FolderKanban, Layers, Palette, Plus, RotateCcw,
  Trash2, Upload, UserRound, Wrench, CalendarDays,
} from 'lucide-react';
import { defaults, THEME_CATALOG } from '../data/defaults.js';
import { deleteFile, detectImageTone, exportPublishedStore } from '../utils/storage.js';
import { FileUploader } from './UI.jsx';
import { PhotoCropEditor } from './PhotoCropEditor.jsx';

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function moveItem(list, index, direction) {
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

function Field({ label, value, onChange, textarea = false, type = 'text', placeholder = '', rows = 3 }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {textarea ? (
        <textarea
          rows={rows}
          value={value ?? ''}
          placeholder={placeholder}
          onChange={event => onChange(event.target.value)}
        />
      ) : (
        <input
          type={type}
          value={value ?? ''}
          placeholder={placeholder}
          onChange={event => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

function ReorderControls({ index, total, onMoveUp, onMoveDown }) {
  return (
    <div className="reorder-btns">
      <button type="button" disabled={index === 0} onClick={onMoveUp} title="Move up" aria-label="Move up">
        <ArrowUp size={14} />
      </button>
      <button type="button" disabled={index === total - 1} onClick={onMoveDown} title="Move down" aria-label="Move down">
        <ArrowDown size={14} />
      </button>
    </div>
  );
}

function ProfileTab({ store, setStore, onNotify }) {
  const updateProfile = (key, value) =>
    setStore(prev => ({ ...prev, profile: { ...prev.profile, [key]: value } }));

  return (
    <div className="admin-two-col">
      <section className="admin-panel">
        <h2>Personal Information & CGPA</h2>
        <div className="admin-form-grid">
          <Field label="Full Name" value={store.profile.name} onChange={v => updateProfile('name', v)} />
          <Field label="Headline" value={store.profile.headline} onChange={v => updateProfile('headline', v)} />
          <div className="full-span">
            <Field
              label="Professional Introduction"
              textarea
              rows={4}
              value={store.profile.intro}
              onChange={v => updateProfile('intro', v)}
            />
          </div>
          <Field label="Current CGPA" value={store.profile.cgpa} placeholder="e.g. 9.2" onChange={v => updateProfile('cgpa', v)} />
          <Field label="CGPA Scale" value={store.profile.cgpaScale} placeholder="10.0" onChange={v => updateProfile('cgpaScale', v)} />
          <Field label="CGPA Card Label" value={store.profile.cgpaLabel} placeholder="Current CGPA" onChange={v => updateProfile('cgpaLabel', v)} />
          <Field label="Current Year" value={store.profile.year} onChange={v => updateProfile('year', v)} />
          <Field label="Department" value={store.profile.department} onChange={v => updateProfile('department', v)} />
          <Field label="College" value={store.profile.college} onChange={v => updateProfile('college', v)} />
          <Field label="School" value={store.profile.school} onChange={v => updateProfile('school', v)} />
          <Field label="Father's Name" value={store.profile.father} onChange={v => updateProfile('father', v)} />
          <Field label="Mother's Name" value={store.profile.mother} onChange={v => updateProfile('mother', v)} />
        </div>

        <h3 className="admin-subhead">Contact Links</h3>
        <div className="admin-form-grid">
          <Field label="Email" type="email" value={store.profile.email} placeholder="you@example.com" onChange={v => updateProfile('email', v)} />
          <Field label="Phone" value={store.profile.phone} placeholder="+91 ..." onChange={v => updateProfile('phone', v)} />
          <Field label="LinkedIn URL" value={store.profile.linkedin} placeholder="https://linkedin.com/in/..." onChange={v => updateProfile('linkedin', v)} />
          <Field label="GitHub URL" value={store.profile.github} placeholder="https://github.com/..." onChange={v => updateProfile('github', v)} />
        </div>
      </section>

      <section className="admin-panel admin-stack">
        <h2>Photo & Resume Files</h2>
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
        <FileUploader
          label="Resume / CV"
          accept=".pdf,.doc,.docx"
          kind="document"
          currentKey={store.resume}
          helperText="Supports PDF, DOC, or DOCX up to 15 MB."
          onSave={key => setStore(prev => ({ ...prev, resume: key }))}
          onRemove={() => setStore(prev => ({ ...prev, resume: '' }))}
          onNotify={onNotify}
        />
      </section>
    </div>
  );
}

function SectionsTab({ store, setStore }) {
  const updateSections = updater =>
    setStore(prev => ({ ...prev, sections: updater(prev.sections) }));

  return (
    <section className="admin-panel">
      <h2>Sections Order & Visibility</h2>
      <p className="admin-hint">Reorder navigation sections, rename labels or headings, or hide any section temporarily.</p>
      <div className="admin-list">
        {store.sections.map((section, index) => (
          <div className="admin-section-row" key={section.id}>
            <ReorderControls
              index={index}
              total={store.sections.length}
              onMoveUp={() => updateSections(list => moveItem(list, index, -1))}
              onMoveDown={() => updateSections(list => moveItem(list, index, 1))}
            />
            <Field
              label="Nav Label"
              value={section.label}
              onChange={v => updateSections(list => list.map(s => (s.id === section.id ? { ...s, label: v } : s)))}
            />
            <Field
              label="Section Heading"
              value={section.title}
              onChange={v => updateSections(list => list.map(s => (s.id === section.id ? { ...s, title: v } : s)))}
            />
            <button
              type="button"
              className="admin-icon-btn"
              title={section.visible ? 'Hide section' : 'Show section'}
              onClick={() =>
                updateSections(list => list.map(s => (s.id === section.id ? { ...s, visible: !s.visible } : s)))
              }
            >
              {section.visible ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectsTab({ store, setStore, onNotify }) {
  const [expanded, setExpanded] = useState(store.projects[0]?.id || '');

  const updateProject = (id, key, value) =>
    setStore(prev => ({
      ...prev,
      projects: prev.projects.map(p => (p.id === id ? { ...p, [key]: value } : p)),
    }));

  const addProject = () => {
    const newItem = {
      id: uid('p'),
      title: 'New Project',
      type: 'Developed Project',
      domain: 'Innovation',
      description: '',
      technologies: '',
      objectives: '',
      features: '',
      outcomes: '',
      image: '',
      visible: true,
    };
    setStore(prev => ({ ...prev, projects: [...prev.projects, newItem] }));
    setExpanded(newItem.id);
    onNotify?.('New project added.', 'success');
  };

  const removeProject = item => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    if (item.image) deleteFile(item.image);
    setStore(prev => ({ ...prev, projects: prev.projects.filter(p => p.id !== item.id) }));
    onNotify?.('Project deleted.', 'info');
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>Projects ({store.projects.length})</h2>
          <p className="admin-hint">Add, edit, reorder, hide, delete, and upload images for every project.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={addProject}>
          <Plus size={16} /> Add Project
        </button>
      </div>

      <div className="admin-list">
        {store.projects.map((project, index) => (
          <div className={`admin-accordion ${project.visible === false ? 'is-hidden-item' : ''}`} key={project.id}>
            <div className="admin-accordion-head">
              <ReorderControls
                index={index}
                total={store.projects.length}
                onMoveUp={() => setStore(prev => ({ ...prev, projects: moveItem(prev.projects, index, -1) }))}
                onMoveDown={() => setStore(prev => ({ ...prev, projects: moveItem(prev.projects, index, 1) }))}
              />
              <button
                type="button"
                className="accordion-title-btn"
                onClick={() => setExpanded(expanded === project.id ? '' : project.id)}
              >
                <strong>{project.title}</strong>
                <small>{project.domain} · {project.type}{project.visible === false ? ' (Hidden)' : ''}</small>
              </button>
              <button
                type="button"
                className="admin-icon-btn"
                title={project.visible === false ? 'Show project' : 'Hide project'}
                onClick={() => updateProject(project.id, 'visible', project.visible === false)}
              >
                {project.visible === false ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setExpanded(expanded === project.id ? '' : project.id)}
                aria-label="Toggle edit form"
              >
                <Edit3 size={16} />
              </button>
            </div>

            {expanded === project.id && (
              <div className="admin-accordion-body">
                <div className="admin-form-grid">
                  <Field label="Project Name" value={project.title} onChange={v => updateProject(project.id, 'title', v)} />
                  <Field label="Project Type" value={project.type} onChange={v => updateProject(project.id, 'type', v)} />
                  <Field label="Domain" value={project.domain} onChange={v => updateProject(project.id, 'domain', v)} />
                  <Field label="Technologies (comma separated)" value={project.technologies} onChange={v => updateProject(project.id, 'technologies', v)} />
                  <div className="full-span">
                    <Field label="Description" textarea value={project.description} onChange={v => updateProject(project.id, 'description', v)} />
                  </div>
                  <Field label="Objectives" textarea value={project.objectives} onChange={v => updateProject(project.id, 'objectives', v)} />
                  <Field label="Features" textarea value={project.features} onChange={v => updateProject(project.id, 'features', v)} />
                  <div className="full-span">
                    <Field label="Outcomes" textarea value={project.outcomes} onChange={v => updateProject(project.id, 'outcomes', v)} />
                  </div>
                </div>

                <FileUploader
                  label="Project Image"
                  accept="image/*"
                  kind="image"
                  currentKey={project.image}
                  onSave={key => updateProject(project.id, 'image', key)}
                  onRemove={() => updateProject(project.id, 'image', '')}
                  onNotify={onNotify}
                />

                <div className="admin-row-footer">
                  <button type="button" className="admin-btn admin-btn-danger" onClick={() => removeProject(project)}>
                    <Trash2 size={14} /> Delete Project
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function AchievementsTab({ store, setStore, onNotify }) {
  const [subTab, setSubTab] = useState('certifications');
  const [expanded, setExpanded] = useState('');

  const addCert = () => {
    const item = { id: uid('c'), name: 'New Certification', platform: 'NPTEL', score: '', issued: '', certificate: '', photo: '', note: '', visible: true };
    setStore(prev => ({ ...prev, certifications: [...prev.certifications, item] }));
    setExpanded(item.id);
    onNotify?.('Certification added.', 'success');
  };

  const addAward = () => {
    const item = { id: uid('a'), prize: 'Prize / Rank', event: 'Event Name', institution: 'Institution', description: '', certificate: '', photo: '', visible: true };
    setStore(prev => ({ ...prev, achievements: [...prev.achievements, item] }));
    setExpanded(item.id);
    onNotify?.('Award added.', 'success');
  };

  const addParticipation = () => {
    const item = { id: uid('pc'), title: 'New Certificate', category: 'Participation Certificate', issuer: '', date: '', description: '', certificate: '', photo: '', visible: true };
    setStore(prev => ({ ...prev, participationCertificates: [...prev.participationCertificates, item] }));
    setExpanded(item.id);
    onNotify?.('Participation certificate added.', 'success');
  };

  // Seamless cross-category move without losing uploaded certificate or photo!
  const moveBetweenCategories = (fromKey, targetKey, item) => {
    if (fromKey === targetKey) return;
    const title = item.title || item.event || item.name || 'Achievement';
    const institution = item.institution || item.issuer || item.platform || '';
    const desc = item.description || item.note || '';

    setStore(prev => {
      const next = { ...prev };
      next[fromKey] = prev[fromKey].filter(x => x.id !== item.id);
      if (targetKey === 'certifications') {
        next.certifications = [...prev.certifications, {
          id: item.id, name: title, platform: institution || 'NPTEL', score: item.score || '',
          issued: item.date || item.issued || '', certificate: item.certificate || '', photo: item.photo || '', note: desc, visible: item.visible !== false,
        }];
      } else if (targetKey === 'achievements') {
        next.achievements = [...prev.achievements, {
          id: item.id, prize: item.prize || 'Award', event: title, institution, description: desc,
          certificate: item.certificate || '', photo: item.photo || '', visible: item.visible !== false,
        }];
      } else if (targetKey === 'participationCertificates') {
        next.participationCertificates = [...prev.participationCertificates, {
          id: item.id, title, category: item.category || 'Participation Certificate', issuer: institution,
          date: item.date || item.issued || 'Participation', description: desc, certificate: item.certificate || '', photo: item.photo || '', visible: item.visible !== false,
        }];
      }
      return next;
    });
    setSubTab(targetKey === 'certifications' ? 'certifications' : targetKey === 'achievements' ? 'awards' : 'participation');
    setExpanded(item.id);
    onNotify?.(`Moved "${title}" to ${targetKey === 'certifications' ? 'Certifications' : targetKey === 'achievements' ? 'Awards' : 'Participation'}.`, 'success');
  };

  return (
    <section className="admin-panel">
      <div className="admin-subtabs">
        <button type="button" className={subTab === 'certifications' ? 'active' : ''} onClick={() => setSubTab('certifications')}>
          Certifications ({store.certifications.length})
        </button>
        <button type="button" className={subTab === 'awards' ? 'active' : ''} onClick={() => setSubTab('awards')}>
          Awards ({store.achievements.length})
        </button>
        <button type="button" className={subTab === 'participation' ? 'active' : ''} onClick={() => setSubTab('participation')}>
          Participation ({store.participationCertificates.length})
        </button>
      </div>

      {subTab === 'certifications' && (
        <>
          <div className="admin-panel-head">
            <h2>Certifications (NPTEL & Others)</h2>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addCert}>
              <Plus size={15} /> Add Certification
            </button>
          </div>
          <div className="admin-list">
            {store.certifications.map((cert, idx) => (
              <div className={`admin-accordion ${cert.visible === false ? 'is-hidden-item' : ''}`} key={cert.id}>
                <div className="admin-accordion-head">
                  <ReorderControls
                    index={idx}
                    total={store.certifications.length}
                    onMoveUp={() => setStore(prev => ({ ...prev, certifications: moveItem(prev.certifications, idx, -1) }))}
                    onMoveDown={() => setStore(prev => ({ ...prev, certifications: moveItem(prev.certifications, idx, 1) }))}
                  />
                  <button type="button" className="accordion-title-btn" onClick={() => setExpanded(expanded === cert.id ? '' : cert.id)}>
                    <strong>{cert.name}</strong>
                    <small>{cert.platform}{cert.score ? ` · ${cert.score}` : ''}{cert.visible === false ? ' (Hidden)' : ''}</small>
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title={cert.visible === false ? 'Show certification' : 'Hide certification'}
                    onClick={() => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, visible: c.visible === false } : c)) }))}
                  >
                    {cert.visible === false ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button type="button" className="admin-icon-btn" onClick={() => setExpanded(expanded === cert.id ? '' : cert.id)}>
                    <Edit3 size={16} />
                  </button>
                </div>
                {expanded === cert.id && (
                  <div className="admin-accordion-body">
                    <div className="admin-form-grid">
                      <Field label="Course Name" value={cert.name} onChange={v => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, name: v } : c)) }))} />
                      <Field label="Platform" value={cert.platform} onChange={v => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, platform: v } : c)) }))} />
                      <Field label="Score (%)" value={cert.score} placeholder="e.g. 72%" onChange={v => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, score: v } : c)) }))} />
                      <label className="admin-field">
                        <span>Move to Category</span>
                        <select value="certifications" onChange={e => moveBetweenCategories('certifications', e.target.value, cert)}>
                          <option value="certifications">Certifications</option>
                          <option value="achievements">Awards & Achievements</option>
                          <option value="participationCertificates">Participation</option>
                        </select>
                      </label>
                      <Field label="Date / Session" value={cert.issued} placeholder="Optional" onChange={v => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, issued: v } : c)) }))} />
                      <div className="full-span">
                        <Field label="Note" textarea value={cert.note} onChange={v => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, note: v } : c)) }))} />
                      </div>
                    </div>
                    <FileUploader
                      label="Certificate File (Image or PDF)"
                      accept="image/*,.pdf"
                      kind="certificate"
                      currentKey={cert.certificate}
                      onSave={key => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, certificate: key } : c)) }))}
                      onRemove={() => setStore(prev => ({ ...prev, certifications: prev.certifications.map(c => (c.id === cert.id ? { ...c, certificate: '' } : c)) }))}
                      onNotify={onNotify}
                    />
                    <div className="admin-row-footer">
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => {
                          if (!confirm(`Delete "${cert.name}"?`)) return;
                          if (cert.certificate) deleteFile(cert.certificate);
                          setStore(prev => ({ ...prev, certifications: prev.certifications.filter(c => c.id !== cert.id) }));
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {subTab === 'awards' && (
        <>
          <div className="admin-panel-head">
            <h2>Awards & Achievements</h2>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addAward}>
              <Plus size={15} /> Add Award
            </button>
          </div>
          <div className="admin-list">
            {store.achievements.map((award, idx) => (
              <div className={`admin-accordion ${award.visible === false ? 'is-hidden-item' : ''}`} key={award.id}>
                <div className="admin-accordion-head">
                  <ReorderControls
                    index={idx}
                    total={store.achievements.length}
                    onMoveUp={() => setStore(prev => ({ ...prev, achievements: moveItem(prev.achievements, idx, -1) }))}
                    onMoveDown={() => setStore(prev => ({ ...prev, achievements: moveItem(prev.achievements, idx, 1) }))}
                  />
                  <button type="button" className="accordion-title-btn" onClick={() => setExpanded(expanded === award.id ? '' : award.id)}>
                    <strong>{award.prize} – {award.event}</strong>
                    <small>{award.institution}{award.visible === false ? ' (Hidden)' : ''}</small>
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title={award.visible === false ? 'Show award' : 'Hide award'}
                    onClick={() => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, visible: a.visible === false } : a)) }))}
                  >
                    {award.visible === false ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button type="button" className="admin-icon-btn" onClick={() => setExpanded(expanded === award.id ? '' : award.id)}>
                    <Edit3 size={16} />
                  </button>
                </div>
                {expanded === award.id && (
                  <div className="admin-accordion-body">
                    <div className="admin-form-grid">
                      <Field label="Prize / Position" value={award.prize} onChange={v => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, prize: v } : a)) }))} />
                      <Field label="Event Name" value={award.event} onChange={v => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, event: v } : a)) }))} />
                      <Field label="Institution" value={award.institution} onChange={v => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, institution: v } : a)) }))} />
                      <label className="admin-field">
                        <span>Move to Category</span>
                        <select value="achievements" onChange={e => moveBetweenCategories('achievements', e.target.value, award)}>
                          <option value="achievements">Awards & Achievements</option>
                          <option value="certifications">Certifications</option>
                          <option value="participationCertificates">Participation</option>
                        </select>
                      </label>
                      <div className="full-span">
                        <Field label="Description" textarea value={award.description} onChange={v => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, description: v } : a)) }))} />
                      </div>
                    </div>
                    <FileUploader
                      label="Award Certificate (Image or PDF)"
                      accept="image/*,.pdf"
                      kind="certificate"
                      currentKey={award.certificate}
                      onSave={key => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, certificate: key } : a)) }))}
                      onRemove={() => setStore(prev => ({ ...prev, achievements: prev.achievements.map(a => (a.id === award.id ? { ...a, certificate: '' } : a)) }))}
                      onNotify={onNotify}
                    />
                    <div className="admin-row-footer">
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => {
                          if (!confirm(`Delete "${award.event}"?`)) return;
                          if (award.certificate) deleteFile(award.certificate);
                          setStore(prev => ({ ...prev, achievements: prev.achievements.filter(a => a.id !== award.id) }));
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {subTab === 'participation' && (
        <>
          <div className="admin-panel-head">
            <h2>Participation, Workshop & Technical Event Certificates</h2>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addParticipation}>
              <Plus size={15} /> Add Certificate
            </button>
          </div>
          {store.participationCertificates.length === 0 && (
            <p className="admin-hint">No participation certificates added yet. Click “Add Certificate” to upload participation, workshop, or event certificates.</p>
          )}
          <div className="admin-list">
            {store.participationCertificates.map((item, idx) => (
              <div className={`admin-accordion ${item.visible === false ? 'is-hidden-item' : ''}`} key={item.id}>
                <div className="admin-accordion-head">
                  <ReorderControls
                    index={idx}
                    total={store.participationCertificates.length}
                    onMoveUp={() => setStore(prev => ({ ...prev, participationCertificates: moveItem(prev.participationCertificates, idx, -1) }))}
                    onMoveDown={() => setStore(prev => ({ ...prev, participationCertificates: moveItem(prev.participationCertificates, idx, 1) }))}
                  />
                  <button type="button" className="accordion-title-btn" onClick={() => setExpanded(expanded === item.id ? '' : item.id)}>
                    <strong>{item.title}</strong>
                    <small>{item.category}{item.issuer ? ` · ${item.issuer}` : ''}{item.visible === false ? ' (Hidden)' : ''}</small>
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title={item.visible === false ? 'Show item' : 'Hide item'}
                    onClick={() => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, visible: x.visible === false } : x)) }))}
                  >
                    {item.visible === false ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button type="button" className="admin-icon-btn" onClick={() => setExpanded(expanded === item.id ? '' : item.id)}>
                    <Edit3 size={16} />
                  </button>
                </div>
                {expanded === item.id && (
                  <div className="admin-accordion-body">
                    <div className="admin-form-grid">
                      <Field label="Certificate Title" value={item.title} onChange={v => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, title: v } : x)) }))} />
                      <label className="admin-field">
                        <span>Move to Category</span>
                        <select value="participationCertificates" onChange={e => moveBetweenCategories('participationCertificates', e.target.value, item)}>
                          <option value="participationCertificates">Participation</option>
                          <option value="achievements">Awards & Achievements</option>
                          <option value="certifications">Certifications</option>
                        </select>
                      </label>
                      <label className="admin-field">
                        <span>Certificate Type</span>
                        <select
                          value={item.category}
                          onChange={e => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, category: e.target.value } : x)) }))}
                        >
                          <option value="Participation Certificate">Participation Certificate</option>
                          <option value="Workshop Certificate">Workshop Certificate</option>
                          <option value="Technical Event Certificate">Technical Event Certificate</option>
                          <option value="Other Achievement">Other Achievement</option>
                        </select>
                      </label>
                      <Field label="Institution / Organizer" value={item.issuer} onChange={v => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, issuer: v } : x)) }))} />
                      <Field label="Date / Tag" value={item.date} onChange={v => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, date: v } : x)) }))} />
                      <div className="full-span">
                        <Field label="Description" textarea value={item.description} onChange={v => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, description: v } : x)) }))} />
                      </div>
                    </div>
                    <div className="admin-two-col">
                      <FileUploader
                        label="Certificate File (Image or PDF)"
                        accept="image/*,.pdf"
                        kind="certificate"
                        currentKey={item.certificate}
                        onSave={key => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, certificate: key } : x)) }))}
                        onRemove={() => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, certificate: '' } : x)) }))}
                        onNotify={onNotify}
                      />
                      <FileUploader
                        label="Event Photograph (Optional)"
                        accept="image/*"
                        kind="image"
                        currentKey={item.photo}
                        onSave={key => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, photo: key } : x)) }))}
                        onRemove={() => setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.map(x => (x.id === item.id ? { ...x, photo: '' } : x)) }))}
                        onNotify={onNotify}
                      />
                    </div>
                    <div className="admin-row-footer">
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => {
                          if (!confirm(`Delete "${item.title}"?`)) return;
                          if (item.certificate) deleteFile(item.certificate);
                          if (item.photo) deleteFile(item.photo);
                          setStore(prev => ({ ...prev, participationCertificates: prev.participationCertificates.filter(x => x.id !== item.id) }));
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function EventsTab({ store, setStore, onNotify }) {
  const [expanded, setExpanded] = useState(store.events[0]?.id || '');

  const addEvent = () => {
    const item = { id: uid('e'), name: 'New Event', institution: 'Institution', date: 'Participation', description: '', photo: '', certificate: '' };
    setStore(prev => ({ ...prev, events: [...prev.events, item] }));
    setExpanded(item.id);
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <h2>Events & Hackathons ({store.events.length})</h2>
        <button type="button" className="admin-btn admin-btn-primary" onClick={addEvent}>
          <Plus size={15} /> Add Event
        </button>
      </div>
      <div className="admin-list">
        {store.events.map((ev, idx) => (
          <div className="admin-accordion" key={ev.id}>
            <div className="admin-accordion-head">
              <ReorderControls
                index={idx}
                total={store.events.length}
                onMoveUp={() => setStore(prev => ({ ...prev, events: moveItem(prev.events, idx, -1) }))}
                onMoveDown={() => setStore(prev => ({ ...prev, events: moveItem(prev.events, idx, 1) }))}
              />
              <button type="button" className="accordion-title-btn" onClick={() => setExpanded(expanded === ev.id ? '' : ev.id)}>
                <strong>{ev.name}</strong>
                <small>{ev.date} · {ev.institution}</small>
              </button>
              <button type="button" className="admin-icon-btn" onClick={() => setExpanded(expanded === ev.id ? '' : ev.id)}>
                <Edit3 size={16} />
              </button>
            </div>
            {expanded === ev.id && (
              <div className="admin-accordion-body">
                <div className="admin-form-grid">
                  <Field label="Event Name" value={ev.name} onChange={v => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, name: v } : x)) }))} />
                  <Field label="Type / Date" value={ev.date} onChange={v => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, date: v } : x)) }))} />
                  <div className="full-span">
                    <Field label="Institution" value={ev.institution} onChange={v => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, institution: v } : x)) }))} />
                  </div>
                  <div className="full-span">
                    <Field label="Description" textarea value={ev.description} onChange={v => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, description: v } : x)) }))} />
                  </div>
                </div>
                <div className="admin-two-col">
                  <FileUploader
                    label="Event Photo"
                    accept="image/*"
                    kind="image"
                    currentKey={ev.photo}
                    onSave={key => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, photo: key } : x)) }))}
                    onRemove={() => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, photo: '' } : x)) }))}
                    onNotify={onNotify}
                  />
                  <FileUploader
                    label="Certificate (Image or PDF)"
                    accept="image/*,.pdf"
                    kind="certificate"
                    currentKey={ev.certificate}
                    onSave={key => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, certificate: key } : x)) }))}
                    onRemove={() => setStore(prev => ({ ...prev, events: prev.events.map(x => (x.id === ev.id ? { ...x, certificate: '' } : x)) }))}
                    onNotify={onNotify}
                  />
                </div>
                <div className="admin-row-footer">
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    onClick={() => {
                      if (!confirm(`Delete "${ev.name}"?`)) return;
                      if (ev.photo) deleteFile(ev.photo);
                      if (ev.certificate) deleteFile(ev.certificate);
                      setStore(prev => ({ ...prev, events: prev.events.filter(x => x.id !== ev.id) }));
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function SkillsTab({ store, setStore }) {
  const [subTab, setSubTab] = useState('technical');
  const [newSkillText, setNewSkillText] = useState({});

  const addTechCategory = () =>
    setStore(prev => ({
      ...prev,
      technicalSkills: [...prev.technicalSkills, { id: uid('ts'), name: 'New Category', icon: 'code', skills: [] }],
    }));

  const addTechSkill = catId => {
    const label = (newSkillText[catId] || '').trim();
    if (!label) return;
    setStore(prev => ({
      ...prev,
      technicalSkills: prev.technicalSkills.map(cat =>
        cat.id === catId ? { ...cat, skills: [...cat.skills, { id: uid('sk'), name: label, level: '' }] } : cat
      ),
    }));
    setNewSkillText(prev => ({ ...prev, [catId]: '' }));
  };

  const addHardSkill = () =>
    setStore(prev => ({
      ...prev,
      hardSkills: [...prev.hardSkills, { id: uid('hs'), name: 'New Hard Skill', category: '', note: '' }],
    }));

  const addSoftSkill = () =>
    setStore(prev => ({
      ...prev,
      softSkills: [...prev.softSkills, { id: uid('ss'), name: 'New Soft Skill', icon: 'sparkles', note: '' }],
    }));

  return (
    <section className="admin-panel">
      <div className="admin-subtabs">
        <button type="button" className={subTab === 'technical' ? 'active' : ''} onClick={() => setSubTab('technical')}>
          Technical Skills ({store.technicalSkills.length})
        </button>
        <button type="button" className={subTab === 'hard' ? 'active' : ''} onClick={() => setSubTab('hard')}>
          Hard Skills ({store.hardSkills.length})
        </button>
        <button type="button" className={subTab === 'soft' ? 'active' : ''} onClick={() => setSubTab('soft')}>
          Soft Skills ({store.softSkills.length})
        </button>
      </div>

      {subTab === 'technical' && (
        <>
          <div className="admin-panel-head">
            <div>
              <h2>Technical Skill Categories</h2>
              <p className="admin-hint">No fake proficiency scores are added. Optional level labels can be set manually.</p>
            </div>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addTechCategory}>
              <Plus size={15} /> Add Category
            </button>
          </div>
          <div className="admin-list">
            {store.technicalSkills.map((cat, idx) => (
              <div className="admin-skill-box" key={cat.id}>
                <div className="admin-accordion-head">
                  <ReorderControls
                    index={idx}
                    total={store.technicalSkills.length}
                    onMoveUp={() => setStore(prev => ({ ...prev, technicalSkills: moveItem(prev.technicalSkills, idx, -1) }))}
                    onMoveDown={() => setStore(prev => ({ ...prev, technicalSkills: moveItem(prev.technicalSkills, idx, 1) }))}
                  />
                  <div style={{ flex: 1 }}>
                    <Field
                      label="Category Name"
                      value={cat.name}
                      onChange={v =>
                        setStore(prev => ({
                          ...prev,
                          technicalSkills: prev.technicalSkills.map(c => (c.id === cat.id ? { ...c, name: v } : c)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    onClick={() => {
                      if (!confirm(`Delete category "${cat.name}"?`)) return;
                      setStore(prev => ({ ...prev, technicalSkills: prev.technicalSkills.filter(c => c.id !== cat.id) }));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="skill-items-editor">
                  {cat.skills.map(skill => (
                    <div className="skill-item-row" key={skill.id}>
                      <input
                        value={skill.name}
                        onChange={e =>
                          setStore(prev => ({
                            ...prev,
                            technicalSkills: prev.technicalSkills.map(c =>
                              c.id === cat.id
                                ? { ...c, skills: c.skills.map(s => (s.id === skill.id ? { ...s, name: e.target.value } : s)) }
                                : c
                            ),
                          }))
                        }
                      />
                      <select
                        value={skill.level || ''}
                        onChange={e =>
                          setStore(prev => ({
                            ...prev,
                            technicalSkills: prev.technicalSkills.map(c =>
                              c.id === cat.id
                                ? { ...c, skills: c.skills.map(s => (s.id === skill.id ? { ...s, level: e.target.value } : s)) }
                                : c
                            ),
                          }))
                        }
                        aria-label="Optional skill level"
                      >
                        <option value="">No label</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() =>
                          setStore(prev => ({
                            ...prev,
                            technicalSkills: prev.technicalSkills.map(c =>
                              c.id === cat.id ? { ...c, skills: c.skills.filter(s => s.id !== skill.id) } : c
                            ),
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <div className="skill-add-inline">
                    <input
                      value={newSkillText[cat.id] || ''}
                      placeholder="Add new skill or tool name…"
                      onChange={e => setNewSkillText(prev => ({ ...prev, [cat.id]: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTechSkill(cat.id);
                        }
                      }}
                    />
                    <button type="button" className="admin-btn admin-btn-primary" onClick={() => addTechSkill(cat.id)}>
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {subTab === 'hard' && (
        <>
          <div className="admin-panel-head">
            <h2>Hard Skills</h2>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addHardSkill}>
              <Plus size={15} /> Add Hard Skill
            </button>
          </div>
          <div className="admin-list">
            {store.hardSkills.map((skill, idx) => (
              <div className="admin-section-row hard-row" key={skill.id}>
                <ReorderControls
                  index={idx}
                  total={store.hardSkills.length}
                  onMoveUp={() => setStore(prev => ({ ...prev, hardSkills: moveItem(prev.hardSkills, idx, -1) }))}
                  onMoveDown={() => setStore(prev => ({ ...prev, hardSkills: moveItem(prev.hardSkills, idx, 1) }))}
                />
                <Field
                  label="Skill Name"
                  value={skill.name}
                  onChange={v => setStore(prev => ({ ...prev, hardSkills: prev.hardSkills.map(s => (s.id === skill.id ? { ...s, name: v } : s)) }))}
                />
                <Field
                  label="Category"
                  value={skill.category}
                  onChange={v => setStore(prev => ({ ...prev, hardSkills: prev.hardSkills.map(s => (s.id === skill.id ? { ...s, category: v } : s)) }))}
                />
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Delete ${skill.name}`}
                  onClick={() => setStore(prev => ({ ...prev, hardSkills: prev.hardSkills.filter(s => s.id !== skill.id) }))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {subTab === 'soft' && (
        <>
          <div className="admin-panel-head">
            <h2>Soft Skills</h2>
            <button type="button" className="admin-btn admin-btn-primary" onClick={addSoftSkill}>
              <Plus size={15} /> Add Soft Skill
            </button>
          </div>
          <div className="admin-list">
            {store.softSkills.map((skill, idx) => (
              <div className="admin-section-row hard-row" key={skill.id}>
                <ReorderControls
                  index={idx}
                  total={store.softSkills.length}
                  onMoveUp={() => setStore(prev => ({ ...prev, softSkills: moveItem(prev.softSkills, idx, -1) }))}
                  onMoveDown={() => setStore(prev => ({ ...prev, softSkills: moveItem(prev.softSkills, idx, 1) }))}
                />
                <Field
                  label="Skill Name"
                  value={skill.name}
                  onChange={v => setStore(prev => ({ ...prev, softSkills: prev.softSkills.map(s => (s.id === skill.id ? { ...s, name: v } : s)) }))}
                />
                <Field
                  label="Short Note (Optional)"
                  value={skill.note}
                  onChange={v => setStore(prev => ({ ...prev, softSkills: prev.softSkills.map(s => (s.id === skill.id ? { ...s, note: v } : s)) }))}
                />
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Delete ${skill.name}`}
                  onClick={() => setStore(prev => ({ ...prev, softSkills: prev.softSkills.filter(s => s.id !== skill.id) }))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function AppearanceTab({ store, setStore, onNotify }) {
  const settings = store.settings;
  const sectionIds = Object.keys(THEME_CATALOG);
  const [selectedBgTarget, setSelectedBgTarget] = useState('home');

  const updateSettings = patch =>
    setStore(prev => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const updateVariation = (sectionId, variantId) =>
    setStore(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        variations: { ...prev.settings.variations, [sectionId]: variantId },
      },
    }));

  const currentCustom = settings.customBackgrounds?.[selectedBgTarget] || { file: '', contrast: 'auto', detectedTone: 'dark' };

  const setCustomBg = (target, patch) => {
    setStore(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        customBackgrounds: {
          ...prev.settings.customBackgrounds,
          [target]: {
            ...(prev.settings.customBackgrounds?.[target] || {}),
            ...patch,
          },
        },
      },
    }));
  };

  const removeCustomBg = target => {
    setStore(prev => {
      const next = { ...(prev.settings.customBackgrounds || {}) };
      delete next[target];
      return { ...prev, settings: { ...prev.settings, customBackgrounds: next } };
    });
  };

  return (
    <div className="admin-stack">
      <section className="admin-panel">
        <h2>Background Mode & Motion</h2>
        <div className="admin-two-col">
          <div>
            <div className="segmented-control">
              {[
                ['random', 'Random Each Visit'],
                ['time', 'Time of Day (Home)'],
                ['section', 'Fixed Per Section'],
              ].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={settings.mode === value ? 'active' : ''}
                  onClick={() => updateSettings({ mode: value })}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="switch-row">
              <div>
                <strong>Background Animations</strong>
                <small>Subtle clouds, particles, and gentle atmospheric drift</small>
              </div>
              <input
                type="checkbox"
                checked={settings.animations}
                onChange={e => updateSettings({ animations: e.target.checked })}
              />
            </label>
          </div>
          <div>
            <label className="admin-field">
              <span>Animation Intensity</span>
              <select
                value={settings.intensity}
                onChange={e => updateSettings({ intensity: e.target.value })}
              >
                <option value="low">Low (Minimal)</option>
                <option value="medium">Medium (Balanced)</option>
                <option value="high">High (Rich)</option>
              </select>
            </label>
            <div className="admin-row-footer" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
              <button
                type="button"
                className="admin-btn"
                onClick={() => {
                  updateSettings(structuredClone(defaults.settings));
                  onNotify?.('Appearance reset to defaults.', 'info');
                }}
              >
                <RotateCcw size={14} /> Reset Appearance Defaults
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Section Environments (Automatic Contrast Included)</h2>
        <p className="admin-hint">
          Light backgrounds automatically use dark text; dark backgrounds automatically use light text without shifting any layout or card alignment.
        </p>
        <div className="theme-picker-grid">
          {sectionIds.map(secId => {
            const sectionLabel = store.sections.find(s => s.id === secId)?.label || secId;
            const variants = THEME_CATALOG[secId];
            const activeVariant = settings.variations?.[secId] || variants[0].id;
            return (
              <div className="theme-section-card" key={secId}>
                <strong>{sectionLabel}</strong>
                <div className="swatch-list">
                  {variants.map(v => (
                    <button
                      type="button"
                      key={v.id}
                      className={`swatch-option ${activeVariant === v.id ? 'active' : ''}`}
                      onClick={() => updateVariation(secId, v.id)}
                    >
                      <span className="swatch-preview" style={{ background: v.swatch }} />
                      <span className="swatch-text">
                        <b>{v.label}</b>
                        <small>{v.tone === 'dark' ? 'Light Text' : 'Dark Text'}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="admin-panel">
        <h2>Achievement Category Environments</h2>
        <p className="admin-hint">Upload custom background images for the Royal Hall of Excellence and each individual Achievement gallery tab.</p>
        <div className="theme-picker-grid">
          {[
            ['all', 'Royal Hall (Default)'],
            ['awards', 'Trophy Gallery (Awards)'],
            ['certifications', 'Certificate Gallery'],
            ['events', 'Innovation Exhibition'],
            ['participation', 'Event Showcase'],
          ].map(([catKey, catLabel]) => (
            <FileUploader
              key={catKey}
              label={catLabel}
              accept="image/*"
              kind="image"
              currentKey={settings.achievementBackgrounds?.[catKey] || ''}
              onSave={key =>
                setStore(prev => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    achievementBackgrounds: {
                      ...(prev.settings.achievementBackgrounds || {}),
                      [catKey]: key,
                    },
                  },
                }))
              }
              onRemove={() =>
                setStore(prev => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    achievementBackgrounds: {
                      ...(prev.settings.achievementBackgrounds || {}),
                      [catKey]: '',
                    },
                  },
                }))
              }
              onNotify={onNotify}
            />
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <h2>Custom Uploaded Background Image</h2>
        <p className="admin-hint">Upload your own background image for any section (or globally). Text contrast adapts automatically or via your override.</p>
        <div className="admin-two-col">
          <div className="admin-stack">
            <label className="admin-field">
              <span>Apply to Section</span>
              <select value={selectedBgTarget} onChange={e => setSelectedBgTarget(e.target.value)}>
                <option value="global">Global (All Sections)</option>
                {sectionIds.map(secId => (
                  <option key={secId} value={secId}>
                    {store.sections.find(s => s.id === secId)?.label || secId}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Text Contrast Mode</span>
              <select
                value={currentCustom.contrast || 'auto'}
                onChange={e => setCustomBg(selectedBgTarget, { contrast: e.target.value })}
              >
                <option value="auto">Auto-detect from image brightness</option>
                <option value="dark">Force Light Text (Dark overlay)</option>
                <option value="light">Force Dark Text (Light overlay)</option>
              </select>
            </label>
          </div>
          <FileUploader
            label={`Background Image (${selectedBgTarget})`}
            accept="image/*"
            kind="image"
            currentKey={currentCustom.file}
            onFileSelected={async file => ({ detectedTone: await detectImageTone(file) })}
            onSave={(key, extraMeta) =>
              setCustomBg(selectedBgTarget, {
                file: key,
                contrast: currentCustom.contrast || 'auto',
                detectedTone: extraMeta?.detectedTone || 'dark',
              })
            }
            onRemove={() => removeCustomBg(selectedBgTarget)}
            onNotify={onNotify}
          />
        </div>
      </section>
    </div>
  );
}

export function AdminDashboard({
  store,
  setStore,
  onNotify,
  sessionHomeScene,
  hasUnpublishedChanges = false,
  onMarkPublished,
  onSyncWithLive,
}) {
  void sessionHomeScene;
  const [tab, setTab] = useState('profile');
  const [exporting, setExporting] = useState(false);

  const tabs = [
    { id: 'profile', label: 'Profile & CGPA', icon: UserRound },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'skills', label: 'Skills', icon: Wrench },
    { id: 'events', label: 'Events', icon: CalendarDays },
    { id: 'sections', label: 'Sections', icon: Layers },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const handlePublishExport = async () => {
    setExporting(true);
    try {
      const payload = await exportPublishedStore(store, { embedFiles: true });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'portfolio-data.json';
      a.click();
      URL.revokeObjectURL(url);
      onMarkPublished?.();
      onNotify?.('Downloaded portfolio-data.json! Replace public/portfolio-data.json and push to GitHub.', 'success');
    } catch (err) {
      onNotify?.(`Export failed: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleImport = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.profile || !parsed?.projects) throw new Error('Invalid backup format');
        setStore(parsed);
        onNotify?.('Backup imported locally. Click "Export to Publish" to push live.', 'success');
      } catch {
        onNotify?.('Could not import backup. Check that the JSON file is valid.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm('Reset all portfolio content (text & settings) to defaults?')) {
      setStore(structuredClone(defaults));
      onNotify?.('Portfolio content reset to defaults.', 'info');
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">S</span>
          <div>
            <strong>Admin Studio</strong>
            <small>{store.profile.name}</small>
          </div>
        </div>
        <nav className="admin-nav">
          {tabs.map(t => {
            const Icon = t.icon;
            return (
              <button
                type="button"
                key={t.id}
                className={tab === t.id ? 'active' : ''}
                onClick={() => setTab(t.id)}
              >
                <Icon size={17} /> <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="#/" className="admin-view-site">
            <ExternalLink size={15} /> View Live Portfolio
          </a>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <small>PORTFOLIO CONTENT & APPEARANCE MANAGER</small>
            <h1>{tabs.find(t => t.id === tab)?.label}</h1>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={handlePublishExport}
              disabled={exporting}
              title="Download portfolio-data.json with your edits & uploaded photos for GitHub Pages"
            >
              <Download size={15} /> {exporting ? 'Packing…' : 'Export to Publish'}
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={onSyncWithLive}
              title="Discard local browser draft and load the live published site"
            >
              <RotateCcw size={15} /> Sync Live
            </button>
            <label className="admin-btn" title="Import content JSON">
              <Upload size={15} /> Import
              <input type="file" accept="application/json" className="sr-only-input" onChange={handleImport} />
            </label>
            <button type="button" className="admin-btn admin-btn-danger" onClick={handleReset}>
              <Trash2 size={15} /> Reset
            </button>
          </div>
        </header>

        <div className="admin-content">
          <div className={`publish-banner ${hasUnpublishedChanges ? 'is-dirty' : 'is-synced'}`}>
            <div className="publish-banner-text">
              <strong>
                {hasUnpublishedChanges
                  ? 'Unpublished local changes — visible only on THIS device'
                  : 'Publish updates to everyone on GitHub Pages'}
              </strong>
              <span>
                1. Click <b>Export to Publish</b> (downloads <code>portfolio-data.json</code> including your uploaded photos, resume &amp; certificates).{' '}
                2. Replace <code>public/portfolio-data.json</code> in your project folder.{' '}
                3. Run <code>git add . &amp;&amp; git commit -m &quot;Update portfolio&quot; &amp;&amp; git push</code>.
              </span>
            </div>
          </div>
          {tab === 'profile' && <ProfileTab store={store} setStore={setStore} onNotify={onNotify} />}
          {tab === 'projects' && <ProjectsTab store={store} setStore={setStore} onNotify={onNotify} />}
          {tab === 'achievements' && <AchievementsTab store={store} setStore={setStore} onNotify={onNotify} />}
          {tab === 'skills' && <SkillsTab store={store} setStore={setStore} />}
          {tab === 'events' && <EventsTab store={store} setStore={setStore} onNotify={onNotify} />}
          {tab === 'sections' && <SectionsTab store={store} setStore={setStore} />}
          {tab === 'appearance' && <AppearanceTab store={store} setStore={setStore} onNotify={onNotify} />}
        </div>
      </main>
    </div>
  );
}
