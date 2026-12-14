import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

export default function MenuList({ items, onAdd }) {
  const { user } = useAuth();
  const [notes, setNotes] = useState({});

  function handleNoteChange(itemId, value) {
    setNotes((prev) => ({ ...prev, [itemId]: value }));
  }

  function handleAdd(item) {
    const itemNote = user ? (notes[item.id] || "").trim() : "";
    onAdd(item, itemNote);
    if (user) {
      setNotes((prev) => ({ ...prev, [item.id]: "" }));
    }
  }

  return (
    <div className="menu-grid">
      {items.map((item) => (
        <div key={item.id} className="card menu-card">
          <h3>{item.name}</h3>
          <p className="muted">{item.description}</p>
          <p className="price">RM {Number(item.price).toFixed(2)}</p>

          {user ? (
            <input
              type="text"
              placeholder="Special instructions (e.g. Less spicy)"
              value={notes[item.id] || ""}
              onChange={(e) => handleNoteChange(item.id, e.target.value)}
              style={{
                width: "100%",
                marginBottom: "0.5rem",
                padding: "0.4rem",
              }}
            />
          ) : (
            <p
              className="muted"
              style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}
            >
              <Link to="/login">Log in to add notes</Link>
            </p>
          )}

          <button type="button" className="btn" onClick={() => handleAdd(item)}>
            Add to cart
          </button>
        </div>
      ))}
    </div>
  );
}
