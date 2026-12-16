# Changelog

## 0.1.0

### Minor Changes

- 6f76ff8: I turned the template into the generic `@itsaorg/tron-contracts-blueprint`. I removed the project-specific contract suites, their second compiler profile, migrations, ABIs, readers, builders and tests, and put a minimal `ExampleToken` TRC-20 in their place, so every stage still runs: compile, ABI generation, migration 001 with params for `tre`, `nile` and `mainnet`, the Hardhat tests on the local TRON node (now the `tron-tre` container), and a typed `readBalanceOf`, `readTotalSupply` and `buildTransfer`. The library keeps the generic pieces: units, errors, the address book, the TronWeb surface and the contract-call helpers `callWords`, `callUint` and `buildCall`. It has itsaorg names and links, no workspace agent rules in `.claude/`, and no project board settings, and it uses the uniform ts-blueprint issue forms, PR template and labels. It now ships the ts-blueprint init CLI in `cli/`, so `npx @itsaorg/tron-contracts-blueprint init my-contracts` scaffolds a private project, and the release workflow publishes the template to npm only when `cli/main.js` is present.
- 6f76ff8: I made `npm run npm:publish:local` always reserve the package name with `0.0.0` (or a `0.0.0-<tag>` from `--version`), whatever `package.json` says, and restore `package.json` afterwards, so the real version stays for the release workflow with provenance. `npm run npm:deprecate:reservation` now takes several versions and defaults to `0.0.0` and `0.0.0-stage`.

### Patch Changes

- 6f76ff8: I pin the Hardhat 2 toolchain in Dependabot: it no longer opens Hardhat 3, hardhat-ethers 4, hardhat-chai-matchers 3, or chai 5+ bumps, because `@openzeppelin/hardhat-tron` still needs Hardhat 2.
- 5c53a5f: The init CLI is refreshed from ts-blueprint. It now supports template questions (`--<option> <choice>`) and lists them in `--help`; this blueprint declares none, so `init` asks the same questions as before.

This is the start of the public history of `@itsaorg/tron-contracts-blueprint`. Releases are listed here from the first public version on.
