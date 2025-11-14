const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  console.log("Network:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // Deploy configuration
  const TRADING_FEE = 30; // 0.3% fee
  const FEE_COLLECTOR = deployer.address;

  // Deploy DarkPoolDEX
  console.log("\n1. Deploying DarkPoolDEX...");
  const DarkPoolDEX = await hre.ethers.getContractFactory("DarkPoolDEX");
  const darkPool = await DarkPoolDEX.deploy(FEE_COLLECTOR, TRADING_FEE);
  await darkPool.waitForDeployment();
  const darkPoolAddress = await darkPool.getAddress();
  console.log("✓ DarkPoolDEX deployed to:", darkPoolAddress);

  // Deploy Mock ERC20 tokens for testing
  console.log("\n2. Deploying Mock Tokens...");
  
  const MockERC20 = await hre.ethers.getContractFactory("MockERC20");
  
  // Deploy USDC mock
  const usdc = await MockERC20.deploy("USD Coin", "USDC", 6);
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("✓ USDC deployed to:", usdcAddress);

  // Deploy WETH mock
  const weth = await MockERC20.deploy("Wrapped Ether", "WETH", 18);
  await weth.waitForDeployment();
  const wethAddress = await weth.getAddress();
  console.log("✓ WETH deployed to:", wethAddress);

  // Deploy DAI mock
  const dai = await MockERC20.deploy("Dai Stablecoin", "DAI", 18);
  await dai.waitForDeployment();
  const daiAddress = await dai.getAddress();
  console.log("✓ DAI deployed to:", daiAddress);

  // Add trading pairs
  console.log("\n3. Adding trading pairs...");
  
  let tx = await darkPool.addTradingPair(wethAddress, usdcAddress);
  await tx.wait();
  console.log("✓ Added WETH/USDC pair");

  tx = await darkPool.addTradingPair(wethAddress, daiAddress);
  await tx.wait();
  console.log("✓ Added WETH/DAI pair");

  // Mint some tokens to deployer for testing
  console.log("\n4. Minting test tokens...");
  
  const INITIAL_SUPPLY = hre.ethers.parseUnits("1000000", 18);
  
  tx = await usdc.mint(deployer.address, hre.ethers.parseUnits("1000000", 6));
  await tx.wait();
  console.log("✓ Minted 1M USDC to deployer");

  tx = await weth.mint(deployer.address, INITIAL_SUPPLY);
  await tx.wait();
  console.log("✓ Minted 1M WETH to deployer");

  tx = await dai.mint(deployer.address, INITIAL_SUPPLY);
  await tx.wait();
  console.log("✓ Minted 1M DAI to deployer");

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("DarkPoolDEX:    ", darkPoolAddress);
  console.log("USDC:           ", usdcAddress);
  console.log("WETH:           ", wethAddress);
  console.log("DAI:            ", daiAddress);
  console.log("Fee Collector:  ", FEE_COLLECTOR);
  console.log("Trading Fee:    ", TRADING_FEE / 100, "%");
  console.log("=".repeat(60));

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    contracts: {
      DarkPoolDEX: darkPoolAddress,
      USDC: usdcAddress,
      WETH: wethAddress,
      DAI: daiAddress,
    },
    config: {
      feeCollector: FEE_COLLECTOR,
      tradingFee: TRADING_FEE,
    },
    timestamp: new Date().toISOString(),
  };

  const fs = require("fs");
  const path = require("path");
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const filename = `${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\n✓ Deployment info saved to:", `deployments/${filename}`);
  console.log("\nDeployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

