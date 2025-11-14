# Deployment Guide - FHE Dark Pool DEX

## Prerequisites

Before deploying, ensure you have:

1. **Node.js and npm**
   ```bash
   node --version  # v18 or higher
   npm --version
   ```

2. **Wallet Setup**
   - MetaMask or similar Web3 wallet
   - Private key with testnet funds
   - Testnet ETH for gas fees

3. **Environment Variables**
   - Copy `.env.example` to `.env`
   - Fill in required values

## Step-by-Step Deployment

### 1. Install Dependencies

```bash
# Install smart contract dependencies
npm install

# Install frontend dependencies
npm run frontend:install
```

### 2. Configure Environment

Edit `.env` file:

```bash
# Your deployer private key (NEVER commit this!)
PRIVATE_KEY=your_private_key_here

# Network URLs (optional, defaults are set)
ZAMA_TESTNET_URL=https://testnet.zama.ai
ZAMA_DEVNET_URL=https://devnet.zama.ai

# Gas reporting
REPORT_GAS=false
```

### 3. Compile Contracts

```bash
npm run compile
```

Expected output:
```
Compiled 3 Solidity files successfully
```

### 4. Run Tests (Optional but Recommended)

```bash
npm test
```

All tests should pass before deployment.

### 5. Deploy to Local Network (Testing)

**Terminal 1** - Start local node:
```bash
npm run node
```

**Terminal 2** - Deploy:
```bash
npm run deploy
```

### 6. Deploy to Zama Testnet

```bash
npm run deploy:testnet
```

**Important**: Save the deployment output!

Example output:
```
==============================================================
DEPLOYMENT SUMMARY
==============================================================
DarkPoolDEX:     0x1234567890123456789012345678901234567890
USDC:            0xabcdef0123456789abcdef0123456789abcdef01
WETH:            0x0fedcba9876543210fedcba9876543210fedcba9
DAI:             0x1111111111111111111111111111111111111111
Fee Collector:   0x...
Trading Fee:     0.3 %
==============================================================
```

### 7. Configure Frontend

Create `frontend/.env`:

```bash
# Use the DarkPoolDEX address from deployment
REACT_APP_DARK_POOL_ADDRESS=0x1234567890123456789012345678901234567890

# Network configuration
REACT_APP_NETWORK_ID=9000
REACT_APP_NETWORK_NAME=Zama Testnet
```

### 8. Build and Run Frontend

```bash
# Development mode
npm run frontend

# Production build
cd frontend
npm run build
```

Frontend will be available at `http://localhost:3000`

## Verification

### Verify Smart Contracts

```bash
npx hardhat verify --network zama-testnet \
  0x<DARK_POOL_ADDRESS> \
  "0x<FEE_COLLECTOR_ADDRESS>" \
  30
```

### Test Deployment

1. **Connect Wallet**
   - Open frontend
   - Click "Connect Wallet"
   - Switch to Zama Testnet in MetaMask

2. **Test Trading Pair**
   - Should see WETH/USDC and other pairs
   - Select a pair

3. **Place Test Order**
   - Enter price and amount
   - Submit order
   - Check transaction in block explorer

4. **View Orders**
   - Check "My Orders" section
   - Try decrypting your order
   - Verify encryption is working

## Network Configuration

### Add Zama Testnet to MetaMask

**Network Details:**
- Network Name: Zama Testnet
- RPC URL: https://testnet.zama.ai
- Chain ID: 9000
- Currency Symbol: ZAMA
- Block Explorer: (if available)

### Get Testnet Tokens

1. **Get Test ETH/ZAMA**
   - Use Zama testnet faucet
   - Or contact Zama team

2. **Mint Mock Tokens** (for testing)
   ```bash
   # In Hardhat console
   npx hardhat console --network zama-testnet
   
   > const USDC = await ethers.getContractAt("MockERC20", "0x...")
   > await USDC.faucet(ethers.parseUnits("10000", 6))
   ```

## Troubleshooting

### Common Issues

#### 1. "Insufficient funds for gas"
**Solution**: Get more testnet tokens from faucet

#### 2. "Contract deployment failed"
**Solutions**:
- Check network connection
- Verify private key has funds
- Ensure correct network in hardhat.config.js

#### 3. "Frontend can't connect to contract"
**Solutions**:
- Verify REACT_APP_DARK_POOL_ADDRESS is set correctly
- Check network ID matches
- Clear browser cache and reload

#### 4. "Transaction reverted"
**Solutions**:
- Check trading pair is active
- Verify encrypted inputs are valid
- Ensure order amounts are > 0

### Debug Mode

Enable verbose logging:

```javascript
// In hardhat.config.js
module.exports = {
  // ...
  solidity: {
    // ...
    settings: {
      // ...
      debug: {
        revertStrings: "debug"
      }
    }
  }
};
```

## Security Checklist

Before mainnet deployment:

- [ ] Complete security audit
- [ ] Test all functions thoroughly
- [ ] Review access controls
- [ ] Check for reentrancy vulnerabilities
- [ ] Verify encryption implementations
- [ ] Test edge cases
- [ ] Set appropriate fee limits
- [ ] Use multi-sig for admin functions
- [ ] Implement timelock for upgrades
- [ ] Monitor gas costs

## Production Deployment

### Additional Steps for Mainnet

1. **Security Audit**
   - Hire professional auditors
   - Fix all findings
   - Get audit report

2. **Testnet Beta**
   - Run on testnet for 2-4 weeks
   - Invite beta users
   - Monitor for issues

3. **Multi-sig Setup**
   - Create Gnosis Safe
   - Transfer ownership to multi-sig
   - Require 3/5 signatures for admin actions

4. **Monitoring**
   - Set up Tenderly alerts
   - Monitor contract events
   - Track gas usage

5. **Documentation**
   - Complete user guide
   - API documentation
   - FAQ section

6. **Marketing**
   - Announce launch
   - Create demo videos
   - Write blog posts

## Continuous Deployment

### CI/CD Pipeline

Example GitHub Actions workflow:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run deploy:testnet
        env:
          PRIVATE_KEY: ${{ secrets.PRIVATE_KEY }}
```

## Backup and Recovery

### Backup Critical Data

1. **Deployment Addresses**
   - Save in `deployments/` directory
   - Commit to version control (public info)

2. **Private Keys**
   - Store securely (NOT in git)
   - Use hardware wallet for mainnet
   - Keep encrypted backups

3. **Configuration**
   - Document all contract settings
   - Save trading pair configurations
   - Record fee parameters

### Recovery Procedures

If something goes wrong:

1. **Contract Issues**
   - Deploy new version
   - Migrate liquidity if needed
   - Notify users

2. **Frontend Issues**
   - Rollback to previous version
   - Fix bugs
   - Redeploy

3. **Data Loss**
   - Recover from backups
   - Query blockchain for state
   - Reconstruct from events

## Support

Need help with deployment?

- **Documentation**: See README.md and ARCHITECTURE.md
- **GitHub Issues**: [repository-url]
- **Discord**: [discord-link]
- **Email**: [support-email]

## Next Steps

After successful deployment:

1. Add more trading pairs
2. Monitor trading activity
3. Gather user feedback
4. Plan feature improvements
5. Consider security audit
6. Optimize gas costs
7. Scale infrastructure

---

Good luck with your deployment! 🚀

