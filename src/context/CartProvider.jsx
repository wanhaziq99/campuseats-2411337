import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { CartContext } from "./cart-context.js";

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("campuseats-cart", []);

  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  function addToCart(item, note = "") {
    const cleanNote = String(note || "").trim();
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (line) => line.item.id === item.id && (line.note || "") === cleanNote,
      );

      if (existingIndex > -1) {
        return prevCart.map((line, idx) =>
          idx === existingIndex ? { ...line, qty: line.qty + 1 } : line,
        );
      }

      return [...prevCart, { item, qty: 1, note: cleanNote }];
    });
  }

  function changeQty(itemId, delta, note = "") {
    const targetNote = note || "";
    setCart((prevCart) =>
      prevCart
        .map((line) => {
          if (line.item.id === itemId && (line.note || "") === targetNote) {
            return { ...line, qty: line.qty + delta };
          }
          return line;
        })
        .filter((line) => line.qty > 0),
    );
  }

  function removeFromCart(itemId, note = "") {
    const targetNote = note || "";
    setCart((prevCart) =>
      prevCart.filter(
        (line) =>
          !(line.item.id === itemId && (line.note || "") === targetNote),
      ),
    );
  }

  function clearCart() {
    setCart([]);
  }

  const value = {
    cart,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
