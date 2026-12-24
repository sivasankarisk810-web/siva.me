export const STORAGE_KEY = 'sivasankari.portfolio.v1';
export const LAST_HOME_BG_KEY = 'sivasankari.lastHomeBg';
export const SCHEMA_VERSION = 2;

const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/siva.me/';
export const assetUrl = path => `${BASE_URL}${String(path).replace(/^\.?\//, '')}`;

export const HOME_RANDOM_SCENES = ['sunrise', 'day', 'sunset', 'night', 'dreamy-3d', 'clouds'];

export function pickNextHomeScene(excludeLast = true) {
  let pool = [...HOME_RANDOM_SCENES];
  if (excludeLast) {
    try {
      const last = localStorage.getItem(LAST_HOME_BG_KEY);
      if (last && pool.length > 1) {
        pool = pool.filter(id => id !== last);
      }
    } catch {
      // Ignore storage access errors
    }
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  try {
    localStorage.setItem(LAST_HOME_BG_KEY, picked);
  } catch {
    // Ignore storage access errors
  }
  return picked;
}

export const THEME_CATALOG = {
  home: [
    {
      id: 'sunrise',
      label: 'Morning Sunrise',
      tone: 'light',
      image: assetUrl('backgrounds/home-sunrise.jpg'),
      swatch: 'linear-gradient(135deg,#a9d4ef,#f9e4d8,#f4c2cc)',
    },
    {
      id: 'day',
      label: 'Daytime Clouds',
      tone: 'light',
      image: assetUrl('backgrounds/home-day.jpg'),
      swatch: 'linear-gradient(135deg,#b8dcf3,#eef6fc,#f7e5ea)',
    },
    {
      id: 'sunset',
      label: 'Evening Sunset',
      tone: 'dark',
      image: assetUrl('backgrounds/home-sunrise.jpg'),
      swatch: 'linear-gradient(135deg,#253059,#9f5f7a,#f0ae84)',
    },
    {
      id: 'night',
      label: 'Starlit Moon',
      tone: 'dark',
      image: assetUrl('backgrounds/home-night.jpg'),
      swatch: 'linear-gradient(135deg,#13213e,#2c3e68,#6d5e82)',
    },
    {
      id: 'dreamy-3d',
      label: 'Dreamy 3D Pastel',
      tone: 'light',
      image: assetUrl('backgrounds/home-dreamy-3d.jpg'),
      swatch: 'linear-gradient(135deg,#cde4f5,#f7e1e7,#f7faff)',
    },
    {
      id: 'clouds',
      label: 'Floating Clouds',
      tone: 'light',
      image: assetUrl('backgrounds/home-day.jpg'),
      swatch: 'linear-gradient(135deg,#d6e9f7,#f8dce4,#fffaf5)',
    },
  ],
  about: [
    {
      id: 'galaxy-success',
      label: 'Galaxy of Success',
      tone: 'dark',
      image: assetUrl('backgrounds/about-galaxy.jpg'),
      swatch: 'linear-gradient(135deg,#2d315c,#7a98c4,#e7b9cc)',
    },
    {
      id: 'spring',
      label: 'Blossom Garden',
      tone: 'light',
      image: assetUrl('backgrounds/sec-about.jpg'),
      swatch: 'linear-gradient(135deg,#e2f4ea,#f6f9f2,#f7d9e2)',
    },
    {
      id: 'autumn',
      label: 'Autumn Foliage',
      tone: 'light',
      image: assetUrl('backgrounds/sec-about.jpg'),
      swatch: 'linear-gradient(135deg,#f8e8d8,#f1d3b9,#e8c6bc)',
    },
    {
      id: 'winter',
      label: 'Winter Frost',
      tone: 'light',
      image: assetUrl('backgrounds/sec-about.jpg'),
      swatch: 'linear-gradient(135deg,#e6eff7,#f3f7fb,#dce5f0)',
    },
  ],
  projects: [
    {
      id: 'circuits',
      label: 'Futuristic Circuits',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-projects.jpg'),
      swatch: 'linear-gradient(135deg,#10213d,#1e3b63,#738cb3)',
    },
    {
      id: 'blueprint',
      label: 'Midnight Tech Grid',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-projects.jpg'),
      swatch: 'linear-gradient(135deg,#101d35,#1b3158,#2e4a7d)',
    },
    {
      id: 'silver-circuit',
      label: 'Light Silicon Lab',
      tone: 'light',
      image: '',
      swatch: 'linear-gradient(135deg,#eaf2f8,#d8e8f2,#f5dfe5)',
    },
  ],
  achievements: [
    {
      id: 'royal-hall',
      label: 'Royal Hall of Excellence',
      tone: 'dark',
      image: assetUrl('backgrounds/ach-royal-hall.jpg'),
      swatch: 'linear-gradient(135deg,#1a243d,#4c443c,#c49a47)',
    },
    {
      id: 'golden',
      label: 'Golden Award Hall',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-achievements.jpg'),
      swatch: 'linear-gradient(135deg,#18233a,#413a3d,#8c6e3b)',
    },
  ],
  'technical-skills': [
    {
      id: 'nodes',
      label: 'Digital Nodes Dark',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-projects.jpg'),
      swatch: 'linear-gradient(135deg,#0f233b,#1f4566,#6d85ad)',
    },
    {
      id: 'cyber-mist',
      label: 'Connected Mist Light',
      tone: 'light',
      image: assetUrl('backgrounds/home-dreamy-3d.jpg'),
      swatch: 'linear-gradient(135deg,#e9f3f8,#dcebf5,#f4dde4)',
    },
  ],
  'hard-skills': [
    {
      id: 'engineering',
      label: 'Engineering Studio',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-projects.jpg'),
      swatch: 'linear-gradient(135deg,#132a47,#214770,#5d7ea6)',
    },
    {
      id: 'drafting',
      label: 'Precision Drafting',
      tone: 'light',
      image: assetUrl('backgrounds/home-dreamy-3d.jpg'),
      swatch: 'linear-gradient(135deg,#edf3f8,#dde8f2,#f5e2e8)',
    },
  ],
  'soft-skills': [
    {
      id: 'collab-light',
      label: 'Pastel Glass Harmony',
      tone: 'light',
      image: assetUrl('backgrounds/sec-soft-skills.jpg'),
      swatch: 'linear-gradient(135deg,#f7e5ec,#e6f1fa,#fbf6f2)',
    },
    {
      id: 'collab-dusk',
      label: 'Evening Harmony',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-soft-skills.jpg'),
      swatch: 'linear-gradient(135deg,#24294a,#484369,#8d657d)',
    },
  ],
  events: [
    {
      id: 'adventure',
      label: 'Pastel Mountain Dawn',
      tone: 'light',
      image: assetUrl('backgrounds/sec-events.jpg'),
      swatch: 'linear-gradient(135deg,#cfe4f4,#f0e3ea,#faeae3)',
    },
    {
      id: 'expedition',
      label: 'Dusk Trail',
      tone: 'dark',
      image: assetUrl('backgrounds/sec-events.jpg'),
      swatch: 'linear-gradient(135deg,#1e2e4a,#3c4d6f,#806478)',
    },
  ],
  contact: [
    {
      id: 'galaxy',
      label: 'Powder & Blush Galaxy',
      tone: 'dark',
      image: assetUrl('backgrounds/home-night.jpg'),
      swatch: 'linear-gradient(135deg,#0d152c,#252b54,#724d73)',
    },
    {
      id: 'nebula',
      label: 'Rose Nebula',
      tone: 'dark',
      image: assetUrl('backgrounds/home-night.jpg'),
      swatch: 'linear-gradient(135deg,#141a35,#362e5c,#7a4d6d)',
    },
  ],
};

export function resolveThemeMeta(sectionId, settings, period = 'sunrise', sessionHomeScene = 'sunrise') {
  const catalog = THEME_CATALOG[sectionId] || THEME_CATALOG.home;
  const customBg = settings.customBackgrounds?.[sectionId] || settings.customBackgrounds?.global;

  let variantId = settings.variations?.[sectionId] || catalog[0].id;
  if (sectionId === 'home') {
    if (settings.mode === 'random') {
      variantId = sessionHomeScene || 'sunrise';
    } else if (settings.mode === 'time') {
      variantId = period || 'sunrise';
    }
  }

  const entry = catalog.find(v => v.id === variantId) || catalog[0];

  let tone = entry.tone;
  if (customBg && customBg.file) {
    if (customBg.contrast === 'light' || customBg.contrast === 'dark') {
      tone = customBg.contrast;
    } else if (customBg.detectedTone === 'light' || customBg.detectedTone === 'dark') {
      tone = customBg.detectedTone;
    } else {
      tone = 'dark';
    }
  }

  return {
    variant: entry.id,
    tone,
    label: entry.label,
    image: entry.image || '',
    customBg,
  };
}

export const defaultProjects = [
  {
    id: 'p-1',
    title: 'Rainwater Harvesting Potential Calculator',
    type: 'Developed Project',
    domain: 'Sustainability & Environment',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-2',
    title: 'GenoGuard – TB Drug Resistance Prediction',
    type: 'Research-Oriented',
    domain: 'Medical & Healthcare',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-3',
    title: 'Neoguard – A Smart Baby Blanket',
    type: 'Research-Oriented',
    domain: 'Medical & Healthcare',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-4',
    title: 'Ayurnex Smart Kwatha Machine',
    type: 'Research-Oriented',
    domain: 'Medical & Healthcare',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-5',
    title: 'Smart Adaptive Factory Ventilation',
    type: 'Research-Oriented',
    domain: 'Industrial Innovation',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-6',
    title: 'WattWise – Smart Energy Monitoring',
    type: 'Hackathon Project',
    domain: 'Energy & Sustainability',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-7',
    title: 'Truck-Based Live Food Monitoring System',
    type: 'Developed Research & Innovation',
    domain: 'Food Technology & Supply Chain',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-8',
    title: 'Smart Battery Monitoring System',
    type: 'Developed Prototype',
    domain: 'Energy & Power Systems',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-9',
    title: 'Anti-Plastic Cow Collar',
    type: 'Developed Prototype',
    domain: 'Agriculture & Animal Welfare',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-10',
    title: 'Gas Leakage Monitoring System',
    type: 'Developed Project',
    domain: 'Safety & Security / IoT',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-11',
    title: 'Digital Suggestion Box (Python)',
    type: 'Developed Project',
    domain: 'Software Development',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-12',
    title: 'Smart Mini Cold Storage System',
    type: 'Developed Prototype',
    domain: 'Agriculture & Food Technology',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-13',
    title: 'Multi-Gas Breath Analyzer',
    type: 'Developed Project under Research',
    domain: 'Medical & Healthcare',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-14',
    title: 'Voltage Monitoring System',
    type: 'Research & Innovation',
    domain: 'Electrical & Power Systems',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
  {
    id: 'p-15',
    title: 'Acoustic Sound Detection',
    type: 'Research-Oriented',
    domain: 'Environmental Monitoring & Acoustic Sensing',
    description: '',
    technologies: '',
    objectives: '',
    features: '',
    outcomes: '',
    image: '',
    visible: true,
  },
];

export const defaults = {
  schemaVersion: SCHEMA_VERSION,
  profile: {
    name: 'Sivasankari S.K.',
    headline: 'ECE Student | Technology Enthusiast | Aspiring Innovator',
    intro:
      'I am an Electronics and Communication Engineering student passionate about technology, software development, electronics, IoT and innovative problem-solving.',
    cgpa: '9.2',
    cgpaScale: '10.0',
    cgpaLabel: 'Current CGPA',
    father: 'Senthil Kumar K.',
    mother: 'Sindhu S.',
    college: 'M. Kumarasamy College of Engineering (MKCE), Thalavapalayam, Karur.',
    department: 'Electronics and Communication Engineering',
    year: 'Second Year',
    school: "St. Theresa's Girls Higher Secondary School",
    email: '',
    linkedin: '',
    github: '',
    phone: '',
  },
  profileImage: '',
  profileImageOriginal: '',
  resume: '',
  sections: [
    { id: 'home', label: 'Home', title: 'Building ideas into meaningful technology', visible: true },
    { id: 'about', label: 'About', title: 'About Me', visible: true },
    { id: 'projects', label: 'Projects', title: 'Projects & Research', visible: true },
    { id: 'achievements', label: 'Achievements', title: 'Certifications & Achievements', visible: true },
    { id: 'technical-skills', label: 'Technical', title: 'Technical Skills', visible: true },
    { id: 'hard-skills', label: 'Hard Skills', title: 'Hard Skills', visible: true },
    { id: 'soft-skills', label: 'Soft Skills', title: 'Soft Skills', visible: true },
    { id: 'events', label: 'Events', title: 'Events & Participation', visible: true },
    { id: 'contact', label: 'Contact', title: 'Let’s Create Something', visible: true },
  ],
  projects: defaultProjects,
  certifications: [
    {
      id: 'c-1',
      name: 'Enhancing Soft Skills and Personality Development',
      platform: 'NPTEL',
      score: '72%',
      issued: '',
      certificate: '',
      photo: '',
      note: '',
      visible: true,
    },
    {
      id: 'c-2',
      name: 'Solar Engineering and Technology',
      platform: 'NPTEL',
      score: '60%',
      issued: '',
      certificate: '',
      photo: '',
      note: '',
      visible: true,
    },
    {
      id: 'c-3',
      name: 'Cloud Computing',
      platform: 'NPTEL',
      score: '72%',
      issued: '',
      certificate: '',
      photo: '',
      note: '',
      visible: true,
    },
  ],
  achievements: [
    {
      id: 'a1',
      prize: 'Third Prize',
      event: 'Project Pitching Event',
      institution: 'Ramakrishnan College of Engineering, Trichy',
      description: 'Recognized for project pitching and presentation.',
      certificate: '',
      photo: '',
      visible: true,
    },
    {
      id: 'a2',
      prize: 'Second Prize',
      event: 'Project Expo',
      institution: 'M. Kumarasamy College of Engineering',
      description: 'Recognized for a project demonstrated at the institution expo.',
      certificate: '',
      photo: '',
      visible: true,
    },
    {
      id: 'a3',
      prize: 'First Prize',
      event: 'Capture The Flag',
      institution: 'Paavai Engineering College',
      description: 'Awarded first prize in a Capture The Flag event.',
      certificate: '',
      photo: '',
      visible: true,
    },
    {
      id: 'a4',
      prize: 'Third Prize',
      event: 'GenKraft 26 Hackathon',
      institution: 'M. Kumarasamy College of Engineering',
      description: 'Secured third prize at the GenKraft 26 Hackathon.',
      certificate: '',
      photo: '',
      visible: true,
    },
  ],
  participationCertificates: [
    {
      id: 'pc-1',
      title: 'CIH',
      category: 'Participation Certificate',
      issuer: 'Global Rathinam University, Coimbatore',
      date: 'Participation',
      description: 'Participated in CIH at Global Rathinam University, Coimbatore.',
      certificate: '',
      photo: '',
      visible: true,
    },
    {
      id: 'pc-2',
      title: 'Corex Hackathon',
      category: 'Participation Certificate',
      issuer: 'Gnanamani College, Namakkal',
      date: 'Hackathon',
      description: 'Participated in Corex Hackathon at Gnanamani College, Namakkal.',
      certificate: '',
      photo: '',
      visible: true,
    },
    {
      id: 'pc-3',
      title: 'Hackathon',
      category: 'Participation Certificate',
      issuer: 'Selvam College of Engineering, Namakkal',
      date: 'Hackathon',
      description: 'Participated in Hackathon at Selvam College of Engineering, Namakkal.',
      certificate: '',
      photo: '',
      visible: true,
    },
  ],
  events: [
    {
      id: 'e1',
      name: 'CIH Event',
      institution: 'Global Rathinam University, Coimbatore',
      date: 'Participation',
      description: 'Participated in the CIH Event.',
      photo: '',
      certificate: '',
    },
    {
      id: 'e2',
      name: 'Corex Hackathon',
      institution: 'Gnanamani College, Namakkal',
      date: 'Hackathon',
      description: 'Participated in a collaborative hackathon experience.',
      photo: '',
      certificate: '',
    },
    {
      id: 'e3',
      name: 'Hackathon',
      institution: 'Selvam College of Engineering, Namakkal',
      date: 'Hackathon',
      description: 'Participated in a technical hackathon event.',
      photo: '',
      certificate: '',
    },
    {
      id: 'e4',
      name: 'Capture The Flag',
      institution: 'Paavai Engineering College',
      date: 'Competition',
      description: 'Participated in a Capture The Flag competition.',
      photo: '',
      certificate: '',
    },
  ],
  technicalSkills: [
    {
      id: 'ts-1',
      name: 'Programming Languages',
      icon: 'code',
      skills: [
        { id: 'ts-1-1', name: 'Python', level: '' },
        { id: 'ts-1-2', name: 'Java', level: '' },
        { id: 'ts-1-3', name: 'C', level: '' },
        { id: 'ts-1-4', name: 'C++', level: '' },
      ],
    },
    {
      id: 'ts-2',
      name: 'Electronics & Embedded Systems',
      icon: 'cpu',
      skills: [
        { id: 'ts-2-1', name: 'Electronics and Communication Engineering', level: '' },
        { id: 'ts-2-2', name: 'IoT', level: '' },
        { id: 'ts-2-3', name: 'Embedded Systems', level: '' },
        { id: 'ts-2-4', name: 'Microcontroller-Based Projects', level: '' },
        { id: 'ts-2-5', name: 'Sensor Integration', level: '' },
        { id: 'ts-2-6', name: 'Hardware Prototyping', level: '' },
      ],
    },
    {
      id: 'ts-3',
      name: 'Research & Development',
      icon: 'flask',
      skills: [
        { id: 'ts-3-1', name: 'Research and Development', level: '' },
        { id: 'ts-3-2', name: 'Technical Research', level: '' },
        { id: 'ts-3-3', name: 'Problem Analysis', level: '' },
        { id: 'ts-3-4', name: 'Prototype Development', level: '' },
        { id: 'ts-3-5', name: 'Innovation and Project Development', level: '' },
      ],
    },
    {
      id: 'ts-4',
      name: 'Web Development',
      icon: 'globe',
      skills: [
        { id: 'ts-4-1', name: 'HTML', level: '' },
        { id: 'ts-4-2', name: 'CSS', level: '' },
        { id: 'ts-4-3', name: 'JavaScript', level: '' },
        { id: 'ts-4-4', name: 'React', level: '' },
        { id: 'ts-4-5', name: 'Web Application Development', level: '' },
      ],
    },
    {
      id: 'ts-5',
      name: 'Software & Development Tools',
      icon: 'wrench',
      skills: [
        { id: 'ts-5-1', name: 'Technical Software', level: '' },
      ],
    },
  ],
  hardSkills: [
    { id: 'hs-1', name: 'Programming', category: 'Software', note: '' },
    { id: 'hs-2', name: 'Research and Development', category: 'Innovation', note: '' },
    { id: 'hs-3', name: 'IoT Development', category: 'Connected Systems', note: '' },
    { id: 'hs-4', name: 'Embedded Systems', category: 'Electronics', note: '' },
    { id: 'hs-5', name: 'Electronics Fundamentals', category: 'Core ECE', note: '' },
    { id: 'hs-6', name: 'Hardware Prototyping', category: 'Engineering', note: '' },
    { id: 'hs-7', name: 'Sensor Interfacing', category: 'Electronics', note: '' },
    { id: 'hs-8', name: 'Web Application Development', category: 'Web', note: '' },
    { id: 'hs-9', name: 'Software Development', category: 'Software', note: '' },
    { id: 'hs-10', name: 'Technical Documentation', category: 'Research', note: '' },
    { id: 'hs-11', name: 'Project Development', category: 'Engineering', note: '' },
    { id: 'hs-12', name: 'Problem Analysis', category: 'Research', note: '' },
  ],
  softSkills: [
    { id: 'ss-1', name: 'Communication', icon: 'message', note: '' },
    { id: 'ss-2', name: 'Creative Thinking', icon: 'sparkles', note: '' },
    { id: 'ss-3', name: 'Problem Solving', icon: 'lightbulb', note: '' },
    { id: 'ss-4', name: 'Teamwork', icon: 'users', note: '' },
    { id: 'ss-5', name: 'Leadership', icon: 'compass', note: '' },
    { id: 'ss-6', name: 'Time Management', icon: 'clock', note: '' },
    { id: 'ss-7', name: 'Adaptability', icon: 'refresh', note: '' },
    { id: 'ss-8', name: 'Critical Thinking', icon: 'brain', note: '' },
    { id: 'ss-9', name: 'Decision Making', icon: 'target', note: '' },
    { id: 'ss-10', name: 'Collaboration', icon: 'handshake', note: '' },
    { id: 'ss-11', name: 'Presentation Skills', icon: 'presentation', note: '' },
    { id: 'ss-12', name: 'Continuous Learning', icon: 'book', note: '' },
  ],
  settings: {
    mode: 'random', // Random Home scene per fresh visit (stays fixed during the visit!)
    animations: true,
    intensity: 'medium',
    palette: {
      powder: '#C7E2F4',
      soft: '#EEF6FC',
      blush: '#F4D5DE',
      accent: '#9EC5E0',
      heading: '#1B2E46',
      text: '#24364B',
    },
    variations: {
      home: 'sunrise',
      about: 'galaxy-success',
      projects: 'circuits',
      achievements: 'royal-hall',
      'technical-skills': 'nodes',
      'hard-skills': 'engineering',
      'soft-skills': 'collab-light',
      events: 'adventure',
      contact: 'galaxy',
    },
    achievementBackgrounds: {
      all: '',
      awards: '',
      certifications: '',
      events: '',
      participation: '',
    },
    customBackgrounds: {},
  },
};
