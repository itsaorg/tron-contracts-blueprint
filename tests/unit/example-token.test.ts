/** ==============================================================
 * 🧪 ExampleToken reads and builder
 * ---------------------------------------------------------------
 * Reads decode uint256 words to bigint without a Number in
 * between, and the transfer builder passes the amount as a
 * decimal string. Runs against a fake TronWeb and a mocked
 * address book.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it, vi } from "vitest";
import type { TronParameter, TronWebLike } from "../../src/index.js";

vi.mock("../../src/abi/deployments.js", () => ({
  deployments: {
    mainnet: {
      network: "mainnet",
      chainId: "0x2b6653dc",
      contracts: { ExampleToken: "TToken" },
      migrations: [],
    },
    nile: {
      network: "nile",
      chainId: "0xcd8690dc",
      contracts: { ExampleToken: null },
      migrations: [],
    },
  },
}));

const api = await import("../../src/index.js");

const word = (value: bigint): string => value.toString(16).padStart(64, "0");

interface Call {
  contract: string;
  method: string;
  options: { callValue?: number };
  parameter: TronParameter[];
  from?: string | undefined;
}

const fake = (
  answers: Record<string, string>,
  ok = true,
): { tronWeb: TronWebLike; calls: Call[] } => {
  const calls: Call[] = [];
  const tronWeb: TronWebLike = {
    transactionBuilder: {
      triggerConstantContract: (contract, method, options, parameter, from) => {
        calls.push({ contract, method, options, parameter, from });
        const hex = answers[method];
        return Promise.resolve(
          hex === undefined
            ? { result: { result: false, message: "REVERT" } }
            : { result: { result: true }, constant_result: [hex] },
        );
      },
      triggerSmartContract: (contract, method, options, parameter, from) => {
        calls.push({ contract, method, options, parameter, from });
        return Promise.resolve(
          ok
            ? { result: { result: true }, transaction: { txID: "unsigned" } }
            : { result: { message: "nope" }, transaction: null },
        );
      },
    },
  };
  return { tronWeb, calls };
};

describe("ExampleToken reads", () => {
  it("reads a balance above 2^53 exactly, as bigint", async () => {
    const big = 2n ** 200n + 7n;
    const { tronWeb, calls } = fake({ "balanceOf(address)": word(big) });
    await expect(api.readBalanceOf(tronWeb, "mainnet", "TAlice")).resolves.toBe(big);
    expect(calls).toEqual([
      {
        contract: "TToken",
        method: "balanceOf(address)",
        options: {},
        parameter: [{ type: "address", value: "TAlice" }],
        from: undefined,
      },
    ]);
  });

  it("reads the total supply", async () => {
    const { tronWeb } = fake({ "totalSupply()": `0x${word(1_000_000_000_000n)}` });
    await expect(api.readTotalSupply(tronWeb, "mainnet")).resolves.toBe(1_000_000_000_000n);
  });

  it("turns a refused or short answer into a ContractCallError", async () => {
    const refused = fake({});
    await expect(api.readTotalSupply(refused.tronWeb, "mainnet")).rejects.toThrow(
      api.ContractCallError,
    );
    const short = fake({ "totalSupply()": "00ff" });
    await expect(api.readTotalSupply(short.tronWeb, "mainnet")).rejects.toThrow("expected 1 words");
  });

  it("refuses to read a contract that is not deployed on the network", async () => {
    const { tronWeb, calls } = fake({});
    await expect(api.readBalanceOf(tronWeb, "nile", "TAlice")).rejects.toThrow(
      api.NotDeployedError,
    );
    expect(calls).toEqual([]);
  });
});

describe("ExampleToken builder", () => {
  it("builds an unsigned transfer with the amount as a decimal string", async () => {
    const { tronWeb, calls } = fake({});
    const amount = 2n ** 70n;
    await expect(api.buildTransfer(tronWeb, "mainnet", "TFrom", "TTo", amount)).resolves.toEqual({
      txID: "unsigned",
    });
    expect(calls).toEqual([
      {
        contract: "TToken",
        method: "transfer(address,uint256)",
        options: {},
        parameter: [
          { type: "address", value: "TTo" },
          { type: "uint256", value: amount.toString() },
        ],
        from: "TFrom",
      },
    ]);
  });

  it("rejects a negative amount before calling the node", async () => {
    const { tronWeb, calls } = fake({});
    await expect(api.buildTransfer(tronWeb, "mainnet", "TFrom", "TTo", -1n)).rejects.toThrow(
      RangeError,
    );
    expect(calls).toEqual([]);
  });

  it("attaches TRX only through toCallValue and surfaces a refused build", async () => {
    const { tronWeb, calls } = fake({});
    await api.buildCall(tronWeb, "TToken", "pay()", "TFrom", [], 5n * api.SUN_PER_TRX);
    expect(calls[0]?.options).toEqual({ callValue: 5_000_000 });
    const refused = fake({}, false);
    await expect(api.buildCall(refused.tronWeb, "TToken", "pay()", "TFrom", [])).rejects.toThrow(
      "pay(): nope",
    );
  });
});
