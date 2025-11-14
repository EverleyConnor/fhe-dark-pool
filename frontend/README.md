# FHE Dark Pool DEX - Frontend

React-based frontend for the FHE Dark Pool DEX, providing a user-friendly interface for privacy-preserving trading.

## Features

- 🔐 **Wallet Integration**: Connect with MetaMask and other Web3 wallets
- 📊 **Trading Interface**: Intuitive order placement and management
- 🔒 **Privacy First**: All sensitive data encrypted before submission
- 📱 **Responsive Design**: Works on desktop and mobile
- ⚡ **Real-time Updates**: Live order book and user orders
- 🎨 **Modern UI**: Beautiful gradient design with smooth animations

## Quick Start

### Installation

```bash
npm install
```

### Configuration

Create `.env` file:

```bash
REACT_APP_DARK_POOL_ADDRESS=0x...
REACT_APP_NETWORK_ID=9000
REACT_APP_NETWORK_NAME=Zama Testnet
```

### Development

```bash
npm start
```

Opens at `http://localhost:3000`

### Production Build

```bash
npm run build
```

Builds optimized production version in `build/` directory.

## Project Structure

```
src/
├── components/
│   ├── WalletConnect.js      # Wallet connection
│   ├── TradingPairs.js       # Trading pair selector
│   ├── OrderBook.js          # Order book display
│   ├── PlaceOrder.js         # Order placement form
│   └── MyOrders.js           # User's orders
├── App.js                    # Main application
├── App.css                   # Global styles
├── index.js                  # Entry point
└── index.css                 # Base styles
```

## Components

### WalletConnect
Handles Web3 wallet connection and displays user address.

### TradingPairs
Lists available trading pairs with 24h volume and price changes.

### OrderBook
Displays active orders count and explains privacy features.

### PlaceOrder
Form for placing encrypted buy/sell orders with price and amount inputs.

### MyOrders
Shows user's orders with decrypt and cancel functionality.

## Usage

### Connect Wallet

1. Click "Connect Wallet" button
2. Approve connection in MetaMask
3. Ensure you're on Zama Testnet

### Place Order

1. Select a trading pair
2. Choose BUY or SELL
3. Enter price and amount
4. Values are encrypted automatically
5. Submit order

### View Orders

1. Check "My Orders" section
2. Click "Decrypt" to view your order details
3. Cancel active orders if needed

## FHE Integration

The frontend uses `fhevmjs` to encrypt sensitive data before sending to the blockchain:

```javascript
// Encrypt values (example)
const instance = await createFhevmInstance();
const encryptedPrice = instance.encrypt64(price);
const encryptedAmount = instance.encrypt64(amount);
const inputProof = instance.generateProof();
```

## Styling

The UI uses modern CSS with:
- Gradient backgrounds
- Smooth transitions
- Responsive grid layouts
- Custom animations

### Color Palette

- Primary: `#667eea` (Purple Blue)
- Secondary: `#764ba2` (Purple)
- Success: `#10b981` (Green)
- Error: `#e74c3c` (Red)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers with Web3 support

## Development Tips

### Hot Reload

Changes to component files trigger automatic reload.

### Debug Mode

Open browser DevTools for console logs and error messages.

### Network Issues

If MetaMask shows wrong network:
1. Go to Settings > Networks
2. Add Zama Testnet manually
3. Switch to new network

## Build Optimization

The production build includes:
- Minification
- Tree shaking
- Code splitting
- Asset optimization

## Testing

```bash
npm test
```

Runs test suite in watch mode.

## Deployment

### Static Hosting

Deploy `build/` folder to:
- Vercel
- Netlify
- GitHub Pages
- IPFS

### Example (Vercel)

```bash
npm run build
vercel --prod
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| REACT_APP_DARK_POOL_ADDRESS | Contract address | Yes |
| REACT_APP_NETWORK_ID | Chain ID | No |
| REACT_APP_NETWORK_NAME | Network name | No |

## Troubleshooting

### "Contract not deployed"
- Check REACT_APP_DARK_POOL_ADDRESS is set
- Verify contract is deployed on current network

### "Transaction failed"
- Check wallet has sufficient funds
- Verify you're on correct network
- Ensure trading pair is active

### "Can't connect wallet"
- Install MetaMask
- Reload page
- Check browser console for errors

## Contributing

Contributions welcome! Please:
1. Fork repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## License

MIT License - see LICENSE file

---

Built with React and Zama's fhEVM ❤️

