// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AITraderLog
 * @notice Logs AI trading decisions on-chain for transparency
 * @dev All trades are virtual - this contract only logs decisions
 */
contract AITraderLog {
    struct Trade {
        uint256 timestamp;
        bool isBuy;
        uint256 avaxAmount;   // Amount in wei (18 decimals)
        uint256 usdValue;     // USD value in 6 decimals
        string reason;        // AI's reasoning for the trade
    }

    Trade[] public trades;
    address public owner;

    // Virtual portfolio tracking (6 decimals for USD, 18 for AVAX)
    uint256 public virtualUsdBalance;
    uint256 public virtualAvaxBalance;

    uint256 public constant INITIAL_USD_BALANCE = 10_000 * 1e6; // $10,000

    event TradeExecuted(
        uint256 indexed id,
        bool isBuy,
        uint256 avaxAmount,
        uint256 usdValue,
        string reason
    );

    event PortfolioReset(uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
        virtualUsdBalance = INITIAL_USD_BALANCE;
        virtualAvaxBalance = 0;
    }

    /**
     * @notice Log a trade executed by the AI
     * @param isBuy True for buy, false for sell
     * @param avaxAmount Amount of AVAX in wei (18 decimals)
     * @param usdValue USD value of the trade (6 decimals)
     * @param reason AI's reasoning for the trade
     */
    function logTrade(
        bool isBuy,
        uint256 avaxAmount,
        uint256 usdValue,
        string calldata reason
    ) external onlyOwner {
        // Update virtual balances
        if (isBuy) {
            require(virtualUsdBalance >= usdValue, "Insufficient USD balance");
            virtualUsdBalance -= usdValue;
            virtualAvaxBalance += avaxAmount;
        } else {
            require(virtualAvaxBalance >= avaxAmount, "Insufficient AVAX balance");
            virtualAvaxBalance -= avaxAmount;
            virtualUsdBalance += usdValue;
        }

        // Log the trade
        trades.push(Trade({
            timestamp: block.timestamp,
            isBuy: isBuy,
            avaxAmount: avaxAmount,
            usdValue: usdValue,
            reason: reason
        }));

        emit TradeExecuted(
            trades.length - 1,
            isBuy,
            avaxAmount,
            usdValue,
            reason
        );
    }

    /**
     * @notice Get all trades
     * @return Array of all trades
     */
    function getTrades() external view returns (Trade[] memory) {
        return trades;
    }

    /**
     * @notice Get a specific trade by ID
     * @param id Trade ID
     * @return Trade data
     */
    function getTrade(uint256 id) external view returns (Trade memory) {
        require(id < trades.length, "Trade does not exist");
        return trades[id];
    }

    /**
     * @notice Get total number of trades
     * @return Number of trades
     */
    function getTradeCount() external view returns (uint256) {
        return trades.length;
    }

    /**
     * @notice Get current virtual portfolio balances
     * @return usdBalance USD balance (6 decimals)
     * @return avaxBalance AVAX balance (18 decimals)
     */
    function getPortfolio() external view returns (uint256 usdBalance, uint256 avaxBalance) {
        return (virtualUsdBalance, virtualAvaxBalance);
    }

    /**
     * @notice Reset the portfolio to initial state (emergency function)
     */
    function resetPortfolio() external onlyOwner {
        virtualUsdBalance = INITIAL_USD_BALANCE;
        virtualAvaxBalance = 0;
        emit PortfolioReset(block.timestamp);
    }

    /**
     * @notice Transfer ownership
     * @param newOwner Address of new owner
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        owner = newOwner;
    }
}
