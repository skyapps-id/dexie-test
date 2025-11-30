import { useEffect, useState } from "react";
import { db } from "./db";

export default function App() {
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  async function addTransaction() {
    await db.transactions.add({
      item,
      price: Number(price),
      synced: 0,
    });
    setItem("");
    setPrice("");
    updateStatus();
  }

  async function updateStatus() {
    const count = await db.transactions.where("synced").equals(0).count();
    setUnsyncedCount(count);
  }

  async function syncTransactions() {
    const unsynced = await db.transactions.where("synced").equals(0).toArray();
    if (unsynced.length === 0) return;
    console.log("Trying to sync...", unsynced);

    try {
      await fetch("https://jsonplaceholder.typicode.com/posts/1");

      for (let t of unsynced) {
        await db.transactions.update(t.id, { synced: 1 });
      }
    } catch (err) {
      console.log("Offline, retry later...");
    }
    updateStatus();
  }

  useEffect(() => {
    updateStatus();

    function handleOnline() {
      setIsOnline(true);
      syncTransactions();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Offline React</h2>

      <p style={{ color: isOnline ? "green" : "red" }}>
        Status: {isOnline ? "ONLINE" : "OFFLINE"}
      </p>

      <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="Item" />
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Harga" type="number" />
      <button onClick={addTransaction}>Tambah</button>

      <p>Transaksi menunggu sync: {unsyncedCount}</p>
    </div>
  );
}
