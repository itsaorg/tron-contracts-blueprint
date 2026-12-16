/** ==============================================================
 * 🧪 Migrations
 * ---------------------------------------------------------------
 * The numbered files in migrations/ and the runner: strict file
 * order, live runs on tre that record each migration and run
 * nothing twice, the refusal to go on after an applied file was
 * edited, the deterministic multisig proposals for nile and
 * mainnet, and migrate:record.
 *
 * HOW TO RUN:
 *   npm run hardhat:test -- tests/hardhat/Migrations.test.ts
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect } from "chai";
import hre from "hardhat";
import { readBook, writeBook } from "../../scripts/migrate/book.js";
import { listMigrationFiles, loadCatalog } from "../../scripts/migrate/catalog.js";
import { loadParams } from "../../scripts/migrate/params.js";
import { migrationStatus, recordMigration, runMigrations } from "../../scripts/migrate/runner.js";
import { toBase58, toHex } from "../../scripts/migrate/tron-address.js";
import type { NetworkParams } from "../../scripts/migrate/types.js";
import { INITIAL_SUPPLY, actors, ethers } from "./fixture.js";

const ROOT = hre.config.paths.root;
const HEADER = "SPDX-License-Identifier: Apache-2.0";
const quiet = (): undefined => undefined;

const tempDir = (): string => fs.mkdtempSync(path.join(os.tmpdir(), "tron-migrate-"));

/** Mainnet-shaped params with a real-looking holder for proposal tests. */
const proposalParams = async (): Promise<NetworkParams> => {
  const { alice } = await actors();
  return {
    accounts: { holder: toBase58(alice.address) },
    amounts: { initialSupply: INITIAL_SUPPLY.toString() },
  };
};

