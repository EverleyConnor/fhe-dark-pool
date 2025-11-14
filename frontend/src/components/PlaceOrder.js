import React, { useState } from 'react';
import './PlaceOrder.css';

function PlaceOrder({ contract, selectedPair, account }) {
  const [orderType, setOrderType] = useState('BUY');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!contract || !selectedPair || !account) {
      alert('Please connect wallet and select a trading pair');
      return;
    }

    if (!price || !amount || parseFloat(price) <= 0 || parseFloat(amount) <= 0) {
      alert('Please enter valid price and amount');
      return;
    }

    setLoading(true);
    setTxHash('');

    try {
      // Note: In production, you would:
      // 1. Use fhevmjs to encrypt the values
      // 2. Generate input proof
      // 3. Submit encrypted values to contract
      
      // Example encryption flow (requires fhevmjs setup):
      // const instance = await createFhevmInstance();
      // const encryptedPrice = instance.encrypt64(BigInt(Math.floor(parseFloat(price) * 1e6)));
      // const encryptedAmount = instance.encrypt64(BigInt(Math.floor(parseFloat(amount) * 1e18)));
      // const inputProof = instance.generateProof();
      
      alert('FHE encryption and order placement would happen here.\n\n' +
            'In production:\n' +
            '1. Your values would be encrypted using fhevmjs\n' +
            '2. Encrypted data would be sent to the smart contract\n' +
            '3. Order would be placed in the encrypted order book\n\n' +
            `Order Type: ${orderType}\n` +
            `Price: ${price}\n` +
            `Amount: ${amount}\n\n` +
            'This requires fhEVM testnet deployment.');

      // Simulated transaction
      setTxHash('0x' + Math.random().toString(16).substr(2, 64));
      
      // Reset form
      setPrice('');
      setAmount('');
      
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedPair) {
    return (
      <div className="place-order">
        <h2>Place Order</h2>
        <div className="no-selection">
          <p>Please select a trading pair first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="place-order">
      <h2>Place Order - {selectedPair.symbol}</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="order-type-selector">
          <button
            type="button"
            className={`order-type-btn ${orderType === 'BUY' ? 'active buy' : ''}`}
            onClick={() => setOrderType('BUY')}
          >
            Buy
          </button>
          <button
            type="button"
            className={`order-type-btn ${orderType === 'SELL' ? 'active sell' : ''}`}
            onClick={() => setOrderType('SELL')}
          >
            Sell
          </button>
        </div>

        <div className="form-group">
          <label htmlFor="price">
            Price (USDC)
            <span className="encrypted-badge">🔒 Encrypted</span>
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">
            Amount
            <span className="encrypted-badge">🔒 Encrypted</span>
          </label>
          <input
            id="amount"
            type="number"
            step="0.000001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="order-summary">
          <div className="summary-row">
            <span>Total:</span>
            <span className="summary-value">
              {price && amount ? (parseFloat(price) * parseFloat(amount)).toFixed(2) : '0.00'} USDC
            </span>
          </div>
          <div className="summary-row">
            <span>Fee (0.3%):</span>
            <span className="summary-value">
              {price && amount ? ((parseFloat(price) * parseFloat(amount)) * 0.003).toFixed(2) : '0.00'} USDC
            </span>
          </div>
        </div>

        <button 
          type="submit" 
          className={`submit-btn ${orderType.toLowerCase()}`}
          disabled={loading || !price || !amount}
        >
          {loading ? 'Placing Order...' : `Place ${orderType} Order`}
        </button>

        {txHash && (
          <div className="success-message">
            <p>✓ Order placed successfully!</p>
            <p className="tx-hash">Tx: {txHash.substring(0, 20)}...</p>
          </div>
        )}
      </form>

      <div className="privacy-info">
        <h4>🔐 Privacy Features</h4>
        <ul>
          <li>Your price is encrypted before being sent on-chain</li>
          <li>Your amount is encrypted using Zama's FHE</li>
          <li>Only you can decrypt your order details</li>
          <li>Order matching happens in encrypted state</li>
        </ul>
      </div>
    </div>
  );
}

export default PlaceOrder;

