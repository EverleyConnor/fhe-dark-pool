import React, { useState, useEffect } from 'react';
import './OrderBook.css';

function OrderBook({ contract, selectedPair }) {
  const [orderCount, setOrderCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOrderBook = async () => {
      if (!contract || !selectedPair) return;
      
      setLoading(true);
      try {
        const count = await contract.getActiveOrderCount();
        setOrderCount(Number(count));
      } catch (error) {
        console.error('Error loading order book:', error);
      }
      setLoading(false);
    };

    loadOrderBook();

    // Refresh every 10 seconds
    const interval = setInterval(loadOrderBook, 10000);
    return () => clearInterval(interval);
  }, [contract, selectedPair]);

  if (!selectedPair) {
    return (
      <div className="order-book">
        <h2>Order Book</h2>
        <div className="no-selection">
          <p>Select a trading pair to view orders</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-book">
      <div className="order-book-header">
        <h2>Order Book - {selectedPair.symbol}</h2>
        <div className="order-stats">
          <span className="stat-item">
            <span className="stat-label">Active Orders:</span>
            <span className="stat-value">{loading ? '...' : orderCount}</span>
          </span>
        </div>
      </div>

      <div className="order-book-content">
        <div className="privacy-notice">
          <div className="privacy-icon">🔐</div>
          <h3>Privacy-Preserving Order Book</h3>
          <p>
            All orders in this dark pool are fully encrypted using Zama's FHE technology.
            Prices and quantities remain private until execution.
          </p>
          <div className="features-grid">
            <div className="feature-item">
              <span className="icon">🔒</span>
              <div>
                <strong>Encrypted Prices</strong>
                <p>Order prices are hidden from other traders</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="icon">🛡️</span>
              <div>
                <strong>MEV Protection</strong>
                <p>No front-running or sandwich attacks</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="icon">⚡</span>
              <div>
                <strong>Auto Matching</strong>
                <p>Orders match automatically in encrypted state</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="icon">👁️</span>
              <div>
                <strong>Your Orders Only</strong>
                <p>You can only decrypt your own orders</p>
              </div>
            </div>
          </div>
        </div>

        <div className="order-book-explanation">
          <h4>How It Works</h4>
          <ol>
            <li>
              <strong>Place Order:</strong> Your price and amount are encrypted before submission
            </li>
            <li>
              <strong>On-Chain Storage:</strong> Encrypted orders are stored on the blockchain
            </li>
            <li>
              <strong>Private Matching:</strong> The matching engine compares orders in encrypted state
            </li>
            <li>
              <strong>Execution:</strong> When orders match, trades execute automatically
            </li>
            <li>
              <strong>Decrypt Results:</strong> Only you can decrypt your filled amounts
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default OrderBook;

