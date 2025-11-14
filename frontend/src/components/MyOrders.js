import React, { useState, useEffect } from 'react';
import './MyOrders.css';

function MyOrders({ contract, account }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      if (!contract || !account) return;

      setLoading(true);
      try {
        // Get user's order IDs
        const orderIds = await contract.getUserOrders(account);
        
        // Fetch details for each order
        const orderDetails = await Promise.all(
          orderIds.map(async (orderId) => {
            try {
              const [trader, baseToken, quoteToken, orderType, status, timestamp] = 
                await contract.getOrder(orderId);
              
              return {
                orderId: orderId.toString(),
                trader,
                baseToken,
                quoteToken,
                orderType: orderType === 0 ? 'BUY' : 'SELL',
                status: ['ACTIVE', 'FILLED', 'CANCELLED', 'PARTIAL'][status],
                timestamp: new Date(Number(timestamp) * 1000).toLocaleString(),
                encrypted: true
              };
            } catch (error) {
              console.error(`Error fetching order ${orderId}:`, error);
              return null;
            }
          })
        );

        setOrders(orderDetails.filter(o => o !== null));
      } catch (error) {
        console.error('Error loading orders:', error);
      }
      setLoading(false);
    };

    loadOrders();

    // Refresh every 15 seconds
    const interval = setInterval(loadOrders, 15000);
    return () => clearInterval(interval);
  }, [contract, account]);

  const handleCancelOrder = async (orderId) => {
    if (!contract) return;

    try {
      const tx = await contract.cancelOrder(orderId);
      await tx.wait();
      alert('Order cancelled successfully!');
      
      // Refresh orders
      setOrders(orders.map(o => 
        o.orderId === orderId ? { ...o, status: 'CANCELLED' } : o
      ));
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order: ' + error.message);
    }
  };

  const handleDecryptOrder = async (orderId) => {
    if (!contract) return;

    try {
      // In production, decrypt the encrypted values
      const price = await contract.decryptOrderPrice(orderId);
      const amount = await contract.decryptOrderAmount(orderId);
      const filled = await contract.decryptOrderFilled(orderId);

      setSelectedOrder({
        orderId,
        price: (Number(price) / 1e6).toFixed(2),
        amount: (Number(amount) / 1e18).toFixed(6),
        filled: (Number(filled) / 1e18).toFixed(6)
      });
    } catch (error) {
      console.error('Error decrypting order:', error);
      alert('Failed to decrypt order. Make sure you own this order.');
    }
  };

  if (!account) {
    return (
      <div className="my-orders">
        <h2>My Orders</h2>
        <div className="no-orders">Connect wallet to view your orders</div>
      </div>
    );
  }

  return (
    <div className="my-orders">
      <div className="orders-header">
        <h2>My Orders</h2>
        <button 
          className="refresh-btn"
          onClick={() => window.location.reload()}
          disabled={loading}
        >
          {loading ? '...' : '🔄'}
        </button>
      </div>

      {loading && orders.length === 0 ? (
        <div className="loading">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet</p>
          <p className="hint">Place your first encrypted order to get started!</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.orderId} className="order-item">
              <div className="order-header">
                <span className={`order-type-badge ${order.orderType.toLowerCase()}`}>
                  {order.orderType}
                </span>
                <span className={`order-status ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-details">
                <div className="detail-row">
                  <span className="label">Order ID:</span>
                  <span className="value">#{order.orderId}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Pair:</span>
                  <span className="value">BASE/QUOTE</span>
                </div>
                <div className="detail-row">
                  <span className="label">Time:</span>
                  <span className="value">{order.timestamp}</span>
                </div>
                {order.encrypted && (
                  <div className="encrypted-notice">
                    🔒 Price & Amount Encrypted
                  </div>
                )}
              </div>

              <div className="order-actions">
                <button
                  className="decrypt-btn"
                  onClick={() => handleDecryptOrder(order.orderId)}
                >
                  🔓 Decrypt
                </button>
                {(order.status === 'ACTIVE' || order.status === 'PARTIAL') && (
                  <button
                    className="cancel-btn"
                    onClick={() => handleCancelOrder(order.orderId)}
                  >
                    Cancel
                  </button>
                )}
              </div>

              {selectedOrder && selectedOrder.orderId === order.orderId && (
                <div className="decrypted-info">
                  <h4>Decrypted Details:</h4>
                  <div className="detail-row">
                    <span className="label">Price:</span>
                    <span className="value">{selectedOrder.price} USDC</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Amount:</span>
                    <span className="value">{selectedOrder.amount}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Filled:</span>
                    <span className="value">{selectedOrder.filled}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="orders-footer">
        <p className="info-text">
          🔐 Only you can decrypt your order details
        </p>
      </div>
    </div>
  );
}

export default MyOrders;

