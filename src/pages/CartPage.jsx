import { useState } from "react";
import { useNavigate } from "react-router";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";
import { placeOrders } from "../services/orders.js";
import CartItem from "../components/CartItem.jsx";
import CheckoutForm from "../components/CheckoutForm.jsx";

export default function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handlePlaceOrder(details) {
    setError("");
    try {
      // TODO 4: write orders to Firestore, clear cart, and navigate to /orders
      await placeOrders(user, cart, details);
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    }
  }

  if (cart.length === 0) {
    return <p className="muted">Your cart is empty.</p>;
  }

  return (
    <section>
      <h2 className="section-title">Your Cart</h2>
      <ul className="cart-list">
        {cart.map((line, idx) => (
          <CartItem
            key={`${line.item.id}-${line.note || ""}-${idx}`}
            line={line}
            onChangeQty={changeQty}
            onRemove={removeFromCart}
          />
        ))}
      </ul>
      <p className="cart-total">Total: RM {Number(total).toFixed(2)}</p>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <CheckoutForm
        defaultName={user?.displayName ?? ""}
        onPlaceOrder={handlePlaceOrder}
      />
    </section>
  );
}
