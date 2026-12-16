/** ==============================================================
 * 🧰 Hardhat fixture
 * ---------------------------------------------------------------
 * Deploys the example on the local TRON node by running the real
 * migrations in migrations/ with migrations/params/tre.json, so
 * every test also exercises the deploy path. The book stays in
 * memory.
 *
 * HOW TO RUN:
 *   npm run hardhat:test
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";
import hre from "hardhat";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers.js";
import { toHex } from "../../scripts/migrate/tron-address.js";
import { runMigrations } from "../../scripts/migrate/runner.js";
import type { ExampleToken } from "../../types/typechain/index.js";

export const { ethers } = hre;

/** migrations/params/tre.json amounts.initialSupply: one million tokens at 6 decimals. */
export const INITIAL_SUPPLY = 1_000_000_000_000n;

export interface Actors {
  holder: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
}

export interface System extends Actors {
  token: ExampleToken;
}

const at = <T>(list: T[], index: number): T => {
  const value = list[index];
  if (value === undefined) throw new Error(`missing signer ${String(index)}`);
  return value;
};

/** Signer 0 is the holder in migrations/params/tre.json. */
export const actors = async (): Promise<Actors> => {
  const signers = await ethers.getSigners();
  return { holder: at(signers, 0), alice: at(signers, 1), bob: at(signers, 2) };
};

/** Runs every migration in memory and attaches the contracts. */
export const deployExample = async (): Promise<System> => {
  const people = await actors();
  const { book } = await runMigrations({
    network: "tre",
    hre,
    bookFile: null,
    log: () => undefined,
  });
  const address = book.contracts.ExampleToken;
  if (address === undefined || address === null) throw new Error("ExampleToken not deployed");
  return { ...people, token: await ethers.getContractAt("ExampleToken", toHex(address)) };
};

export const wait = async (tx: Promise<{ wait: () => Promise<unknown> }>): Promise<void> => {
  await (await tx).wait();
};
