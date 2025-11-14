import React, { useState, useEffect } from 'react';
import './App.css';
import { ethers } from 'ethers';
import OrderBook from './components/OrderBook';
import PlaceOrder from './components/PlaceOrder';
import MyOrders from './components/MyOrders';
import TradingPairs from './components/TradingPairs';
import WalletConnect from './components/WalletConnect';

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [darkPoolContract, setDarkPoolContract] = useState(null);
  const [selectedPair, setSelectedPair] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Contract addresses (update after deployment)
  const DARK_POOL_ADDRESS = process.env.REACT_APP_DARK_POOL_ADDRESS || '';
  
  const DARK_POOL_ABI = [
    "function addTradingPair(address baseToken, address quoteToken) external",
    "function placeOrder(address baseToken, address quoteToken, uint8 orderType, bytes calldata encryptedPrice, bytes calldata encryptedAmount, bytes calldata inputProof) external returns (uint256)",
    "function cancelOrder(uint256 orderId) external",
    "function getUserOrders(address user) external view returns (uint256[])",
    "function getOrder(uint256 orderId) external view returns (address trader, address baseToken, address quoteToken, uint8 orderType, uint8 status, uint256 timestamp)",
    "function getActiveOrderCount() external view returns (uint256)",
    "function decryptOrderPrice(uint256 orderId) external view returns (uint64)",
    "function decryptOrderAmount(uint256 orderId) external view returns (uint64)",
    "function decryptOrderFilled(uint256 orderId) external view returns (uint64)",
    "function tradingFee() external view returns (uint256)",
    "event OrderPlaced(uint256 indexed orderId, address indexed trader, address indexed baseToken, address quoteToken, uint8 orderType, uint256 timestamp)",
    "event OrderMatched(uint256 indexed buyOrderId, uint256 indexed sellOrderId, address indexed baseToken, address quoteToken)",
    "event OrderCancelled(uint256 indexed orderId, address indexed trader)",
    "event OrderFilled(uint256 indexed orderId, address indexed trader)"
  ];

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert('Please install MetaMask to use this application');
        return;
      }

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await web3Provider.send("eth_requestAccounts", []);
      const web3Signer = await web3Provider.getSigner();
      
      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(accounts[0]);
      setIsConnected(true);

      if (DARK_POOL_ADDRESS) {
        const contract = new ethers.Contract(
          DARK_POOL_ADDRESS,
          DARK_POOL_ABI,
          web3Signer
        );
        setDarkPoolContract(contract);
      }

      console.log('Connected to wallet:', accounts[0]);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet');
    }
  };

  const disconnectWallet = () => {
    setProvider(null);
    setSigner(null);
    setAccount(null);
    setDarkPoolContract(null);
    setIsConnected(false);
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          disconnectWallet();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-content">
          <div className="logo-section">
            <h1>🔐 FHE Dark Pool DEX</h1>
            <p className="tagline">Privacy-Preserving Trading powered by Zama</p>
          </div>
          <WalletConnect
            isConnected={isConnected}
            account={account}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
          />
        </div>
      </header>

      <main className="App-main">
        {!isConnected ? (
          <div className="connect-prompt">
            <div className="connect-card">
              <h2>Welcome to FHE Dark Pool DEX</h2>
              <p>Connect your wallet to start trading with complete privacy</p>
              <button className="connect-button-large" onClick={connectWallet}>
                Connect Wallet
              </button>
              <div className="features">
                <div className="feature">
                  <span className="feature-icon">🔒</span>
                  <h3>Encrypted Orders</h3>
                  <p>All prices and amounts remain private</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">🛡️</span>
                  <h3>MEV Protection</h3>
                  <p>Orders cannot be front-run</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">⚡</span>
                  <h3>Auto Matching</h3>
                  <p>Orders match automatically on-chain</p>
                </div>
              </div>
            </div>
          </div>
        ) : !DARK_POOL_ADDRESS ? (
          <div className="error-message">
            <h2>⚠️ Configuration Required</h2>
            <p>Please set REACT_APP_DARK_POOL_ADDRESS in your .env file</p>
            <p>Deploy the contract first using: npm run deploy</p>
          </div>
        ) : (
          <div className="trading-interface">
            <div className="trading-row">
              <div className="panel trading-pairs-panel">
                <TradingPairs
                  contract={darkPoolContract}
                  selectedPair={selectedPair}
                  onSelectPair={setSelectedPair}
                />
              </div>
              <div className="panel orderbook-panel">
                <OrderBook
                  contract={darkPoolContract}
                  selectedPair={selectedPair}
                />
              </div>
            </div>
            <div className="trading-row">
              <div className="panel place-order-panel">
                <PlaceOrder
                  contract={darkPoolContract}
                  selectedPair={selectedPair}
                  account={account}
                />
              </div>
              <div className="panel my-orders-panel">
                <MyOrders
                  contract={darkPoolContract}
                  account={account}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>Built with Zama fhEVM Technology | Fully Homomorphic Encryption</p>
        <p className="footer-links">
          <a href="https://docs.zama.ai" target="_blank" rel="noopener noreferrer">
            Documentation
          </a>
          {" | "}
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;

