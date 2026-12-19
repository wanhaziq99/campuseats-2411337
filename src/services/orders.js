import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";

export const STATUSES = ["Received", "Preparing", "Ready", "Collected"];

export async function placeOrders(user, cart, details) {
  if (!user) throw new Error("You must be signed in to place an order.");
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Your cart is empty.");
  }

  // Group cart lines by vendorId so each stall gets its own order document
  const groups = new Map();
  for (const line of cart) {
    const item = line.item || {};
    const vendorId = item.vendorId;
    if (!vendorId) {
      throw new Error(`Missing vendorId for item "${item.name || "unknown"}".`);
    }
    if (!groups.has(vendorId)) {
      groups.set(vendorId, []);
    }
    groups.get(vendorId).push(line);
  }

  const batch = writeBatch(db);
  const studentName =
    details?.studentName?.trim() || user.displayName || user.email || "Student";
  const mahallah = details?.mahallah?.trim() || "";
  const pickupTime = details?.pickupTime?.trim() || "";

  for (const [vendorId, lines] of groups.entries()) {
    const orderRef = doc(collection(db, "orders"));
    const firstItem = lines[0].item || {};

    const items = lines.map((line) => ({
      itemId: line.item.id,
      name: line.item.name,
      price: Number(line.item.price),
      qty: Number(line.qty),
      note: (line.note || "").trim(),
    }));

    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

    batch.set(orderRef, {
      studentUid: user.uid,
      studentName,
      mahallah,
      pickupTime,
      vendorId,
      vendorName: firstItem.vendorName || "",
      vendorOwnerUid: firstItem.vendorOwnerUid ?? null,
      status: "Received",
      total,
      items,
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, "orders"), where("studentUid", "==", uid));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(
    collection(db, "orders"),
    where("vendorOwnerUid", "==", ownerUid),
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, "orders", orderId), { status });

export const updateOrderPickupTime = (orderId, pickupTime) =>
  updateDoc(doc(db, "orders", orderId), { pickupTime });

export const cancelOrder = (orderId) => deleteDoc(doc(db, "orders", orderId));

export const changePickupTime = updateOrderPickupTime;
