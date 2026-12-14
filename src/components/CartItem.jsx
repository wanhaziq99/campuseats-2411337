export default function CartItem({ line, onChangeQty, onRemove }) {
  const noteText = line.note || "";

  return (
    <li className="cart-item">
      <div>
        <strong>{line.item.name}</strong>
        <p className="muted">RM {Number(line.item.price).toFixed(2)} each</p>
        {noteText && (
          <p
            style={{ fontStyle: "italic", fontSize: "0.85rem", color: "#555" }}
          >
            Note: {noteText}
          </p>
        )}
      </div>
      <div className="qty-controls">
        <button
          type="button"
          onClick={() => onChangeQty(line.item.id, -1, noteText)}
        >
          -
        </button>
        <span>{line.qty}</span>
        <button
          type="button"
          onClick={() => onChangeQty(line.item.id, 1, noteText)}
        >
          +
        </button>
        <button
          type="button"
          onClick={() => onRemove(line.item.id, noteText)}
          className="btn-danger"
        >
          &times;
        </button>
      </div>
    </li>
  );
}
