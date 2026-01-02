// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IVault.sol";
import "./MockERC20.sol"; // Using Mock for interface compatibility if needed, or just IERC20

contract CopyVault is IVault {
    // STORAGE
    address public manager;
    uint256 public totalShares;
    mapping(address => uint256) public balanceOf;
    
    // ASSET TRACKING
    address[] public activeTokens;
    mapping(address => bool) public isTokenActive;

    constructor(address _manager) {
        manager = _manager;
    }

    modifier onlyManager() {
        require(msg.sender == manager, "Not manager");
        _;
    }

    // Allow ETH donations (Profit)
    receive() external payable {}

    // --- USER ACTIONS ---

    /**
     * @dev User deposits ETH. 
     * SAFETY CHECK: To avoid complex pricing math/Oracle dependency, 
     * we only allow deposits when the Vault is in "Cash Only" mode (no active tokens).
     */
    function deposit() external payable override returns (uint256 shares) {
        require(activeTokens.length == 0, "Vault must be in Cash-Only mode to deposit");
        require(msg.value > 0, "Zero deposit");

        uint256 currentEthBalance = address(this).balance; 
        // Note: msg.value is already in address(this).balance
        
        if (totalShares == 0) {
            shares = msg.value;
        } else {
            // Prior to this deposit, balance was (current - msg.value)
            uint256 priorBalance = currentEthBalance - msg.value;
            require(priorBalance > 0, "Math error");
            shares = (msg.value * totalShares) / priorBalance;
        }

        totalShares += shares;
        balanceOf[msg.sender] += shares;

        emit Deposit(msg.sender, msg.value, shares);
    }

    /**
     * @dev In-Kind Withdrawal.
     * Burns shares and sends % of ETH and % of EACH active token.
     */
    function withdraw(uint256 shares) external override returns (uint256 ethOut, address[] memory tokens, uint256[] memory amounts) {
        require(shares > 0, "Zero withdraw");
        require(balanceOf[msg.sender] >= shares, "Insufficient balance");

        // 1. Calculate ETH portion
        ethOut = (address(this).balance * shares) / totalShares;
        
        // 2. Calculate Token portions
        uint256 len = activeTokens.length;
        tokens = new address[](len);
        amounts = new uint256[](len);

        for (uint256 i = 0; i < len; i++) {
            address token = activeTokens[i];
            uint256 bal = MockERC20(token).balanceOf(address(this));
            uint256 amt = (bal * shares) / totalShares;
            
            tokens[i] = token;
            amounts[i] = amt;

            if (amt > 0) {
                MockERC20(token).transfer(msg.sender, amt);
            }
        }

        // 3. Update State (Burn)
        balanceOf[msg.sender] -= shares;
        totalShares -= shares;

        // 4. Send ETH
        if (ethOut > 0) {
            (bool success, ) = msg.sender.call{value: ethOut}("");
            require(success, "ETH transfer failed");
        }

        emit Withdraw(msg.sender, shares, ethOut, tokens, amounts);
    }

    // --- MANAGER ACTIONS ---

    function executeSwap(
        address tokenIn, 
        address tokenOut, 
        uint256 amountIn, 
        uint256 minAmountOut
    ) external override onlyManager {
        // MOCK SWAP LOGIC
        // In prod, this would call Uniswap Router
        // For logic verification, we just move tokens if we (Vault) have them.
        
        // If Buying (ETH -> Token)
        if (tokenIn == address(0) || tokenIn == 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE) {
            // Assume we interact with Router
            // Here we just track the tokenOut
            _addActiveToken(tokenOut);
            
            // Emit event
            emit TradeExecuted(tokenIn, tokenOut, amountIn, 0); 
        } 
        // If Selling (Token -> ETH)
        else {
            // ...
            emit TradeExecuted(tokenIn, tokenOut, amountIn, 0);
        }
    }

    // --- READ ---

    function totalAssets() external view override returns (uint256 ethBalance, address[] memory tokens, uint256[] memory tokenBalances) {
        uint256 len = activeTokens.length;
        uint256[] memory bals = new uint256[](len);
        for(uint i=0; i<len; i++) {
            bals[i] = MockERC20(activeTokens[i]).balanceOf(address(this));
        }
        return (address(this).balance, activeTokens, bals);
    }

    function getSharePrice() external view override returns (uint256 ethPerShare) {
        if (totalShares == 0) return 0;
        // Naive estimation for view only (Total ETH / Total Shares)
        // Does not include Token value
        return (address(this).balance * 1e18) / totalShares;
    }

    // Internal helper to track tokens
    function _addActiveToken(address token) internal {
        if (!isTokenActive[token]) {
            // CAP CHECK: Prevent Gas DoS
            require(activeTokens.length < 20, "Too many active tokens");
            activeTokens.push(token);
            isTokenActive[token] = true;
        }
    }
}
