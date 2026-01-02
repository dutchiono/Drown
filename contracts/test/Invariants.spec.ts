import { expect } from "chai";
import { ethers } from "hardhat";
import { CopyVault } from "../typechain-types";

/**
 * INVARIANT TESTS (LAYER 1)
 * These tests define the "System Truths". 
 * They are written BEFORE the implementation.
 * verified against: c:\Users\epj33\.gemini\GEMINI.md
 */

describe("CopyVault System Invariants", function () {
    let vault: CopyVault;
    let owner: any, manager: any, user1: any, user2: any;
    let mockTokenA: any, mockTokenB: any;

    // SETUP: Defined theoretically, as contract doesn't exist yet (TDD)
    beforeEach(async function () {
        [owner, manager, user1, user2] = await ethers.getSigners();
        // Hypothetical deployment
        const VaultFactory = await ethers.getContractFactory("CopyVault");
        vault = (await VaultFactory.deploy(manager.address)) as unknown as CopyVault;

        // Setup Mock Tokens (Hypothetical ERC20s for testing)
        const TokenFactory = await ethers.getContractFactory("MockERC20");
        mockTokenA = await TokenFactory.deploy("TokenA", "TKA");
        mockTokenB = await TokenFactory.deploy("TokenB", "TKB");
    });

    // INVARIANT 1: SHARE CONSERVATION
    // "Shares must strictly track deposits and withdrawals."
    it("INVARIANT: Total Shares must equal sum of User Shares", async function () {
        await vault.connect(user1).deposit({ value: ethers.parseEther("1.0") });
        await vault.connect(user2).deposit({ value: ethers.parseEther("2.0") });

        const shares1 = await vault.balanceOf(user1.address);
        const shares2 = await vault.balanceOf(user2.address);
        const totalShares = await vault.totalShares();

        // The Sum of parts must equal the Whole
        expect(totalShares).to.equal(shares1 + shares2);
    });

    // INVARIANT 2: SOLVENCY & PROPORTIONALITY (IN-KIND)
    // "The Vault cannot promise more assets than it holds."
    // "Withdrawal of X% of shares MUST return X% of EVERY asset."
    it("INVARIANT: Withdrawal returns exact proportional 'In-Kind' assets", async function () {
        // 1. Vault empty. User1 deposits 1 ETH (Get 100% ownership).
        // Uses Safe Deposit (Cash Only)
        await vault.connect(user1).deposit({ value: ethers.parseEther("1.0") });

        // 2. Vault acquires tokens (Simulate Manager Swap + Profit)
        // Manager registers token
        await vault.connect(manager).executeSwap(ethers.ZeroAddress, await mockTokenA.getAddress(), 0, 0);

        // External source sends 1000 Tokens (Simulate Swap arriving)
        await mockTokenA.mint(await vault.getAddress(), ethers.parseUnits("1000", 18));

        // External source sends 9 ETH (Simulate Profit) -> Total 10 ETH
        await user2.sendTransaction({ to: await vault.getAddress(), value: ethers.parseEther("9.0") });

        // State: Vault has 10 ETH + 1000 TokenA.
        // User1 has 1.0 Shares (Total Supply 1.0).
        // User1 owns 100% of the vault from their initial 1 ETH deposit.

        const initialEth = await ethers.provider.getBalance(user1.address);
        const initialToken = await mockTokenA.balanceOf(user1.address);

        // 3. Withdraw All Shares (100%)
        await vault.connect(user1).withdraw(ethers.parseEther("1.0"));

        const finalEth = await ethers.provider.getBalance(user1.address);
        const finalToken = await mockTokenA.balanceOf(user1.address);

        // Verify Proportions (100% of assets returned)
        // ETH: ~10.0 (Original 1.0 + 9.0 Profit)
        expect(finalEth - initialEth).to.be.closeTo(ethers.parseEther("10.0"), ethers.parseEther("0.1"));
        // Token: 1000
        expect(finalToken - initialToken).to.equal(ethers.parseUnits("1000", 18));
    });

    // INVARIANT 3: ACCESS CONTROL
    // "Manager logic is restricted to Swaps ONLY. Cannot Transfer."
    it("INVARIANT: Manager CANNOT withdraw funds directly", async function () {
        // Attempting to call a hypothetical 'emergencyWithdraw' or 'transfer' should fail
        // or simply NOT EXIST. 

        // We try to abuse the swap function to send to self? No, swap output goes to Vault.
        // This invariant is enforced by the ABSENCE of a transfer function accessible to Manager.

        // Here we check: Does the Vault Interface allow 'transfer'?
        // Expected: Compile Error if we try `vault.transfer(manager, amount)`
        // Runtime check:
        try {
            // @ts-ignore
            await vault.connect(manager).transferFunds(manager.address, 100);
            expect.fail("Manager was able to call transferFunds");
        } catch (error: any) {
            // We expect failure (function doesn't exist or reverts)
            expect(error.message).to.include("is not a function");
        }
    });
});
