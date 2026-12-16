/** ==============================================================
 * 🧪 Units
 * ---------------------------------------------------------------
 * toCallValue refuses amounts TronWeb cannot hold, toUint256
 * refuses negatives and overflow, and baseUnitsPerToken refuses
 * invalid decimals.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  BPS,
  EXAMPLE_TOKEN_DECIMALS,
  SUN_PER_TRX,
  baseUnitsPerToken,
  toCallValue,
  toUint256,
} from "../../src/index.js";

describe("units", () => {
  it("keeps sun and token base units as bigint constants", () => {
    expect(SUN_PER_TRX).toBe(1_000_000n);
    expect(BPS).toBe(10_000n);
    expect(baseUnitsPerToken(EXAMPLE_TOKEN_DECIMALS)).toBe(1_000_000n);
    expect(baseUnitsPerToken(18)).toBe(10n ** 18n);
    expect(baseUnitsPerToken(0)).toBe(1n);
  });

  it("refuses decimals that are negative, fractional or too large", () => {
    expect(() => baseUnitsPerToken(-1)).toThrow(RangeError);
    expect(() => baseUnitsPerToken(1.5)).toThrow(RangeError);
    expect(() => baseUnitsPerToken(78)).toThrow(RangeError);
  });

  it("passes safe call values and refuses unsafe ones instead of rounding", () => {
    expect(toCallValue(0n)).toBe(0);
    expect(toCallValue(BigInt(Number.MAX_SAFE_INTEGER))).toBe(Number.MAX_SAFE_INTEGER);
    expect(() => toCallValue(BigInt(Number.MAX_SAFE_INTEGER) + 1n)).toThrow(RangeError);
    expect(() => toCallValue(-1n)).toThrow(RangeError);
  });

  it("encodes a uint256 as a decimal string, even above 2^53", () => {
    expect(toUint256(240_000_000_000_000_000_000_000_000n)).toBe("240000000000000000000000000");
    expect(() => toUint256(-1n)).toThrow(RangeError);
    expect(() => toUint256(1n << 256n)).toThrow(RangeError);
  });
});