describe("Migrations", () => {
  describe("catalog", () => {
    it("numbers the files 001, 002, ... in order, each with the license header", async () => {
      const catalog = await loadCatalog(ROOT);
      expect(catalog.map((entry) => `${entry.id}-${entry.name}`)).to.deep.equal([
        "001-example-token",
      ]);
      for (const entry of catalog) {
        expect(fs.readFileSync(path.join(ROOT, entry.file), "utf8")).to.contain(HEADER);
        expect(entry.sha256).to.match(/^[0-9a-f]{64}$/);
      }
    });

    it("rejects a gap, a repeat or a badly named file", () => {
      const dir = tempDir();
      fs.writeFileSync(path.join(dir, "001-a.ts"), "");
      fs.writeFileSync(path.join(dir, "003-c.ts"), "");
      expect(() => listMigrationFiles(dir)).to.throw("expected number 002, found 003");
      fs.renameSync(path.join(dir, "003-c.ts"), path.join(dir, "002_C.ts"));
      expect(() => listMigrationFiles(dir)).to.throw("name it NNN-kebab-name.ts");
    });

    it("keeps tre params equal to the fixture constants", () => {
      const params = loadParams(ROOT, "tre");
      expect(params.accounts.holder).to.equal("signer:0");
      expect(params.amounts.initialSupply).to.equal(INITIAL_SUPPLY.toString());
    });

    it("leaves nile and mainnet params undecided until they are set on purpose", () => {
      for (const network of ["nile", "mainnet"] as const) {
        const params = loadParams(ROOT, network);
        expect(params.accounts.holder).to.equal(null);
        expect(params.amounts.initialSupply).to.equal(null);
      }
    });
  });

  describe("live on tre", () => {
    it("records each migration and runs nothing twice", async () => {
      const bookFile = path.join(tempDir(), "tre.json");
      const first = await runMigrations({ network: "tre", hre, bookFile, log: quiet });
      expect(first.ran).to.deep.equal(["001"]);
      expect(readBook(bookFile, "tre").migrations.map((record) => record.id)).to.deep.equal([
        "001",
      ]);
      expect(
        (await migrationStatus("tre", ROOT, bookFile)).map((line) => line.state),
      ).to.deep.equal(["applied"]);

      const second = await runMigrations({ network: "tre", hre, bookFile, log: quiet });
      expect(second.ran).to.deep.equal([]);

      const { holder } = await actors();
      const token = await ethers.getContractAt(
        "ExampleToken",
        toHex(String(first.book.contracts.ExampleToken)),
      );
      expect(await token.balanceOf(holder.address)).to.equal(INITIAL_SUPPLY);
    });

    it("refuses to go on after an applied migration file changed", async () => {
      const bookFile = path.join(tempDir(), "tre.json");
      const { book } = await runMigrations({ network: "tre", hre, bookFile, log: quiet });
      const [record] = book.migrations;
      if (record === undefined) throw new Error("001 was not recorded");
      writeBook(bookFile, { ...book, migrations: [{ ...record, sha256: "0".repeat(64) }] });
      let message = "";
      await runMigrations({ network: "tre", hre, bookFile, log: quiet }).catch((error: unknown) => {
        message = String(error);
      });
      expect(message).to.contain("changed after it was applied");
    });

    it("starts again from 001 when the recorded contracts are gone (node reset)", async () => {
      const bookFile = path.join(tempDir(), "tre.json");
      const { bob } = await actors();
      writeBook(bookFile, {
        network: "tre",
        chainId: "local",
        contracts: { ExampleToken: toBase58(bob.address) },
        migrations: [{ id: "001", name: "example-token", sha256: "x" }],
      });
      const result = await runMigrations({ network: "tre", hre, bookFile, log: quiet });
      expect(result.ran).to.deep.equal(["001"]);
    });

    it("never runs live against nile or mainnet", async () => {
      let message = "";
      await runMigrations({ network: "mainnet", mode: "live", hre, bookFile: null }).catch(
        (error: unknown) => {
          message = String(error);
        },
      );
      expect(message).to.contain("live runs are tre only");
    });
  });

  describe("proposals for the multisig", () => {
    it("writes the same bytes twice, with the bytecode hash and compiler settings", async () => {
      const params = await proposalParams();
      const write = async (): Promise<Record<string, string>> => {
        const proposalsDir = tempDir();
        const { proposals } = await runMigrations({
          network: "mainnet",
          hre,
          params,
          bookFile: path.join(tempDir(), "mainnet.json"),
          proposalsDir,
          log: quiet,
        });
        return Object.fromEntries(
          proposals.map((file) => [path.basename(file), fs.readFileSync(file, "utf8")]),
        );
      };
      const first = await write();
      const second = await write();
      expect(first).to.deep.equal(second);
      expect(Object.keys(first)).to.deep.equal(["001-example-token.json"]);
      const proposal = JSON.parse(String(first["001-example-token.json"])) as {
        compiler: { viaIR: boolean; evmVersion: string };
        steps: { artifact: string; bytecodeSha256: string; args: string[] }[];
      };
      expect(proposal.compiler.viaIR).to.equal(true);
      expect(proposal.compiler.evmVersion).to.equal("cancun");
      expect(proposal.steps[0]?.artifact).to.equal(
        "contracts/example/ExampleToken.sol:ExampleToken",
      );
      expect(proposal.steps[0]?.bytecodeSha256).to.match(/^0x[0-9a-f]{64}$/);
      expect(proposal.steps[0]?.args).to.deep.equal([
        params.accounts.holder,
        INITIAL_SUPPLY.toString(),
      ]);
    });

    it("refuses to propose with an undecided account or amount", async () => {
      let message = "";
      await runMigrations({
        network: "mainnet",
        hre,
        bookFile: null,
        proposalsDir: tempDir(),
        log: quiet,
      }).catch((error: unknown) => {
        message = String(error);
      });
      expect(message).to.contain("accounts.holder is null");
    });

    it("records an executed proposal and then has nothing left to propose", async () => {
      const params = await proposalParams();
      const bookFile = path.join(tempDir(), "mainnet.json");
      const { alice, bob } = await actors();
      const tokenAddress = toBase58(alice.address);

      let message = "";
      await recordMigration({
        network: "mainnet",
        id: "002",
        addresses: {},
        bookFile,
        params,
      }).catch((error: unknown) => {
        message = String(error);
      });
      expect(message).to.contain("the next migration to record is 001");

      message = "";
      await recordMigration({
        network: "mainnet",
        id: "001",
        addresses: { Other: toBase58(bob.address) },
        bookFile,
        params,
      }).catch((error: unknown) => {
        message = String(error);
      });
      expect(message).to.contain("missing [ExampleToken]");

      await recordMigration({
        network: "mainnet",
        id: "001",
        addresses: { ExampleToken: tokenAddress },
        bookFile,
        params,
      });
      expect(readBook(bookFile, "mainnet").contracts.ExampleToken).to.equal(tokenAddress);

      const { ran, proposals } = await runMigrations({
        network: "mainnet",
        hre,
        params,
        bookFile,
        proposalsDir: tempDir(),
        log: quiet,
      });
      expect(ran).to.deep.equal([]);
      expect(proposals).to.deep.equal([]);
    });
  });
});
