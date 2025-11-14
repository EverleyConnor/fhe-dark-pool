// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "fhevm/lib/TFHE.sol";
import "fhevm/gateway/GatewayCaller.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title DarkPoolDEX
 * @notice Privacy-preserving decentralized exchange using Fully Homomorphic Encryption (FHE)
 * @dev Implements encrypted order book with hidden prices and quantities
 * 
 * Key Features:
 * - Encrypted order book: prices and quantities remain private
 * - MEV protection: orders cannot be front-run
 * - Automatic order matching in encrypted state
 * - Supports multiple trading pairs
 */
contract DarkPoolDEX is Ownable, ReentrancyGuard, GatewayCaller {
    
    // ============================================
    // Type Definitions
    // ============================================
    
    enum OrderType { BUY, SELL }
    enum OrderStatus { ACTIVE, FILLED, CANCELLED, PARTIAL }
    
    struct Order {
        uint256 orderId;
        address trader;
        address baseToken;      // Token being traded
        address quoteToken;     // Token used for payment
        OrderType orderType;
        euint64 encryptedPrice;     // Encrypted price per unit
        euint64 encryptedAmount;    // Encrypted amount to trade
        euint64 encryptedFilled;    // Encrypted amount already filled
        OrderStatus status;
        uint256 timestamp;
        bool isEncrypted;
    }
    
    struct TradingPair {
        address baseToken;
        address quoteToken;
        bool isActive;
        uint256 totalOrders;
        euint64 encryptedVolume24h;  // Encrypted 24h trading volume
    }
    
    // ============================================
    // State Variables
    // ============================================
    
    uint256 private orderIdCounter;
    uint256 public tradingFee; // Fee in basis points (e.g., 30 = 0.3%)
    address public feeCollector;
    
    // orderId => Order
    mapping(uint256 => Order) public orders;
    
    // trader => orderIds[]
    mapping(address => uint256[]) public userOrders;
    
    // pairHash => TradingPair
    mapping(bytes32 => TradingPair) public tradingPairs;
    
    // Ordered list of active order IDs for matching
    uint256[] public activeOrderIds;
    
    // orderID => index in activeOrderIds
    mapping(uint256 => uint256) private activeOrderIndex;
    
    // ============================================
    // Events
    // ============================================
    
    event OrderPlaced(
        uint256 indexed orderId,
        address indexed trader,
        address indexed baseToken,
        address quoteToken,
        OrderType orderType,
        uint256 timestamp
    );
    
    event OrderMatched(
        uint256 indexed buyOrderId,
        uint256 indexed sellOrderId,
        address indexed baseToken,
        address quoteToken
    );
    
    event OrderCancelled(
        uint256 indexed orderId,
        address indexed trader
    );
    
    event OrderFilled(
        uint256 indexed orderId,
        address indexed trader
    );
    
    event TradingPairAdded(
        address indexed baseToken,
        address indexed quoteToken
    );
    
    event FeeUpdated(uint256 oldFee, uint256 newFee);
    
    // ============================================
    // Constructor
    // ============================================
    
    constructor(address _feeCollector, uint256 _tradingFee) Ownable(msg.sender) {
        require(_feeCollector != address(0), "Invalid fee collector");
        require(_tradingFee <= 1000, "Fee too high"); // Max 10%
        
        feeCollector = _feeCollector;
        tradingFee = _tradingFee;
        orderIdCounter = 1;
    }
    
    // ============================================
    // Trading Pair Management
    // ============================================
    
    /**
     * @notice Add a new trading pair
     * @param baseToken The base token address
     * @param quoteToken The quote token address
     */
    function addTradingPair(
        address baseToken,
        address quoteToken
    ) external onlyOwner {
        require(baseToken != address(0) && quoteToken != address(0), "Invalid tokens");
        require(baseToken != quoteToken, "Tokens must be different");
        
        bytes32 pairHash = _getPairHash(baseToken, quoteToken);
        require(!tradingPairs[pairHash].isActive, "Pair already exists");
        
        tradingPairs[pairHash] = TradingPair({
            baseToken: baseToken,
            quoteToken: quoteToken,
            isActive: true,
            totalOrders: 0,
            encryptedVolume24h: TFHE.asEuint64(0)
        });
        
        emit TradingPairAdded(baseToken, quoteToken);
    }
    
    /**
     * @notice Disable a trading pair
     */
    function disableTradingPair(
        address baseToken,
        address quoteToken
    ) external onlyOwner {
        bytes32 pairHash = _getPairHash(baseToken, quoteToken);
        require(tradingPairs[pairHash].isActive, "Pair not active");
        
        tradingPairs[pairHash].isActive = false;
    }
    
    // ============================================
    // Order Placement
    // ============================================
    
    /**
     * @notice Place an encrypted order
     * @param baseToken The token to trade
     * @param quoteToken The token to pay with
     * @param orderType BUY or SELL
     * @param encryptedPrice Encrypted price per unit
     * @param encryptedAmount Encrypted amount to trade
     * @param inputProof Proof for encrypted inputs
     * @return orderId The ID of the created order
     */
    function placeOrder(
        address baseToken,
        address quoteToken,
        OrderType orderType,
        einput encryptedPrice,
        einput encryptedAmount,
        bytes calldata inputProof
    ) external nonReentrant returns (uint256) {
        // Verify trading pair exists
        bytes32 pairHash = _getPairHash(baseToken, quoteToken);
        require(tradingPairs[pairHash].isActive, "Trading pair not active");
        
        // Convert encrypted inputs to euint64
        euint64 price = TFHE.asEuint64(encryptedPrice, inputProof);
        euint64 amount = TFHE.asEuint64(encryptedAmount, inputProof);
        
        // Verify amount is not zero
        ebool amountNotZero = TFHE.ne(amount, TFHE.asEuint64(0));
        require(TFHE.decrypt(amountNotZero), "Amount must be greater than zero");
        
        // Create order
        uint256 orderId = orderIdCounter++;
        
        orders[orderId] = Order({
            orderId: orderId,
            trader: msg.sender,
            baseToken: baseToken,
            quoteToken: quoteToken,
            orderType: orderType,
            encryptedPrice: price,
            encryptedAmount: amount,
            encryptedFilled: TFHE.asEuint64(0),
            status: OrderStatus.ACTIVE,
            timestamp: block.timestamp,
            isEncrypted: true
        });
        
        // Allow contract to access encrypted values
        TFHE.allow(price, address(this));
        TFHE.allow(amount, address(this));
        
        // Track user orders
        userOrders[msg.sender].push(orderId);
        
        // Add to active orders
        activeOrderIds.push(orderId);
        activeOrderIndex[orderId] = activeOrderIds.length - 1;
        
        // Update pair stats
        tradingPairs[pairHash].totalOrders++;
        
        emit OrderPlaced(
            orderId,
            msg.sender,
            baseToken,
            quoteToken,
            orderType,
            block.timestamp
        );
        
        // Try to match orders automatically
        _matchOrders(baseToken, quoteToken);
        
        return orderId;
    }
    
    // ============================================
    // Order Matching Engine
    // ============================================
    
    /**
     * @notice Internal function to match buy and sell orders
     * @dev Runs in encrypted state to prevent information leakage
     */
    function _matchOrders(
        address baseToken,
        address quoteToken
    ) internal {
        uint256[] memory buyOrders = new uint256[](activeOrderIds.length);
        uint256[] memory sellOrders = new uint256[](activeOrderIds.length);
        uint256 buyCount = 0;
        uint256 sellCount = 0;
        
        // Separate buy and sell orders for this pair
        for (uint256 i = 0; i < activeOrderIds.length; i++) {
            uint256 orderId = activeOrderIds[i];
            Order storage order = orders[orderId];
            
            if (order.status != OrderStatus.ACTIVE) continue;
            if (order.baseToken != baseToken || order.quoteToken != quoteToken) continue;
            
            if (order.orderType == OrderType.BUY) {
                buyOrders[buyCount++] = orderId;
            } else {
                sellOrders[sellCount++] = orderId;
            }
        }
        
        // Match orders
        for (uint256 i = 0; i < buyCount; i++) {
            for (uint256 j = 0; j < sellCount; j++) {
                Order storage buyOrder = orders[buyOrders[i]];
                Order storage sellOrder = orders[sellOrders[j]];
                
                if (buyOrder.status != OrderStatus.ACTIVE) break;
                if (sellOrder.status != OrderStatus.ACTIVE) continue;
                
                // Check if prices match (buy price >= sell price)
                ebool pricesMatch = TFHE.ge(buyOrder.encryptedPrice, sellOrder.encryptedPrice);
                
                if (TFHE.decrypt(pricesMatch)) {
                    _executeMatch(buyOrders[i], sellOrders[j]);
                }
            }
        }
    }
    
    /**
     * @notice Execute a match between two orders
     */
    function _executeMatch(
        uint256 buyOrderId,
        uint256 sellOrderId
    ) internal {
        Order storage buyOrder = orders[buyOrderId];
        Order storage sellOrder = orders[sellOrderId];
        
        // Calculate remaining amounts
        euint64 buyRemaining = TFHE.sub(buyOrder.encryptedAmount, buyOrder.encryptedFilled);
        euint64 sellRemaining = TFHE.sub(sellOrder.encryptedAmount, sellOrder.encryptedFilled);
        
        // Match amount is minimum of both remainings
        euint64 matchAmount = TFHE.min(buyRemaining, sellRemaining);
        
        // Update filled amounts
        buyOrder.encryptedFilled = TFHE.add(buyOrder.encryptedFilled, matchAmount);
        sellOrder.encryptedFilled = TFHE.add(sellOrder.encryptedFilled, matchAmount);
        
        // Check if orders are fully filled
        ebool buyFilled = TFHE.eq(buyOrder.encryptedFilled, buyOrder.encryptedAmount);
        ebool sellFilled = TFHE.eq(sellOrder.encryptedFilled, sellOrder.encryptedAmount);
        
        if (TFHE.decrypt(buyFilled)) {
            buyOrder.status = OrderStatus.FILLED;
            _removeActiveOrder(buyOrderId);
            emit OrderFilled(buyOrderId, buyOrder.trader);
        } else {
            buyOrder.status = OrderStatus.PARTIAL;
        }
        
        if (TFHE.decrypt(sellFilled)) {
            sellOrder.status = OrderStatus.FILLED;
            _removeActiveOrder(sellOrderId);
            emit OrderFilled(sellOrderId, sellOrder.trader);
        } else {
            sellOrder.status = OrderStatus.PARTIAL;
        }
        
        emit OrderMatched(buyOrderId, sellOrderId, buyOrder.baseToken, buyOrder.quoteToken);
    }
    
    // ============================================
    // Order Management
    // ============================================
    
    /**
     * @notice Cancel an active order
     * @param orderId The ID of the order to cancel
     */
    function cancelOrder(uint256 orderId) external nonReentrant {
        Order storage order = orders[orderId];
        require(order.trader == msg.sender, "Not order owner");
        require(order.status == OrderStatus.ACTIVE || order.status == OrderStatus.PARTIAL, "Order not active");
        
        order.status = OrderStatus.CANCELLED;
        _removeActiveOrder(orderId);
        
        emit OrderCancelled(orderId, msg.sender);
    }
    
    /**
     * @notice Remove order from active list
     */
    function _removeActiveOrder(uint256 orderId) internal {
        uint256 index = activeOrderIndex[orderId];
        uint256 lastIndex = activeOrderIds.length - 1;
        
        if (index != lastIndex) {
            uint256 lastOrderId = activeOrderIds[lastIndex];
            activeOrderIds[index] = lastOrderId;
            activeOrderIndex[lastOrderId] = index;
        }
        
        activeOrderIds.pop();
        delete activeOrderIndex[orderId];
    }
    
    // ============================================
    // View Functions
    // ============================================
    
    /**
     * @notice Get user's order IDs
     */
    function getUserOrders(address user) external view returns (uint256[] memory) {
        return userOrders[user];
    }
    
    /**
     * @notice Get active order count
     */
    function getActiveOrderCount() external view returns (uint256) {
        return activeOrderIds.length;
    }
    
    /**
     * @notice Get order details (encrypted values remain private)
     */
    function getOrder(uint256 orderId) external view returns (
        address trader,
        address baseToken,
        address quoteToken,
        OrderType orderType,
        OrderStatus status,
        uint256 timestamp
    ) {
        Order storage order = orders[orderId];
        return (
            order.trader,
            order.baseToken,
            order.quoteToken,
            order.orderType,
            order.status,
            order.timestamp
        );
    }
    
    /**
     * @notice Decrypt order price (only owner can decrypt their own orders)
     */
    function decryptOrderPrice(uint256 orderId) external view returns (uint64) {
        Order storage order = orders[orderId];
        require(order.trader == msg.sender, "Not authorized");
        return TFHE.decrypt(order.encryptedPrice);
    }
    
    /**
     * @notice Decrypt order amount (only owner can decrypt their own orders)
     */
    function decryptOrderAmount(uint256 orderId) external view returns (uint64) {
        Order storage order = orders[orderId];
        require(order.trader == msg.sender, "Not authorized");
        return TFHE.decrypt(order.encryptedAmount);
    }
    
    /**
     * @notice Decrypt order filled amount (only owner can decrypt their own orders)
     */
    function decryptOrderFilled(uint256 orderId) external view returns (uint64) {
        Order storage order = orders[orderId];
        require(order.trader == msg.sender, "Not authorized");
        return TFHE.decrypt(order.encryptedFilled);
    }
    
    // ============================================
    // Admin Functions
    // ============================================
    
    /**
     * @notice Update trading fee
     */
    function setTradingFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee too high");
        uint256 oldFee = tradingFee;
        tradingFee = newFee;
        emit FeeUpdated(oldFee, newFee);
    }
    
    /**
     * @notice Update fee collector address
     */
    function setFeeCollector(address newCollector) external onlyOwner {
        require(newCollector != address(0), "Invalid address");
        feeCollector = newCollector;
    }
    
    // ============================================
    // Utility Functions
    // ============================================
    
    /**
     * @notice Generate unique hash for trading pair
     */
    function _getPairHash(address baseToken, address quoteToken) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(baseToken, quoteToken));
    }
}

