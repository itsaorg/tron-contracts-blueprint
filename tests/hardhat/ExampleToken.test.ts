/** ==============================================================
 * 🧪 ExampleToken
 * ---------------------------------------------------------------
 * The example TRC-20 on the local TRON node, deployed by
 * migration 001: metadata, the initial supply minted to the
 * holder, transfers, allowances and the zero-holder guard.
 *
 * HOW TO RUN:
 *   npm run hardhat:test -- tests/hardhat/ExampleToken.test.ts
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { expect } from "chai";
import { INITIAL_SUPPLY, type System, deployExample, ethers, wait } from "./fixture.js";

describe("ExampleToken", () => {
  let system: System;

  before(async () => {
    system = await deployExample();
  });

  it("has its name, symbol and 6 decimals", async () => {
    const { token } = system;
    expect(await token.name()).to.equal("Example Token");
    expect(await token.symbol()).to.equal("EXT");
    expect(await token.decimals()).to.equal(6n);
  });

  it("mints the whole initial supply to the holder", async () => {
    const { token, holder } = system;
    expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
    expect(await token.balanceOf(holder.address)).to.equal(INITIAL_SUPPLY);
  });

  it("transfers between accounts and keeps the supply", async () => {
    const { token, holder, alice } = system;
    const amount = 1_500_000n;
    const before = await token.balanceOf(alice.address);
    await wait(token.connect(holder).transfer(alice.address, amount));
    expect(await token.balanceOf(alice.address)).to.equal(before + amount);
    expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
  });

  it("moves tokens through an allowance", async () => {
    const { token, holder, alice, bob } = system;
    const amount = 250_000n;
    await wait(token.connect(holder).approve(alice.address, amount));
    expect(await token.allowance(holder.address, alice.address)).to.equal(amount);
    const before = await token.balanceOf(bob.address);
    await wait(token.connect(alice).transferFrom(holder.address, bob.address, amount));
    expect(await token.balanceOf(bob.address)).to.equal(before + amount);
    expect(await token.allowance(holder.address, alice.address)).to.equal(0n);
  });

  it("refuses a transfer above the balance", async () => {
    const { token, bob, alice } = system;
    const balance = await token.balanceOf(bob.address);
    await expect(
      token.connect(bob).transfer(alice.address, balance + 1n),
    ).to.be.revertedWithCustomError(token, "TRC20InsufficientBalance");
  });

  it("refuses a zero holder at deploy", async () => {
    const factory = await ethers.getContractFactory("ExampleToken");
    await expect(
      ethers.deployContract("ExampleToken", [ethers.ZeroAddress, INITIAL_SUPPLY]),
    ).to.be.revertedWithCustomError(factory, "ZeroHolder");
  });
});
