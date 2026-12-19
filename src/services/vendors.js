import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));

const DEMO_VENDORS = [
  {
    id: "haziq-sedap",
    name: "Haziq Sedap",
    location: "Mahallah Cafe",
    openHours: "08:00 - 18:00",
    isOpen: true,
    menu: [
      {
        id: "nasi-lemak",
        name: "Nasi Lemak Ayam",
        description: "Fragrant coconut rice with crispy chicken and sambal",
        price: 7.5,
        category: "Rice",
        photoUrl: null,
        available: true,
      },
      {
        id: "teh-tarik",
        name: "Teh Tarik",
        description: "Hot pulled milk tea",
        price: 2.5,
        category: "Drinks",
        photoUrl: null,
        available: true,
      },
    ],
  },
];

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", true));
  return onSnapshot(q, (s) => onData(list(s)), onError);
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, "vendors"), where("ownerUid", "==", uid));
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError);
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", false));
  return onSnapshot(q, (s) => onData(list(s)), onError);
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
    (s) => onData(list(s)),
    onError,
  );
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, "vendors"), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  });
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db);
  batch.update(doc(db, "vendors", vendor.id), { approved: true });
  batch.update(doc(db, "users", vendor.ownerUid), { role: "vendor" });
  await batch.commit();
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, "vendors", vendorId), { isOpen });

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, "vendors", vendorId, "menu"));
  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
  });
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, "vendors", vendorId, "menu", itemId), { available });

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, "vendors", vendorId, "menu", itemId));

export async function seedDemoData() {
  const batch = writeBatch(db);

  for (const v of DEMO_VENDORS) {
    const { id, menu, ...vendor } = v;
    const vendorRef = doc(db, "vendors", id);

    batch.set(
      vendorRef,
      {
        ...vendor,
        approved: true,
        ownerUid: null,
        createdAt: serverTimestamp(),
      },
      { merge: true },
    );

    for (const item of menu || []) {
      const { id: itemId, ...itemData } = item;
      const itemRef = doc(db, "vendors", id, "menu", itemId);
      batch.set(itemRef, itemData, { merge: true });
    }
  }

  await batch.commit();
}
