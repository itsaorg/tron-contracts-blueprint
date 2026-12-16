/** ==============================================================
 * 🧪 Public API test
 * ---------------------------------------------------------------
 * Consumer test for the package entry: the root export, the
 * address book and Solidity subpaths, and no deep imports.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as api from "../../src/index.js";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
  name: string;
  private?: boolean;
  blueprint?: { private?: boolean };
  exports: Record<string, unknown>;
  dependencies?: Record<string, string>;
};

describe("public API", () => {
  it("loads the package entry with its ABIs, reads and builders", () => {
    for (const name of [
      "exampleTokenAbi",
      "deployments",
      "addressOf",
      "addressBook",
      "readBalanceOf",
      "readTotalSupply",
      "buildTransfer",
      "buildCall",
      "callWords",
      "decodeWords",
      "toCallValue",
      "toUint256",
      "baseUnitsPerToken",
      "NotDeployedError",
      "ContractCallError",
    ]) {
      expect(api).toHaveProperty(name);
    }
    expect(typeof pkg.name).toBe("string");
    expect(pkg.name.length).toBeGreaterThan(0);
    expect(Object.keys(pkg.exports)).toEqual([".", "./deployments/*.json", "./contracts/*"]);
    expect(pkg.dependencies ?? {}).toEqual({});
  });

  it("makes the projects it creates private", () => {
    // The template publishes the init CLI and marks the projects it creates as
    // private; a project created from it is private itself.
    expect(pkg.private === true || pkg.blueprint?.private === true).toBe(true);
  });

  it("rejects a deep import", () => {
    const deep = `${pkg.name}/src/base/index.js`;
    expect(() =>
      execFileSync(
        process.execPath,
        ["--input-type=module", "-e", `await import(${JSON.stringify(deep)})`],
        {
          stdio: "pipe",
        },
      ),
    ).toThrow();
  });
});
