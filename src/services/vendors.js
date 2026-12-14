import { collection, doc, onSnapshot, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";

export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, "vendors"),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, "vendors", vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  );
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, "vendors", vendorId, "menu"),
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  );
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db);
  for (const entry of vendors) {
    const { id, menu = [], ...vendorFields } = entry;
    batch.set(doc(db, "vendors", id), vendorFields);
    for (const menuEntry of menu) {
      const { id: itemId, ...itemFields } = menuEntry;
      batch.set(doc(db, "vendors", id, "menu", itemId), itemFields);
    }
  }
  await batch.commit();
}
