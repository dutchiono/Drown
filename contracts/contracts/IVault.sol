// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IVault {
    // EVENTS
    event Deposit(address indexed user, uint256 ethAmount, uint256 sharesMinted);
    event Withdraw(address indexed user, uint256 sharesBurned, uint256 ethOut, address[] tokensOut, uint256[] amountsOut);
    event TradeExecuted(address indexed tokenIn, address indexed tokenOut, uint256 amountIn, uint256 amountOut);

    // USER ACTIONS
    function deposit() external payable returns (uint256 shares);
    
    // In-Kind usage: Returns ETH + Array of Tokens
    function withdraw(uint256 shares) external returns (uint256 ethOut, address[] memory tokens, uint256[] memory amounts);

    // READ
    function totalAssets() external view returns (uint256 ethBalance, address[] memory tokens, uint256[] memory tokenBalances);
    function getSharePrice() external view returns (uint256 ethPerShare); // Estimate only

    // MANAGER ACTIONS
    function executeSwap(
        address tokenIn, 
        address tokenOut, 
        uint256 amountIn, 
        uint256 minAmountOut
    ) external;
}
