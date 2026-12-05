import Dexie from "dexie";

// IndexedDB for photos
export const db = new Dexie("CampusFixDB");

db.version(1).stores({
  photos: "id",
});
