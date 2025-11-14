import React, { useState, useEffect } from 'react';
import './TradingPairs.css';

function TradingPairs({ contract, selectedPair, onSelectPair }) {
  const [pairs, setPairs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock trading pairs for demonstration
  // In production, fetch from contract events or API
  useEffect(() => {
    const loadPairs = async () => {
      try {
        // Simulated trading pairs
        const mockPairs = [
          {
            id: 1,
            baseToken: '0x...WETH',
            quoteToken: '0x...USDC',
            symbol: 'WETH/USDC',
            volume24h: '1,234,567',
            change24h: '+2.5%',
            isActive: true
          },
          {
            id: 2,
            baseToken: '0x...WETH',
            quoteToken: '0x...DAI',
            symbol: 'WETH/DAI',
            volume24h: '987,654',
            change24h: '+1.8%',
            isActive: true
          },
          {
            id: 3,
            baseToken: '0x...DAI',
            quoteToken: '0x...USDC',
            symbol: 'DAI/USDC',
            volume24h: '543,210',
            change24h: '-0.2%',
            isActive: true
          }
        ];

        setPairs(mockPairs);
        if (!selectedPair && mockPairs.length > 0) {
          onSelectPair(mockPairs[0]);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error loading trading pairs:', error);
        setLoading(false);
      }
    };

    if (contract) {
      loadPairs();
    }
  }, [contract, selectedPair, onSelectPair]);

  if (loading) {
    return (
      <div className="trading-pairs">
        <h2>Trading Pairs</h2>
        <div className="loading">Loading pairs...</div>
      </div>
    );
  }

  return (
    <div className="trading-pairs">
      <h2>Trading Pairs</h2>
      <div className="pairs-list">
        {pairs.length === 0 ? (
          <div className="no-pairs">No trading pairs available</div>
        ) : (
          pairs.map((pair) => (
            <div
              key={pair.id}
              className={`pair-item ${selectedPair?.id === pair.id ? 'selected' : ''}`}
              onClick={() => onSelectPair(pair)}
            >
              <div className="pair-header">
                <span className="pair-symbol">{pair.symbol}</span>
                <span className={`pair-change ${pair.change24h.startsWith('+') ? 'positive' : 'negative'}`}>
                  {pair.change24h}
                </span>
              </div>
              <div className="pair-volume">
                <span className="label">24h Volume:</span>
                <span className="value">${pair.volume24h}</span>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="pair-info">
        <p className="info-text">
          🔒 All volumes are encrypted on-chain
        </p>
      </div>
    </div>
  );
}

export default TradingPairs;

