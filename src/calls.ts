/** ==============================================================
 * 📞 Contract calls
 * ---------------------------------------------------------------
 * The two primitives every reader and builder uses: a constant
 * call whose uint256 words decode straight to bigint, and an
 * unsigned TriggerSmartContract transaction for a wallet or a
 * multisig to sign. The package holds no key and signs nothing.
 * Nothing is cached, so a read is never older than its block.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { ContractCallError } from "./base/contract-call-error.js";
import type { TronParameter } from "./types/tron-parameter.js";
import type { TronWebLike } from "./types/tron-web-like.js";
import { toCallValue, toUint256 } from "./units.js";

const WORD = 64;

/** An address argument. */
export const addressParam = (value: string): TronParameter => ({ type: "address", value });

/** A uint256 argument, passed as a decimal string. */
export const uintParam = (value: bigint): TronParameter => ({
  type: "uint256",
  value: toUint256(value),
});

/** Splits a constant_result hex string into `count` uint256 words. */
export const decodeWords = (method: string, hex: string, count: number): bigint[] => {
  const body = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (!/^[0-9a-fA-F]*$/.test(body) || body.length < WORD * count) {
    throw new ContractCallError(method, `expected ${String(count)} words, got "${hex}"`);
  }
  return Array.from({ length: count }, (_, i) =>
    BigInt(`0x${body.slice(i * WORD, (i + 1) * WORD)}`),
  );
};

/** Calls a view and returns its uint256 outputs as bigint. */
export const callWords = async (
  tronWeb: TronWebLike,
  contract: string,
  method: string,
  parameter: TronParameter[],
  count: number,
): Promise<bigint[]> => {
  const answer = await tronWeb.transactionBuilder.triggerConstantContract(
    contract,
    method,
    {},
    parameter,
  );
  const hex = answer.constant_result?.[0];
  if (answer.result.result !== true || hex === undefined) {
    throw new ContractCallError(method, answer.result.message ?? "the node refused the call");
  }
  return decodeWords(method, hex, count);
};

/** Calls a view that returns one uint256. */
export const callUint = async (
  tronWeb: TronWebLike,
  contract: string,
  method: string,
  parameter: TronParameter[] = [],
): Promise<bigint> => {
  const [word] = await callWords(tronWeb, contract, method, parameter, 1);
  if (word === undefined) throw new ContractCallError(method, "empty result");
  return word;
};

/**
 * Builds an unsigned transaction calling `method` on `contract`
 * from `from`. TRX attached to the call goes through toCallValue,
 * which refuses amounts a JS number cannot hold.
 */
export const buildCall = async (
  tronWeb: TronWebLike,
  contract: string,
  method: string,
  from: string,
  parameter: TronParameter[],
  callValueSun = 0n,
): Promise<unknown> => {
  const options = callValueSun > 0n ? { callValue: toCallValue(callValueSun) } : {};
  const answer = await tronWeb.transactionBuilder.triggerSmartContract(
    contract,
    method,
    options,
    parameter,
    from,
  );
  if (answer.result.result !== true) {
    throw new ContractCallError(
      method,
      answer.result.message ?? "the node refused to build the transaction",
    );
  }
  return answer.transaction;
};
