# BreakIt security notes

BreakIt's hub (gno/r/breakit/v1) holds other people's money with no admin. This file lists every threat we looked at, how the code handles it, and what we accept and disclose.

## Money paths

Coins leave the realm in exactly one function, send() in funds.gno, which is called from two places only:

1. Settle (hunt.gno): the whole pot of a broken bounty to the provisional finder, after the settle window. Status, winner, pot and totals change before the transfer.
2. Withdraw (funds.gno): one funder's own contribution, after their public notice period, only while the bounty is open. The record is removed and the pot reduced before the transfer.

A global counter, totalHeld, moves with every Fund, Withdraw and Settle. The home page and Stats() compare it with the realm's real balance ("Solvency").

## Threat table

| # | Threat | Handling | Test |
|---|---|---|---|
| 1 | Copy a seal | Seal binds hunter address, bounty id, chain id, hub path | TestRevealRules (another address can't open it) |
| 2 | Guess an input from its seal | 32-byte salt, exact 64 hex chars | rule_test TestValidSaltAndSeal |
| 3 | Field shifting inside the hashed message | Input is preceded by its byte length; salt is fixed length at the end | TestSealBindsEveryField |
| 4 | Front-run a reveal with a leaked input | Earliest seal wins; no new seals while settling; strictly earlier seal replaces; window doesn't reset | TestBreakSettleAndEarliestSealWins |
| 5 | Same-block seal and reveal | Seal height must be lower than the reveal height | TestRevealRules |
| 6 | Author rug | Notice of at least 25,000 blocks; money stays winnable; no withdraw while settling | TestWithdrawNotice, TestBreakSettle... |
| 7 | Third-party funds taken by someone else | Per-funder records; only that address can withdraw its own part | TestWithdrawNotice |
| 8 | Top-up to dodge notice | Funding again cancels a pending request | TestWithdrawNotice |
| 9 | MsgRun spends the attached coins first | Fund requires cur.Previous().IsUserCall() | TestFundRules |
| 10 | Wrong coin, two coins, dust | Exactly one ugnot coin of at least 0.1 GNOT | TestFundRules |
| 11 | Pay before state | State first, then transfer; Gno coin sends run no receiver code | code review, TestBreakSettle... |
| 12 | Seal spam / state bloat | Storage deposit per seal; 3 open seals per hunter per bounty; pages never loop over seals | TestCommitRules, load tests |
| 13 | Unreadable registrations | Register only from a deployed, non-ephemeral code realm | TestRegisterRules |
| 14 | Markdown injection in titles, rules, inputs | rule.EscapeMarkdown, rule.Fence (fence longer than any backtick run), hex view | TestEscapeMarkdown, TestRenderAndJSONEscaping |
| 15 | Broken JSON from odd text | rule.JSONString escapes quotes, backslashes, control chars; bad UTF-8 becomes U+FFFD | TestJSONString |
| 16 | Check that crashes | /p/ check: caught by recover; counts as a break only if the bounty says so. /r/ check: the crash aborts the whole reveal (tx reverts, seal stays) | TestCrashCounts, z_1_rcheck_filetest |
| 17 | Overflow | int64 ugnot with explicit guards in Fund | code review |
| 18 | Later finder steals a settling payout | A same-or-later seal is refused before any state changes | TestBreakSettle... |

## Accepted and disclosed risks

- **Dishonest or non-deterministic checks.** The chain can't tell whether a check reads time or state, or is rigged. Mitigation: checks should live in /p/ packages (no state, no realm power), every bounty page links the registrar's source, and Studio says "read the check before you hunt".
- **Honeypot by the author.** An author can seal a bug they already know and win their own pot back. It only works if the rule really is broken, and the public record shows it.
- **Events from inside a check.** A /p/ check runs inside the hub's call, so any event it emits looks like it came from the hub. Studio and the pages read state, never events. Don't trust BreakIt events without the matching state.
- **Gas.** A check can burn gas. Only the hunter who chooses to run it pays, and maxInput caps the work.
- **Immutability.** v1 can't be patched. Because there is no pause, every contribution always keeps its exit through Withdraw. A fix would ship as a new path.
- **No outside audit.**

## Gno security guide checklist (docs.gno.land, section 8)

- Logic data types are declared in the hub (/r/), stored in unexported package vars. Yes.
- Every exported function is a pure read returning strings/numbers, or takes cur realm and uses cur.Previous() for the caller. Yes.
- No exported var or function returns a pointer into internal state. Yes, getters return JSON strings.
- No interface parameters from callers. Yes.
- The hub calls one caller-supplied function: the check. Its type is func(string) bool. It receives only the input string, no pointer to hub data and no realm value, so it has nothing to write to and nothing to cross with. /p/ packages can't import /r/ packages and have frozen state.
- No /p/ types with callback methods are embedded in hub data (avl.Tree is stored unexported and never exposed). Yes.
- No pointer is treated as proof of authority. Yes.
- Payment entry point uses IsUserCall, not IsUser. Yes (Fund).
- No use of OriginCaller for authorization. Yes, none.
- No realm-typed value stored anywhere. Yes.
- Render escapes every user-controlled string. Yes.
- Doesn't import the insecure test20 fixture. Yes.
