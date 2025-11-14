import React from 'react';
import './WalletConnect.css';

function WalletConnect({ isConnected, account, onConnect, onDisconnect }) {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="wallet-connect">
      {!isConnected ? (
        <button className="connect-button" onClick={onConnect}>
          Connect Wallet
        </button>
      ) : (
        <div className="wallet-info">
          <div className="address-badge">
            <span className="status-dot"></span>
            {formatAddress(account)}
          </div>
          <button className="disconnect-button" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

export default WalletConnect;

