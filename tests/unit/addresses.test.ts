/** ==============================================================
 * 🧪 Addresses
 * ---------------------------------------------------------------
 * The address book comes from deployments/*.json and never guesses
 * an address that is not deployed.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NotDeployedError, addressBook, addressOf } from "../../src/index.js";

const json = (network: string): unknown =>
  JSON.parse(readFileSync(new URL(`../../deployments/${network}.json`, import.meta.url), "utf8"));

describe("addresses", () => {
  it("mirrors deployments/*.json exactly", () => {
    expect(addressBook("mainnet")).toEqual(json("mainnet"));
    expect(addressBook("nile")).toEqual(json("nile"));
  });

  it("names each network with its chain id", () => {
    expect(addressBook("mainnet").chainId).toBe("0x2b6653dc");
    expect(addressBook("nile").chainId).toBe("0xcd8690dc");
  });

  it("throws NotDeployedError for a contract with no address", () => {
    expect(() => addressOf("mainnet", "ExampleToken")).toThrow(NotDeployedError);
    expect(() => addressOf("nile", "ExampleToken")).toThrow("ExampleToken is not deployed on nile");
  });
});
