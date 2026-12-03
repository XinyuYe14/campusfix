import Dexie from "dexie";

// IndexedDB for photos, same id as the report in localStorage
export const db = new Dexie("CampusFixDB");

db.version(1).stores({
  photos: "id",
});
