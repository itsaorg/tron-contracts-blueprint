/** ==============================================================
 * 💰 Units
 * ---------------------------------------------------------------
 * TRX amounts are in sun and token amounts in base units. Every
 * amount is a bigint, so none passes through a JS number.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Sun per TRX. */
export const SUN_PER_TRX = 1_000_000n;

/** Basis points denominator. */
export const BPS = 10_000n;

/**
 * Base units in one whole token with `decimals` decimals, for
 * example 1_000_000n for a 6-decimal token. Not the same unit as sun.
 */
export const baseUnitsPerToken = (decimals: number): bigint => {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 77) {
    throw new RangeError(`${String(decimals)} is not a valid token decimals value`);
  }
  return 10n ** BigInt(decimals);
};

/**
 * TronWeb takes `callValue` as a JavaScript number. This refuses any amount it cannot hold
 * exactly instead of rounding it.
 */
export const toCallValue = (sun: bigint): number => {
  if (sun < 0n || sun > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(`callValue ${sun.toString()} sun is outside the safe integer range`);
  }
  return Number(sun);
};

/** A uint256 argument for TronWeb, as a decimal string. Rejects negatives and overflow. */
export const toUint256 = (value: bigint): string => {
  if (value < 0n || value >= 1n << 256n) {
    throw new RangeError(`${value.toString()} is not a uint256`);
  }
  return value.toString();
};
