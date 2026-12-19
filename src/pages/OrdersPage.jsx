import { useMyOrders } from "../hooks/useMyOrders.js";
import OrderStatus from "../components/OrderStatus.jsx";
import OrderActions from "../components/OrderActions.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";

export default function OrdersPage() {
  const { orders, loading, error } = useMyOrders();

  if (loading) return <Loading />;
  if (error) {
    return (
      <ErrorMessage
        message={`Could not load orders: ${error}`}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!orders || orders.length === 0) {
    return <p className="muted">No orders placed yet.</p>;
  }

  return (
    <section>
      <h2 className="section-title">My Orders</h2>
      <div
        className="orders-list"
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        {orders.map((order) => {
          const createdAtLabel = order.createdAt?.toDate
            ? order.createdAt.toDate().toLocaleString()
            : "Just now";

          return (
            <div key={order.id} className="card">
              <h3>
                Order #{order.id} — {order.vendorName}
              </h3>
              <p>
                <strong>Name:</strong> {order.studentName}
              </p>
              <p>
                <strong>Mahallah:</strong> {order.mahallah}
              </p>
              <p>
                <strong>Pickup Time:</strong> {order.pickupTime}
              </p>
              <p>
                <strong>Placed:</strong> {createdAtLabel}
              </p>

              <OrderStatus status={order.status} />

              <div
                style={{
                  margin: "1rem 0",
                  padding: "0.5rem",
                  background: "#f9f9f9",
                  borderRadius: "4px",
                }}
              >
                <strong>Items Ordered:</strong>
                <ul>
                  {(order.items || []).map((line, idx) => (
                    <li key={`${line.itemId || idx}-${idx}`}>
                      {line.qty}x {line.name} — RM{" "}
                      {(Number(line.price) * Number(line.qty)).toFixed(2)}
                      {line.note && (
                        <span
                          style={{
                            display: "block",
                            color: "#555",
                            fontStyle: "italic",
                            fontSize: "0.85rem",
                          }}
                        >
                          Note: {line.note}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="cart-total">
                Total Paid: RM {Number(order.total).toFixed(2)}
              </p>

              {order.status === "Received" && <OrderActions order={order} />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
