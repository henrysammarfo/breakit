# BreakIt: bug bounties the chain pays out by itself

**Status (14 Dec 2026):** the code is written and fully tested on a local Gno.land chain. All four packages are live on the Gno.land testnet (onyx-1), and a full hunt ran there: bounty 1 was funded with 3 GNOT, a hunter broke it with the input 18446744073709551616, and the chain paid the 3 GNOT to the hunter. A demo video with voiceover is recorded: https://youtu.be/1_b7zjR7_co . Mainnet upload is not done. The links table below is updated only when each one is really live.

## Try it in 60 seconds

No wallet needed. All four links were checked live on 14 Dec 2026.

1. [Bounty 1 on gnoweb (onyx-1)](https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1:bounty/1): the page says "Broken and paid", with "Paid 3 GNOT" at block 1842132, and shows the input that broke the rule, 18446744073709551616.
2. [Hall of fame (onyx-1)](https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1:hall): lists bounty 1, "Number parser round-trip", paid 3 GNOT.
3. [Payout transaction](https://rpc.onyx.testnets.gno.land/tx?hash=0x57b28e18c688062b04f46b6747523308087bce58582b0a55d13656dfac1450bd): the Settle call for bounty 1 at block 1842132 (tx V7KOGMaIBisE9GtnR1IzCAh7zlhYKwpV0TZW36wUUL0=), which moved 3 GNOT from the hub to the hunter. The node returns it as raw data.
4. [BreakIt Studio, bounty 1](https://breakit-gno.netlify.app/?bounty=1): opens the web app on bounty 1, shown as "Broken · paid", read live from onyx-1.

| What | Where | Status |
|---|---|---|
| Hub realm | gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1 | Live on onyx-1 (uploaded 13 Dec 2026, block 1835564): https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1 . Not on mainnet |
| Demo bounties | gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos | Live on onyx-1 (uploaded 13 Dec 2026, block 1835571): https://onyx.testnets.gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos . Not on mainnet |
| Upload and testnet run transaction hashes | docs/proof.md | Upload hashes, plus the live testnet hunt and payout (settle tx V7KOGMaIBisE9GtnR1IzCAh7zlhYKwpV0TZW36wUUL0=, block 1842132) |
| BreakIt Studio (web app) | https://breakit-gno.netlify.app | Deployed. It opens on Test (onyx-1) by default and reads the chain directly. It shows the live testnet data: 4 bounties, bounty 1 "paid 3 GNOT", and the hall of fame entry for bounty 1 (checked 14 Dec 2026) |
| Demo video | https://youtu.be/1_b7zjR7_co | Recorded, with voiceover |

## The problem

Gno.land is built on strangers importing each other's code. When you import a package, you are trusting that it works.

Bug bounties are how teams usually pay people to find out. But every bounty today needs a person to decide whether a reported bug is real. That person can be slow, can be unfair, or can disappear, and hunters have to trust that they will actually get paid.

## Who has it

- Authors of shared packages on gno.land (every /p/ library), and every realm that imports one.
- Security hunters and fuzzers who want to be paid without arguing with a judge.
- DAOs and teams who want to put money behind "our code does what it says".

## What BreakIt does

An author writes a tiny public check that says "this input breaks my rule" or "it doesn't", and locks GNOT behind it. A hunter seals their input first, so nobody can read or copy it, then reveals it in a later block. BreakIt runs the author's check on chain.

- If the rule really broke, the money goes to the earliest sealed finder after a short window, and the breaking input stays on the bounty page for good.
- If it didn't break, nothing moves.

No judge. No admin key. Every win is a public proof that anyone can repeat.

## Why this only works on Gno

Code on gno.land is public, readable in the browser, and callable by other code. So the author's check is just a function anyone can read, and the proof of a bug is a transaction anyone can replay, not an opinion.

## Where the money can go (all on chain)

1. **To a proven break**, after a 30-block window (about 2 minutes on mainnet) where any strictly earlier seal takes priority.
2. **Back to the person who put it in**, after a public notice period (at least 25,000 blocks, about a day) during which it can still be won. No withdrawals at all while a break is settling.

Nothing else. There is no owner, no admin key, no pause and no upgrade. Each funder can only take back their own part.

## How it holds up against cheating

| Attack | What stops it |
|---|---|
| Copying someone's seal | The seal is a SHA-256 hash that includes the hunter's address, the bounty id, the chain id and the hub path. A copied seal can only be opened by the address that made it. |
| Guessing the input from the seal | Every seal has a 32-byte random salt. |
| Watching a reveal and racing it with your own | **Earliest seal wins.** New seals are refused while a break settles, and a later seal can never take priority, so a leaked input is worthless. |
| Sealing and revealing in the same block | Refused: the reveal must come in a later block than the seal. |
| The author pulling the money when they see a seal | No instant withdraw. Notice is public and the money stays winnable during it. |
| A script spending the attached coins before Fund sees them | Fund only accepts a direct user call. |
| Paying out before updating the books | State changes first, then the coins move. |
| Seal spam | Each seal costs the spammer a storage deposit, there's a cap of 3 open seals per hunter per bounty, and no page loops over seals. |
| A registration whose code nobody can read | Only a deployed code realm can register a bounty, so its source is always public on gnoweb. |

Full details: [SECURITY.md](SECURITY.md).

## A crash can count as a break

Fuzzers hunt for crashes. When an author's check lives in a /p/ package, the hub can catch a crash inside it, so an author can say "a crash counts as a break". We proved this on a real local chain: the demo hex decoder crashes on the 3-letter input abc, and the hub paid that bounty out (see docs/proof.md).

## The demo bounties (real bugs, no mocks)

| # | Rule | Real bug |
|---|---|---|
| 1 | A number parser prints back the same number | No overflow check: 18446744073709551616 wraps to 0 |
| 2 | A safe-add function reports every overflow | It only checks the positive edge |
| 3 | A hex decoder never crashes (crash counts) | Odd-length input writes past its buffer |
| 4 | Standard base64 round-trips (the control) | None. It should never break, which shows bounties don't pay by accident |

The registrar realm (gno/r/demos/demos.gno) is about 40 lines. Read it to see exactly which check each bounty runs.

## BreakIt Studio

A web app for hunters and authors, built with Vite, React and TypeScript. It reads live chain data straight from the node (the chain is the database and the wallet is the account, so there is no server and nothing stored in the browser).

- **Bounties:** live list, pots and a live solvency check.
- **Hunt:** makes the seal in your browser and gives you a reveal ticket file to keep. Sends it with the Adena wallet, or gives you the exact gnokey command.
- **Reveal:** loads your ticket, checks your seal is on chain, reveals, then settles when the window ends.
- **Post:** generates the check package, the registrar realm and the commands to upload and fund a new bounty.
- **Hall:** every rule that broke, with the input, finder and block.

Look and feel: the layout, motion and colours follow the free "Nightward" template from MotionSites (https://motionsites.ai/design/velvet-shield-landing), renamed and rewritten for BreakIt. The shield-and-cloth hero video and the three step icons are that template's own media, loaded from its public links; they are not ours. All numbers on every page are read live from the chain.

Adena is a desktop browser extension. On a phone, Studio reads everything and gives you the gnokey command to sign elsewhere.

## Try it locally in 2 minutes

    # needs the gno toolchain (gno, gnokey, gnodev)
    cd gno && gnodev local -paths gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1,gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos
    # in another shell, with keys breakit-deployer and breakit-hunter in your keybase
    REMOTE=127.0.0.1:26657 CHAINID=dev KEYPASS_FILE=./your-pass-file ./tools/e2e.sh
    cd studio && npm install && npm run dev   # open http://localhost:5173/?net=local

## Uploading it yourself

`tools/deploy.sh` uploads the four packages in order (rule, hub, demo checks, demo bounties). It simulates each one first, then sends it with 20% extra gas, and uploads only the package sources (tests stay in this repo). It was checked end to end on a fresh local chain: hub storage 39,751 bytes (about 3.98 GNOT deposit), demo checks 11,050 bytes, demo bounties 4,190 bytes.

```
REMOTE=https://rpc.onyx.testnets.gno.land:443 CHAINID=onyx-1 KEYPASS_FILE=path/to/password ./tools/deploy.sh
```

Then run `tools/e2e.sh` to set up the demos and do a real hunt.

## Tests

- **Gno:** 24 behaviour tests and 16 load tests, all passing: seal vectors shared with Python and TypeScript, escaping, every function's rules and error messages, the full break, settle and earliest-seal flow, withdraw notice, crash-counts, the base64 control, a 500-step random money check (realm balance always covers what bounties owe), and two attack filetests (a check declared in a realm that crashes aborts the whole reveal; the demo registrar can only run once).
- **Load:** with 1,000 seals on one bounty, the gas for the home page, the bounty page and the JSON read stays the same as with 10 seals. Reveal grows only slightly. Numbers in docs/proof.md.
- **Live run on a local chain:** Setup, Fund, Commit, Reveal, Settle for the parser bounty and the crash bounty, with heights and hashes in docs/proof.md.
- **Studio:** 11 passing vitest tests (seal matches the Gno and Python vectors, ticket tampering is caught, node replies decode, the layout unit, the entrance curves and the looping video logic). npm audit: 0 vulnerabilities.

Run them: cd gno && gno test ./... and cd studio && npm test.

## Judging criteria map

| Criterion | Where to look |
|---|---|
| Technical quality (40%) | gno/r/breakit/v1 (seal then reveal, earliest-seal-wins window, per-funder notice exit, crash catching, no admin), SECURITY.md, the test files, docs/proof.md |
| User appeal (20%) | BreakIt Studio, the bounty pages on gnoweb, the hall of fame |
| Creativity (20%) | The chain is the judge. It builds the "trustless continuous fuzzing" idea from the Gno hackerspace list into a working product |
| Docs and demo (20%) | This README, SECURITY.md, POST-A-BOUNTY.md, docs/proof.md, the demo video (https://youtu.be/1_b7zjR7_co) |

## Not built yet (roadmap)

- A fuzzer bot that hunts bounties automatically (not built yet)
- Bounties paid in tokens other than GNOT (not built yet)
- Signing from a phone wallet (not built yet)

## Risks you should know

BreakIt guarantees where the money can go. It does not guarantee that an author's check is honest or deterministic: read the check before you hunt. Hunting costs gas. This code has not had an outside audit. Only fund what you can afford to lose.

## Licence

MIT. All code is original. Built by Henry Sam Marfo for the Gnome Tavern hackathon.
