import Dexie from "dexie";

export const db = new Dexie("posDB");
db.version(1).stores({
  transactions: "++id,item,price,synced"
});
