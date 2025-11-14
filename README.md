# FHE Dark Pool DEX

A privacy-preserving decentralized exchange (DEX) built with Zama's fhEVM technology, featuring encrypted order books and MEV protection.

## 🔐 Overview

FHE Dark Pool DEX is a revolutionary decentralized exchange that leverages Fully Homomorphic Encryption (FHE) to enable truly private trading. Unlike traditional DEXs where all order information is publicly visible, our dark pool keeps prices, quantities, and trader identities confidential while still enabling trustless on-chain order matching.

### Key Features

- **🔒 Encrypted Order Book**: All order prices and quantities remain encrypted on-chain
- **🛡️ MEV Protection**: Orders cannot be front-run since they're encrypted until execution
- **⚡ Automatic Matching**: Orders are matched automatically in encrypted state
- **🔄 Multiple Trading Pairs**: Support for various token pairs with configurable parameters
- **💰 Fair Fee Structure**: Transparent and adjustable trading fees
- **🎯 Privacy Preserving**: Only order owners can decrypt their own order details

## 🏗️ Architecture

### Smart Contracts

#### DarkPoolDEX.sol
Main contract implementing the encrypted order book and matching engine.

**Key Components:**
- Order structure with encrypted price/amount fields
- Trading pair management system
- Automatic order matching algorithm
- Privacy-preserving view functions
- Fee collection mechanism

#### MockERC20.sol
Test ERC20 tokens for development and testing purposes.

### Technology Stack

- **FHE Library**: Zama's fhEVM with TFHE operations
- **Smart Contracts**: Solidity 0.8.24
- **Development**: Hardhat
- **Testing**: Mocha/Chai
- **Frontend**: React with Web3 integration

## 🚀 Getting Started

### Prerequisites

```bash
Node.js >= 18.x
npm or yarn
```

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fhe-dark-pool
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your `.env` file with appropriate values:
```
PRIVATE_KEY=your_private_key_here
ZAMA_TESTNET_URL=https://testnet.zama.ai
```

### Compilation

Compile the smart contracts:
```bash
npm run compile
```

### Testing

Run the test suite:
```bash
npm test
```

Run tests with gas reporting:
```bash
REPORT_GAS=true npm test
```

### Deployment

Deploy to local network:
```bash
npm run node  # In one terminal
npm run deploy  # In another terminal
```

Deploy to Zama testnet:
```bash
npm run deploy:testnet
```

## 📖 Usage

### Adding a Trading Pair

```solidity
await darkPoolDEX.addTradingPair(baseTokenAddress, quoteTokenAddress);
```

### Placing an Order

```javascript
// Encrypt order parameters
const encryptedPrice = await encryptValue(price);
const encryptedAmount = await encryptValue(amount);

// Place order
await darkPoolDEX.placeOrder(
  baseToken,
  quoteToken,
  OrderType.BUY,  // or OrderType.SELL
  encryptedPrice,
  encryptedAmount,
  inputProof
);
```

### Viewing Your Orders

```javascript
// Get your order IDs
const orderIds = await darkPoolDEX.getUserOrders(yourAddress);

// Decrypt your order details (only you can do this)
const price = await darkPoolDEX.decryptOrderPrice(orderId);
const amount = await darkPoolDEX.decryptOrderAmount(orderId);
const filled = await darkPoolDEX.decryptOrderFilled(orderId);
```

### Cancelling an Order

```javascript
await darkPoolDEX.cancelOrder(orderId);
```

## 🔍 How It Works

### Order Placement

1. User encrypts order parameters (price, amount) using fhEVM client library
2. Encrypted order is submitted to the smart contract
3. Contract stores encrypted values without ever seeing plaintext
4. Order is added to the active order book

### Order Matching

1. Matching engine runs automatically when new orders are placed
2. Orders are compared in encrypted state using TFHE operations
3. When buy price ≥ sell price (determined via encrypted comparison), orders match
4. Trade execution occurs with encrypted amounts
5. Filled amounts are updated in encrypted state

### Privacy Guarantees

- **Price Privacy**: Only the order owner can decrypt their price
- **Amount Privacy**: Order quantities remain hidden from other traders
- **Execution Privacy**: Match details are only visible to involved parties
- **MEV Protection**: Encrypted orders cannot be front-run by miners/validators

## 🏆 Competition Submission

This project is submitted for the Zama Developer Program competition.

### Technical Highlights

1. **Full FHE Integration**: Utilizes euint64 encrypted integers for all sensitive data
2. **Gas Optimization**: Efficient order matching algorithm minimizes gas costs
3. **Security First**: Implements ReentrancyGuard and access controls
4. **Production Ready**: Comprehensive test suite and deployment scripts
5. **Scalability**: Supports multiple trading pairs and high order volumes

### Innovation

- First DEX with truly encrypted order book on fhEVM
- Novel encrypted order matching algorithm
- Practical MEV protection through encryption
- User-friendly privacy preservation

## 📁 Project Structure

```
fhe-dark-pool/
├── contracts/
│   ├── DarkPoolDEX.sol      # Main DEX contract
│   └── MockERC20.sol         # Test token
├── scripts/
│   └── deploy.js             # Deployment script
├── test/
│   └── DarkPoolDEX.test.js  # Test suite
├── frontend/                 # React frontend (separate)
├── hardhat.config.js        # Hardhat configuration
├── package.json
└── README.md
```

## 🔒 Security Considerations

### Access Control
- Only order owners can cancel their orders
- Only order owners can decrypt their order details
- Only contract owner can manage trading pairs and fees

### Encryption
- All sensitive data stored as euint64 (encrypted uint64)
- TFHE operations ensure computation on encrypted data
- No plaintext exposure during order matching

### Standard Protections
- ReentrancyGuard on critical functions
- Input validation on all parameters
- SafeMath operations through Solidity 0.8+

## 🛣️ Roadmap

- [ ] Advanced order types (limit, stop-loss, etc.)
- [ ] Order book depth visualization (privacy-preserving)
- [ ] Cross-chain trading support
- [ ] Liquidity mining rewards
- [ ] DAO governance for parameter changes
- [ ] Mobile application
- [ ] Advanced analytics dashboard

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For questions or issues, please open an issue on GitHub or contact the development team.

## 🙏 Acknowledgments

- Zama team for the amazing fhEVM technology
- OpenZeppelin for secure smart contract libraries
- The broader Ethereum and FHE communities

---

Built with ❤️ using Zama's fhEVM technology

