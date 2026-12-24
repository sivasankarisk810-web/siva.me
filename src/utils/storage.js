import { useEffect, useState } from 'react';
import { defaults, defaultProjects, SCHEMA_VERSION, STORAGE_KEY } from '../data/defaults.js';

const DB_NAME = 'portfolio-media';
const STORE_NAME = 'files';

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });
  return dbPromise;
}

export async function putFile(file) {
  const db = await openDb();
  const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const record = {
    blob: file,
    name: file.name || 'uploaded-file',
    type: file.type || '',
    size: file.size || 0,
    updatedAt: Date.now(),
  };
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record, key);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error('Failed to store file'));
    tx.onabort = () => reject(tx.error || new Error('Storage transaction aborted'));
  });
  return key;
}

export async function getFileRecord(key) {
  if (!key) return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
    request.onsuccess = () => {
      const value = request.result;
      if (!value) return resolve(null);
      // Backward compatibility with v1 raw File/Blob records
      if (value instanceof Blob) {
        resolve({
          blob: value,
          name: value.name || 'file',
          type: value.type || '',
          size: value.size || 0,
        });
      } else if (value.blob instanceof Blob) {
        resolve(value);
      } else {
        resolve(null);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deleteFile(key) {
  if (!key) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal cleanup error
  }
}

export function useMedia(key) {
  const [media, setMedia] = useState({ url: '', name: '', type: '', size: 0, loading: Boolean(key) });

  useEffect(() => {
    if (!key) {
      setMedia({ url: '', name: '', type: '', size: 0, loading: false });
      return undefined;
    }
    let active = true;
    let objectUrl = '';
    setMedia(prev => ({ ...prev, loading: true }));

    getFileRecord(key)
      .then(record => {
        if (!active) return;
        if (!record) {
          setMedia({ url: '', name: '', type: '', size: 0, loading: false });
          return;
        }
        objectUrl = URL.createObjectURL(record.blob);
        setMedia({
          url: objectUrl,
          name: record.name,
          type: record.type,
          size: record.size,
          loading: false,
        });
      })
      .catch(() => {
        if (active) setMedia({ url: '', name: '', type: '', size: 0, loading: false });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [key]);

  return media;
}

export function detectImageTone(file) {
  return new Promise(resolve => {
    if (!file || !file.type?.startsWith('image/')) return resolve('dark');
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 48;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let luminanceSum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          luminanceSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          count += 1;
        }
        const avg = count ? luminanceSum / count : 128;
        URL.revokeObjectURL(url);
        resolve(avg >= 145 ? 'light' : 'dark');
      } catch {
        URL.revokeObjectURL(url);
        resolve('dark');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('dark');
    };
    img.src = url;
  });
}

function normalizeTitle(text = '') {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function migrateLegacyProjects(savedProjects) {
  if (!Array.isArray(savedProjects) || savedProjects.length === 0) {
    return structuredClone(defaultProjects);
  }

  // Alias map from v1 default names to upgraded canonical project names
  const legacyMatch = (savedTitle, targetTitle) => {
    const a = normalizeTitle(savedTitle);
    const b = normalizeTitle(targetTitle);
    if (!a) return false;
    if (a === b) return true;
    if (a.includes('gas leakage') && b.includes('gas leakage')) return true;
    if (a.includes('cold storage') && b.includes('cold storage')) return true;
    if (a.includes('anti plastic cow collar') && b.includes('anti plastic cow collar')) return true;
    return false;
  };

  const usedSavedIds = new Set();

  const merged = defaultProjects.map(base => {
    const match = savedProjects.find(sp => !usedSavedIds.has(sp.id) && legacyMatch(sp.title, base.title));
    if (!match) return structuredClone(base);
    usedSavedIds.add(match.id);
    const isPlaceholderDetails = match.details === 'Detailed specifications can be added from the admin dashboard.';
    return {
      ...base,
      description: match.description || '',
      technologies: match.technologies || '',
      objectives: match.objectives || '',
      features: match.features || '',
      outcomes: match.outcomes || (isPlaceholderDetails ? '' : match.details || ''),
      image: match.image || '',
      visible: match.visible !== false,
    };
  });

  // Preserve any custom/extra legacy projects (such as NEO-IV SENSE) with their uploaded media
  savedProjects.forEach(sp => {
    if (!usedSavedIds.has(sp.id)) {
      const isPlaceholderDetails = sp.details === 'Detailed specifications can be added from the admin dashboard.';
      merged.push({
        id: sp.id || `p-legacy-${Math.random().toString(36).slice(2, 7)}`,
        title: sp.title || 'Untitled Project',
        type: sp.type || 'Developed Project',
        domain: sp.domain || sp.category || 'Engineering',
        description: sp.description || '',
        technologies: sp.technologies || '',
        objectives: sp.objectives || '',
        features: sp.features || '',
        outcomes: sp.outcomes || (isPlaceholderDetails ? '' : sp.details || ''),
        image: sp.image || '',
        visible: sp.visible !== false,
      });
    }
  });

  return merged;
}

function migrateSections(savedSections) {
  if (!Array.isArray(savedSections) || savedSections.length === 0) {
    return structuredClone(defaults.sections);
  }
  const byId = new Map(savedSections.map(s => [s.id, s]));
  const result = [];

  // Keep user's order for existing known sections while inserting new v2 sections sensibly
  const inserted = new Set();
  const insertAfterExpertise = ['technical-skills', 'hard-skills', 'soft-skills'];

  savedSections.forEach(s => {
    if (s.id === 'expertise') {
      insertAfterExpertise.forEach(newId => {
        if (!inserted.has(newId) && !byId.has(newId)) {
          const def = defaults.sections.find(d => d.id === newId);
          if (def) {
            result.push(structuredClone(def));
            inserted.add(newId);
          }
        }
      });
      return;
    }
    const def = defaults.sections.find(d => d.id === s.id);
    if (def) {
      result.push({ ...def, ...s, visible: s.visible !== false });
      inserted.add(s.id);
    }
  });

  defaults.sections.forEach(def => {
    if (!inserted.has(def.id)) {
      const contactIdx = result.findIndex(r => r.id === 'contact');
      if (contactIdx >= 0 && def.id !== 'contact') {
        result.splice(contactIdx, 0, structuredClone(def));
      } else {
        result.push(structuredClone(def));
      }
      inserted.add(def.id);
    }
  });

  return result;
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaults);
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return structuredClone(defaults);

    // Already on v2 schema: deep merge defaults for safety while preserving every user edit
    if (saved.schemaVersion >= SCHEMA_VERSION) {
      return {
        ...structuredClone(defaults),
        ...saved,
        profile: { ...defaults.profile, ...(saved.profile || {}) },
        sections: Array.isArray(saved.sections) && saved.sections.length ? saved.sections : structuredClone(defaults.sections),
        projects: Array.isArray(saved.projects) ? saved.projects : structuredClone(defaultProjects),
        certifications: Array.isArray(saved.certifications) ? saved.certifications : structuredClone(defaults.certifications),
        achievements: Array.isArray(saved.achievements) ? saved.achievements : structuredClone(defaults.achievements),
        participationCertificates: Array.isArray(saved.participationCertificates) && saved.participationCertificates.length
          ? saved.participationCertificates
          : structuredClone(defaults.participationCertificates),
        events: Array.isArray(saved.events) ? saved.events : structuredClone(defaults.events),
        technicalSkills: Array.isArray(saved.technicalSkills) ? saved.technicalSkills : structuredClone(defaults.technicalSkills),
        hardSkills: Array.isArray(saved.hardSkills) ? saved.hardSkills : structuredClone(defaults.hardSkills),
        softSkills: Array.isArray(saved.softSkills) ? saved.softSkills : structuredClone(defaults.softSkills),
        settings: {
          ...structuredClone(defaults.settings),
          ...(saved.settings || {}),
          palette: { ...defaults.settings.palette, ...(saved.settings?.palette || {}) },
          variations: { ...defaults.settings.variations, ...(saved.settings?.variations || {}) },
          achievementBackgrounds: { ...defaults.settings.achievementBackgrounds, ...(saved.settings?.achievementBackgrounds || {}) },
          customBackgrounds: { ...(saved.settings?.customBackgrounds || {}) },
        },
      };
    }

    // Migrate from v1 -> v2 seamlessly without losing photos, resume, contact links, or custom edits
    const savedName = saved.profile?.name;
    const upgradedName = savedName === 'SIVASANKARI S.K.' ? 'Sivasankari S.K.' : (savedName || defaults.profile.name);

    return {
      schemaVersion: SCHEMA_VERSION,
      profile: {
        ...defaults.profile,
        ...(saved.profile || {}),
        name: upgradedName,
        cgpa: saved.profile?.cgpa || defaults.profile.cgpa,
      },
      profileImage: saved.profileImage || '',
      profileImageOriginal: saved.profileImageOriginal || saved.profileImage || '',
      resume: saved.resume || '',
      sections: migrateSections(saved.sections),
      projects: migrateLegacyProjects(saved.projects),
      certifications: structuredClone(defaults.certifications),
      achievements: Array.isArray(saved.achievements) && saved.achievements.length
        ? saved.achievements
        : structuredClone(defaults.achievements),
      participationCertificates: [],
      events: Array.isArray(saved.events) && saved.events.length
        ? saved.events
        : structuredClone(defaults.events),
      technicalSkills: structuredClone(defaults.technicalSkills),
      hardSkills: structuredClone(defaults.hardSkills),
      softSkills: structuredClone(defaults.softSkills),
      settings: {
        ...structuredClone(defaults.settings),
        animations: saved.settings?.animations ?? true,
        intensity: saved.settings?.intensity || 'medium',
        palette: { ...defaults.settings.palette, ...(saved.settings?.palette || {}) },
        variations: {
          ...defaults.settings.variations,
          ...(saved.settings?.variations?.home && ['sunrise', 'sunset', 'day', 'night'].includes(saved.settings.variations.home)
            ? { home: saved.settings.variations.home }
            : {}),
          ...(saved.settings?.variations?.about && ['spring', 'summer', 'autumn', 'winter'].includes(saved.settings.variations.about)
            ? { about: saved.settings.variations.about }
            : {}),
        },
        customBackgrounds: {},
      },
    };
  } catch {
    return structuredClone(defaults);
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...store, schemaVersion: SCHEMA_VERSION }));
    return true;
  } catch {
    return false;
  }
}
