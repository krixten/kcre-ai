// Local storage-based database to replace Base44 entities
const DB_KEY = "kcre_db";

function getDB() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY) || '{"visitors":[],"leads":[]}');
  } catch {
    return { visitors: [], leads: [] };
  }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export const db = {
  visitors: {
    create(data) {
      const db = getDB();
      const record = { ...data, id: Date.now(), created_date: new Date().toISOString() };
      db.visitors.push(record);
      saveDB(db);
      return record;
    },
    list() {
      return getDB().visitors;
    },
  },
  leads: {
    create(data) {
      const db = getDB();
      const record = { ...data, id: Date.now(), created_date: new Date().toISOString() };
      db.leads.push(record);
      saveDB(db);
      return record;
    },
    list() {
      return getDB().leads;
    },
  },
};
