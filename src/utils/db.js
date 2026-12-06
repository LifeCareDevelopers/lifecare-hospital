// Simple "database" layer (localStorage). Baad me yahan fetch() se backend API laga sakte hain.
const KEY = 'hms_db';
const seed = () => ({
  users: [{ id: 'u0', name: 'Administrator', email: 'admin@hospital.com', password: 'admin123', role: 'admin' }],
  doctors: [
    { id: 'd1', name: 'Dr. Asha Mehta', spec: 'Cardiology', exp: 14, avail: 'Mon-Fri, 9am-1pm' },
    { id: 'd2', name: 'Dr. Rohan Shah', spec: 'Pediatrics', exp: 9, avail: 'Mon-Sat, 10am-4pm' },
    { id: 'd3', name: 'Dr. Neha Patel', spec: 'Orthopedics', exp: 11, avail: 'Tue-Sat, 11am-5pm' },
  ],
  patients: [],
  appointments: [],
  session: null,
});
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } };
const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
export const uid = () => Math.random().toString(36).slice(2, 8);
export const getAll = (c) => load()[c];
export const getById = (c, id) => load()[c].find((x) => x.id === id);
export const add = (c, item) => { const d = load(); const r = { id: uid(), ...item }; d[c].push(r); save(d); return r; };
export const update = (c, id, patch) => { const d = load(); d[c] = d[c].map((x) => (x.id === id ? { ...x, ...patch } : x)); save(d); };
export const remove = (c, id) => { const d = load(); d[c] = d[c].filter((x) => x.id !== id); save(d); };
export const getSession = () => { const d = load(); return d.users.find((u) => u.id === d.session) || null; };
export const setSession = (id) => { const d = load(); d.session = id; save(d); };
