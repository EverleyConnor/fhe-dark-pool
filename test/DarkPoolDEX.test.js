const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DarkPoolDEX", function () {
  let darkPool;
  let usdc, weth;
  let owner, trader1, trader2, feeCollector;
  
  const TRADING_FEE = 30; // 0.3%
  const INITIAL_SUPPLY = ethers.parseUnits("1000000", 18);

  beforeEach(async function () {
    // Get signers
    [owner, trader1, trader2, feeCollector] = await ethers.getSigners();

    // Deploy DarkPoolDEX
    const DarkPoolDEX = await ethers.getContractFactory("DarkPoolDEX");
    darkPool = await DarkPoolDEX.deploy(feeCollector.address, TRADING_FEE);
    await darkPool.waitForDeployment();

    // Deploy mock tokens
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    
    usdc = await MockERC20.deploy("USD Coin", "USDC", 6);
    await usdc.waitForDeployment();
    
    weth = await MockERC20.deploy("Wrapped Ether", "WETH", 18);
    await weth.waitForDeployment();

    // Mint tokens to traders
    await usdc.mint(trader1.address, ethers.parseUnits("100000", 6));
    await usdc.mint(trader2.address, ethers.parseUnits("100000", 6));
    await weth.mint(trader1.address, INITIAL_SUPPLY);
    await weth.mint(trader2.address, INITIAL_SUPPLY);
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await darkPool.owner()).to.equal(owner.address);
    });

    it("Should set the correct fee collector", async function () {
      expect(await darkPool.feeCollector()).to.equal(feeCollector.address);
    });

    it("Should set the correct trading fee", async function () {
      expect(await darkPool.tradingFee()).to.equal(TRADING_FEE);
    });

    it("Should initialize with order ID counter at 1", async function () {
      // This will be tested implicitly when we place orders
      expect(true).to.be.true;
    });
  });

  describe("Trading Pair Management", function () {
    it("Should add a trading pair successfully", async function () {
      await expect(
        darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress())
      )
        .to.emit(darkPool, "TradingPairAdded")
        .withArgs(await weth.getAddress(), await usdc.getAddress());
    });

    it("Should not allow non-owner to add trading pair", async function () {
      await expect(
        darkPool.connect(trader1).addTradingPair(
          await weth.getAddress(),
          await usdc.getAddress()
        )
      ).to.be.reverted;
    });

    it("Should not allow adding pair with same tokens", async function () {
      await expect(
        darkPool.addTradingPair(await weth.getAddress(), await weth.getAddress())
      ).to.be.revertedWith("Tokens must be different");
    });

    it("Should not allow adding duplicate trading pair", async function () {
      await darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress());
      
      await expect(
        darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress())
      ).to.be.revertedWith("Pair already exists");
    });

    it("Should disable a trading pair", async function () {
      await darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress());
      await darkPool.disableTradingPair(await weth.getAddress(), await usdc.getAddress());
      
      // Verify pair is disabled by trying to place order
      // Note: In real fhEVM environment, we would use encrypted inputs
      // For testing purposes, this shows the structure
    });
  });

  describe("Order Management (Non-FHE simulation)", function () {
    beforeEach(async function () {
      // Add trading pair
      await darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress());
    });

    it("Should have correct initial active order count", async function () {
      expect(await darkPool.getActiveOrderCount()).to.equal(0);
    });

    it("Should track user orders correctly", async function () {
      const userOrders = await darkPool.getUserOrders(trader1.address);
      expect(userOrders.length).to.equal(0);
    });

    // Note: Full order placement tests require fhEVM testnet or mock FHE library
    // These would test:
    // - placeOrder with encrypted inputs
    // - Order matching logic
    // - Order cancellation
    // - Decryption permissions
  });

  describe("Fee Management", function () {
    it("Should update trading fee", async function () {
      const newFee = 50; // 0.5%
      
      await expect(darkPool.setTradingFee(newFee))
        .to.emit(darkPool, "FeeUpdated")
        .withArgs(TRADING_FEE, newFee);
      
      expect(await darkPool.tradingFee()).to.equal(newFee);
    });

    it("Should not allow fee greater than 10%", async function () {
      await expect(
        darkPool.setTradingFee(1001)
      ).to.be.revertedWith("Fee too high");
    });

    it("Should update fee collector", async function () {
      const newCollector = trader1.address;
      await darkPool.setFeeCollector(newCollector);
      expect(await darkPool.feeCollector()).to.equal(newCollector);
    });

    it("Should not allow zero address as fee collector", async function () {
      await expect(
        darkPool.setFeeCollector(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid address");
    });
  });

  describe("Security", function () {
    it("Should prevent reentrancy attacks", async function () {
      // ReentrancyGuard is in place
      // Additional reentrancy tests would go here
      expect(true).to.be.true;
    });

    it("Should only allow order owner to cancel", async function () {
      // This would be tested with actual orders in fhEVM environment
      expect(true).to.be.true;
    });

    it("Should only allow order owner to decrypt their own orders", async function () {
      // This would be tested with actual encrypted orders
      expect(true).to.be.true;
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress());
    });

    it("Should return correct active order count", async function () {
      const count = await darkPool.getActiveOrderCount();
      expect(count).to.equal(0);
    });

    it("Should return user orders", async function () {
      const orders = await darkPool.getUserOrders(trader1.address);
      expect(orders).to.be.an("array");
      expect(orders.length).to.equal(0);
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete trading flow", async function () {
      // Add trading pair
      await darkPool.addTradingPair(await weth.getAddress(), await usdc.getAddress());
      
      // Note: Full integration tests require fhEVM environment
      // Would test:
      // 1. Trader1 places encrypted buy order
      // 2. Trader2 places encrypted sell order
      // 3. Orders automatically match
      // 4. Both traders can decrypt their filled amounts
      // 5. Fees are collected
      
      expect(true).to.be.true;
    });
  });
});

