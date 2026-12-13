# Proof table

What each part proves, where it is, and the evidence. Local-chain results are from gnodev (gno v1.8.1) on 13 Dec 2026. Testnet and mainnet rows are added only after each upload really happens.

## Code to claim

| Claim | File and function | Test |
|---|---|---|
| Seal binds hunter, bounty, chain and hub | gno/p/rule/rule.gno SealMessage, SealHash | TestSealVectors, TestSealBindsEveryField; studio/tests/studio.test.ts (same vectors as tools/vectors.json, made with Python hashlib) |
| Only a deployed realm can register | gno/r/breakit/v1/breakit.gno Register | TestRegisterRules |
| Fund is direct-only, ugnot-only, at least 0.1 GNOT | funds.gno Fund | TestFundRules |
| Seal limits and no duplicates | hunt.gno Commit | TestCommitRules |
| Reveal needs a later block and the right address | hunt.gno Reveal | TestRevealRules |
| Earliest seal wins, no new seals while settling | hunt.gno Reveal, Settle | TestBreakSettleAndEarliestSealWins |
| Withdraw only after notice, own money only | funds.gno RequestWithdraw, Withdraw | TestWithdrawNotice |
| A crash in a /p/ check can count as a break | hunt.gno runCheck | TestCrashCounts, live run on bounty 3 below |
| A crash in an /r/ check aborts the reveal | hunt.gno runCheck | gno/r/demos/z_1_rcheck_filetest.gno |
| The control bounty never pays by accident | p/demos CheckB64RoundTrip | TestControlNeverBreaks, TestB64Control |
| Realm balance always covers what bounties owe | funds.gno, hunt.gno (totalHeld) | TestMoneyInvariant (500 seeded random steps) |
| Pages and JSON are injection-safe | rule/escape.gno, render.gno, json.gno | TestEscapeMarkdown, TestFenceCannotBeClosed, TestJSONString, TestRenderAndJSONEscaping |
| Demo bugs are real | p/demos/demos.gno | TestParseRoundTrip, TestAddReportsOverflow, TestHexCrashesOnOddLength |

Totals: 24 behaviour tests and 16 load tests in Gno, all passing (gno test ./...), and 5 Studio tests passing (npm test).

## Load (gas per operation, gno test)

Per-operation gas = (gas with 21 runs - gas with 1 run) / 20 (reveal: 10 runs vs 1, divided by 9), measured on one bounty.

| Operation | 10 seals | 1,000 seals |
|---|---|---|
| Render home page | 2.71M | 2.71M |
| Render bounty page | 16.25M | 16.27M |
| GetBounty JSON | 4.06M | 4.08M |
| Reveal (rule holds) | 2.93M (30 seals) | 3.28M |

The pages and the JSON read don't grow with seal count. Reveal grows a little because the seal tree is a balanced tree (log growth).

## Live run on a local chain (gnodev, chain id dev)

Packages were deployed under g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p. These are real transactions on a local node, not mocks. Hashes are as gnokey printed them (base64).

| Step | Height | Tx hash |
|---|---|---|
| Setup demos | 58 | 1xGJ8EMzQk2MevK8r4+tDjwjc4SaLLlAODPfQ6Vabos= |
| Fund bounty 1 (3 GNOT) | 60 | LejWpzqWVXXXL5ONDk8FpFCtb3Qe88ipvC0ndD6fjTc= |
| Commit seal on bounty 1 | 62 | WLI+s7EZvwcGUwkJ/a3bzUPrGR0unJnw13yL2QOKwsM= |
| Reveal 18446744073709551616 | 71 | HZSwmypksdH6dwbsC9c3vYcxQytGPTjwO9H/C6s3HCM= |
| Settle: 3 GNOT paid to the hunter | 104 | 2arhh9drIjVfi7qZbhEQ++KKQHsD5frC+voy6VD/OsA= |
| Fund bounty 3 (1 GNOT, crash counts) | 111 | 6kxSkkn/fSTJVr6/LPXi8CVevrUpEANKLHuTovDDxP4= |
| Commit seal on bounty 3 | 113 | 09gsdDqJ6SaxUzTmmmISdOwrrweqQJJkWJVmBw3ao5w= |
| Reveal abc (the check crashed) | 122 | nQXRlkxCmhTPcBS5LTNmmOzkpf34C/we0KkYPggz9sM= |
| Settle: 1 GNOT paid | 155 | ylNS+i5VgQO/X5ZC8yDAQ91TPSsnBLcCLsGPSRrtHp8= |
| Reveal "hello gno" on the base64 control: held, nothing paid | 517 | yTQirbYmL2kWzkcEdpWge/CzbC8imiyoyg3dzMYpu4w= |

Gas used on that run: Setup 12.4M, Fund 6.5M, Commit 6.2M, Reveal 8.0M, Settle 6.4M.

This run also proves that a check stored as a function value in one transaction is called correctly in later transactions.

## Testnet (onyx-1)

**Status (13 Dec 2026, about 17:50 Accra time):** all four packages are uploaded to onyx-1 and the transactions succeeded. The testnet package checker (GPAS, https://gpas.onyx.testnets.gno.land/) has not approved them yet, so they show status "inert" (reason from the chain: "waiting for a package approver to enable it"). The checker's own page reports itself as degraded, with its last pass on 12 Dec 2026 05:11 UTC. Until a package is "live" it cannot be called, so there is no live testnet run to show yet. The run is added only after it really happens.

| Step | Height | Tx hash | Gas used |
|---|---|---|---|
| Upload gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/rule | 1835559 | syGML2OfQJ/DA7xt6CyjEEj4zoNtczzvltl2L4lt2lU= | 9,460,577 |
| Upload gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1 (hub) | 1835564 | EOj27U4d8sGolWhJxdiJQGDSojG/qIucYW+Dw39NInE= | 36,106,447 |
| Upload gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos | 1835567 | Abpw2+9wfVjlnlON9cRQcgkap38QOS9yTEVKpHCVlV8= | 7,081,384 |
| Upload gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos | 1835571 | pUNqqhgGbq1xMI3sHAgnXR7bJkbxXbyCI8zpk0TrreY= | 6,142,330 |
| Send 20 GNOT from deployer to the hunter key (gas for the live run) | 1835829 | drMUEUgOngk4RixnTlrx/cbMG3lb0Aoq9K4OidCen+I= | - |

Status is read with: gnokey query vm/qpkgmeta_json -data <package path> -remote https://rpc.onyx.testnets.gno.land:443

Realm pages (they open only once the package is live): https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1 and https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos

Total spent on the four uploads: about 0.14 GNOT in fees. Storage deposits are not charged while a package is inert.

### Live testnet run

Not done yet: waiting for GPAS approval.

## Mainnet (gnoland-1)

Not uploaded yet.
