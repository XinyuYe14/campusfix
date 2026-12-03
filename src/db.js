import Dexie from "dexie";

// IndexedDB for photos, same id as the report in localStorage
export const db = new Dexie("OutdoorReportDB");

db.version(1).stores({
  photos: "id",
});
