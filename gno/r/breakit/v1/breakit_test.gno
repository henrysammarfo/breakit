package breakit

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"strings"
	"testing"

	"gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos"
	"gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/rule"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

var (
	hubAddr = chain.PackageAddress(HubPath)
	regPath = "gno.land/r/test/registrar"
	alice   = testutils.TestAddress("alice")
	bob     = testutils.TestAddress("bob")
	carol   = testutils.TestAddress("carol")
	mallory = testutils.TestAddress("mallory")
	saltA   = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	saltB   = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
	saltC   = "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
	boom    = "18446744073709551616"
)

func panicky(s string) bool { panic("check crashed") }

func skip(n int64) { testing.SetHeight(runtime.ChainHeight() + n) }

func reset() {
	bounties = avlNew()
	nextID = 0
	totalPaid = 0
	totalHeld = 0
	brokenCount = 0
}

func register(cur realm, c rule.Check, crash bool) uint64 {
	testing.SetRealm(testing.NewCodeRealm(regPath))
	return Register(cross(cur), c, "Parser round-trip", "Parse then print gives the same number.", "p/demos.CheckParseRoundTrip", 64, MinNoticeBlocks, crash)
}

func fund(cur realm, who address, amt int64) {
	coins := chain.Coins{{Denom: "ugnot", Amount: amt}}
	testing.SetRealm(testing.NewUserRealm(who))
	testing.SetOriginSend(coins)
	testing.IssueCoins(hubAddr, coins) // what the chain does with -send before the call runs
	Fund(cross(cur), 1)
	testing.SetOriginSend(nil)
}

func sealFor(id uint64, who address, in, salt string) string {
	return rule.SealHash(runtime.ChainID(), HubPath, id, who.String(), in, salt)
}

func commit(cur realm, who address, in, salt string) string {
	s := sealFor(1, who, in, salt)
	testing.SetRealm(testing.NewUserRealm(who))
	Commit(cross(cur), 1, s)
	return s
}

func reveal(cur realm, who address, in, salt string) string {
	testing.SetRealm(testing.NewUserRealm(who))
	return Reveal(cross(cur), 1, in, salt)
}

func bal(a address) int64 {
	return banker.NewReadonlyBanker().GetCoins(a).AmountOf("ugnot")
}

func b1() *bounty { return getBounty(1) }

func TestRegisterRules(cur realm, t *testing.T) {
	reset()
	uassert.Equal(t, uint64(1), register(cur, demos.CheckParseRoundTrip, false))
	uassert.Equal(t, regPath, b1().registrar)
	// plain user call refused
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "only a deployed code realm", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, "t", "r", "", 10, MinNoticeBlocks, false)
	})
	// MsgRun script (ephemeral) refused
	testing.SetRealm(runtime.NewRealm(alice, "gno.land/e/"+alice.String()+"/run"))
	uassert.AbortsContains(t, cur, "only a deployed code realm", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, "t", "r", "", 10, MinNoticeBlocks, false)
	})
	testing.SetRealm(testing.NewCodeRealm(regPath))
	uassert.AbortsContains(t, cur, "check is required", func() {
		Register(cross(cur), nil, "t", "r", "", 10, MinNoticeBlocks, false)
	})
	uassert.AbortsContains(t, cur, "title", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, strings.Repeat("x", 81), "r", "", 10, MinNoticeBlocks, false)
	})
	uassert.AbortsContains(t, cur, "title", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, "bad\ntitle", "r", "", 10, MinNoticeBlocks, false)
	})
	uassert.AbortsContains(t, cur, "max input", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, "t", "r", "", 2049, MinNoticeBlocks, false)
	})
	uassert.AbortsContains(t, cur, "notice", func() {
		Register(cross(cur), demos.CheckParseRoundTrip, "t", "r", "", 10, MinNoticeBlocks-1, false)
	})
}

func TestFundRules(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	fund(cur, alice, 3000000)
	fund(cur, alice, 1000000)
	fund(cur, bob, 500000)
	uassert.Equal(t, int64(4500000), b1().pot)
	uassert.Equal(t, int64(4000000), b1().contributions.Get(alice.String()).(*contribution).amount)
	uassert.Equal(t, int64(4500000), totalHeld)

	// wrong denom
	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "uatom", Amount: 1000000}})
	uassert.AbortsContains(t, cur, "exactly one coin", func() { Fund(cross(cur), 1) })
	// two coins
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}, {Denom: "uatom", Amount: 1}})
	uassert.AbortsContains(t, cur, "exactly one coin", func() { Fund(cross(cur), 1) })
	// below minimum
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: MinFund - 1}})
	uassert.AbortsContains(t, cur, "minimum fund", func() { Fund(cross(cur), 1) })
	// MsgRun script refused (it could spend the coins first)
	testing.SetRealm(runtime.NewRealm(alice, "gno.land/e/"+alice.String()+"/run"))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	uassert.AbortsContains(t, cur, "direct user call", func() { Fund(cross(cur), 1) })
	// another realm refused
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/test/middleman"))
	uassert.AbortsContains(t, cur, "direct user call", func() { Fund(cross(cur), 1) })
	testing.SetOriginSend(nil)
	uassert.Equal(t, int64(4500000), b1().pot)
}

func TestCommitRules(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	s := commit(cur, bob, "1", saltA)
	uassert.Equal(t, 1, b1().sealCount)
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "already exists", func() { Commit(cross(cur), 1, s) })
	uassert.AbortsContains(t, cur, "64 lowercase hex", func() { Commit(cross(cur), 1, "abc") })
	uassert.AbortsContains(t, cur, "64 lowercase hex", func() { Commit(cross(cur), 1, strings.ToUpper(s)) })
	commit(cur, bob, "2", saltA)
	commit(cur, bob, "3", saltA)
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "too many open seals", func() { Commit(cross(cur), 1, sealFor(1, bob, "4", saltA)) })
	// other hunters are not blocked by bob's seals (no global limit)
	commit(cur, carol, "4", saltA)
	uassert.Equal(t, 4, b1().sealCount)
}

func TestRevealRules(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	fund(cur, alice, 3000000)
	commit(cur, bob, "42", saltA)
	// same block refused
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "later block", func() { Reveal(cross(cur), 1, "42", saltA) })
	skip(1)
	// another address can't open bob's seal
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "no matching seal", func() { Reveal(cross(cur), 1, "42", saltA) })
	// wrong salt or input
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "no matching seal", func() { Reveal(cross(cur), 1, "43", saltA) })
	uassert.AbortsContains(t, cur, "salt must be", func() { Reveal(cross(cur), 1, "42", "zz") })
	uassert.AbortsContains(t, cur, "input size", func() { Reveal(cross(cur), 1, "", saltA) })
	uassert.AbortsContains(t, cur, "input size", func() { Reveal(cross(cur), 1, strings.Repeat("1", 65), saltA) })
	// non-break: seal consumed, nothing paid
	uassert.Equal(t, "held", reveal(cur, bob, "42", saltA))
	uassert.Equal(t, 0, b1().sealCount)
	uassert.Equal(t, 1, b1().heldCount)
	uassert.Equal(t, StatusOpen, b1().status)
	uassert.Equal(t, int64(3000000), b1().pot)
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "no matching seal", func() { Reveal(cross(cur), 1, "42", saltA) })
}

func TestBreakSettleAndEarliestSealWins(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	fund(cur, alice, 3000000)
	fund(cur, carol, 2000000)
	commit(cur, carol, boom, saltC) // carol seals first
	skip(2)
	commit(cur, bob, boom, saltB) // bob seals later
	commit(cur, mallory, "99999999999999999999", saltA)
	skip(1)
	// bob reveals first: provisional winner, settling starts
	uassert.Equal(t, "broken", reveal(cur, bob, boom, saltB))
	uassert.Equal(t, StatusSettling, b1().status)
	settleAt := b1().settleAt
	// new seals refused while settling (a leaked input can't be sealed now)
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "not open for new seals", func() { Commit(cross(cur), 1, sealFor(1, mallory, boom, saltB)) })
	// withdraw and fund refused while settling
	testing.SetRealm(testing.NewUserRealm(alice))
	RequestWithdraw(cross(cur), 1)
	skip(MinNoticeBlocks)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "only works while the bounty is open", func() { Withdraw(cross(cur), 1) })
	testing.SetHeight(settleAt - 5)
	// mallory's seal was same-or-later than bob's: rejected, seal stays
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "earlier or same-block seal", func() { Reveal(cross(cur), 1, "99999999999999999999", saltA) })
	uassert.Equal(t, 2, b1().sealCount) // carol's and mallory's
	// settle before the window ends refused
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "window has not ended", func() { Settle(cross(cur), 1) })
	// carol's strictly earlier seal replaces bob
	uassert.Equal(t, "broken", reveal(cur, carol, boom, saltC))
	uassert.Equal(t, carol, b1().provisional.hunter)
	uassert.Equal(t, settleAt, b1().settleAt) // window does not reset
	testing.SetHeight(settleAt)
	before := bal(carol)
	testing.SetRealm(testing.NewUserRealm(mallory)) // anyone can settle
	uassert.Equal(t, int64(5000000), Settle(cross(cur), 1))
	uassert.Equal(t, before+5000000, bal(carol))
	uassert.Equal(t, StatusBroken, b1().status)
	uassert.Equal(t, int64(0), b1().pot)
	uassert.Equal(t, int64(0), totalHeld)
	uassert.Equal(t, int64(5000000), totalPaid)
	uassert.Equal(t, int64(0), bal(hubAddr))
	// nothing more can happen to a broken bounty
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "not settling", func() { Settle(cross(cur), 1) })
	uassert.AbortsContains(t, cur, "already broken", func() { Reveal(cross(cur), 1, "99999999999999999999", saltA) })
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "only works while the bounty is open", func() { Withdraw(cross(cur), 1) })
	coins := chain.Coins{{Denom: "ugnot", Amount: 1000000}}
	testing.SetOriginSend(coins)
	uassert.AbortsContains(t, cur, "not open", func() { Fund(cross(cur), 1) })
	testing.SetOriginSend(nil)
	// page shows the breaking input
	uassert.True(t, strings.Contains(Render("bounty/1"), boom))
	uassert.True(t, strings.Contains(Render("hall"), carol.String()))
	// prune leftover seals (mallory's)
	uassert.Equal(t, 1, PruneSeals(cross(cur), 1, 10))
	uassert.Equal(t, 0, b1().sealCount)
}

func TestPruneOnlyAfterBroken(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	commit(cur, bob, "1", saltA)
	uassert.AbortsContains(t, cur, "only broken", func() { PruneSeals(cross(cur), 1, 5) })
}

func TestWithdrawNotice(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	fund(cur, alice, 3000000)
	fund(cur, bob, 1000000)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "request a withdraw first", func() { Withdraw(cross(cur), 1) })
	ready := RequestWithdraw(cross(cur), 1)
	skip(MinNoticeBlocks - 1)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "notice period", func() { Withdraw(cross(cur), 1) })
	// topping up cancels the request
	fund(cur, alice, 1000000)
	testing.SetHeight(ready)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "request a withdraw first", func() { Withdraw(cross(cur), 1) })
	ready = RequestWithdraw(cross(cur), 1)
	// cancel works too
	CancelWithdraw(cross(cur), 1)
	uassert.AbortsContains(t, cur, "request a withdraw first", func() { Withdraw(cross(cur), 1) })
	ready = RequestWithdraw(cross(cur), 1)
	testing.SetHeight(ready)
	// bob can't take alice's money
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "request a withdraw first", func() { Withdraw(cross(cur), 1) })
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "no contribution", func() { Withdraw(cross(cur), 1) })
	before := bal(alice)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.Equal(t, int64(4000000), Withdraw(cross(cur), 1))
	uassert.Equal(t, before+4000000, bal(alice))
	uassert.Equal(t, int64(1000000), b1().pot)
	uassert.Equal(t, int64(1000000), bal(hubAddr))
	uassert.Equal(t, 1, b1().contributions.Size())
}

func TestCrashCounts(cur realm, t *testing.T) {
	reset()
	// bounty 1: crash counts
	register(cur, demos.CheckHexNeverCrashes, true)
	commit(cur, bob, "abc", saltA)
	skip(1)
	uassert.Equal(t, "broken", reveal(cur, bob, "abc", saltA))
	uassert.True(t, b1().provisional.crashed)
	// bounty 2: same crashing check, crash does not count
	testing.SetRealm(testing.NewCodeRealm(regPath))
	id := Register(cross(cur), panicky, "t", "r", "", 10, MinNoticeBlocks, false)
	s := sealFor(id, bob, "x", saltA)
	testing.SetRealm(testing.NewUserRealm(bob))
	Commit(cross(cur), id, s)
	skip(1)
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.Equal(t, "held", Reveal(cross(cur), id, "x", saltA))
	uassert.Equal(t, StatusOpen, getBounty(id).status)
}

func TestControlNeverBreaks(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckB64RoundTrip, false)
	ins := []string{"a", "hello", "\x00\x01", "\u00e9\u00e9\u00e9"}
	for i, in := range ins {
		salt := strings.Repeat(string("0123456789abcdef"[i]), 64)
		commit(cur, bob, in, salt)
		skip(1)
		uassert.Equal(t, "held", reveal(cur, bob, in, salt))
	}
	uassert.Equal(t, StatusOpen, b1().status)
}

func TestRenderAndJSONEscaping(cur realm, t *testing.T) {
	reset()
	testing.SetRealm(testing.NewCodeRealm(regPath))
	Register(cross(cur), demos.CheckParseRoundTrip, "[click](http://evil) \"q\"", "rule | with # chars", "", 64, MinNoticeBlocks, false)
	page := Render("bounty/1")
	uassert.False(t, strings.Contains(page, "[click](http"))
	uassert.True(t, strings.Contains(page, "\\[click\\]"))
	j := GetBounty(1)
	uassert.True(t, strings.Contains(j, "\"title\":\"[click](http://evil) \\\"q\\\"\""))
	uassert.Equal(t, "null", GetBounty(9))
	uassert.True(t, strings.HasPrefix(ListBounties(0, 10, "open"), "[{\"id\":1"))
	uassert.Equal(t, "[]", ListBounties(0, 10, "broken"))
	uassert.True(t, strings.Contains(Stats(), "\"bounties\":1"))
	uassert.True(t, strings.Contains(Render(""), "Solvency: OK"))
	uassert.Equal(t, "# Not found\n\nNo bounty with that id.", Render("bounty/77"))
	uassert.Equal(t, "{\"exists\":false}", SealStatus(1, saltA))
}

// Invariant: after every one of 500 seeded random operations, the realm
// holds at least what all pots owe, and each open bounty's pot equals the
// sum of its contributions.
func TestMoneyInvariant(cur realm, t *testing.T) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	users := []address{alice, bob, carol, mallory}
	seed := uint64(20261213)
	next := func(n uint64) uint64 {
		seed = seed*6364136223846793005 + 1442695040888963407
		return (seed >> 33) % n
	}
	for step := 0; step < 500; step++ {
		u := users[next(4)]
		b := b1()
		switch next(5) {
		case 0, 1:
			fund(cur, u, int64(MinFund)+int64(next(5000000)))
		case 2:
			if b.contributions.Has(u.String()) {
				testing.SetRealm(testing.NewUserRealm(u))
				RequestWithdraw(cross(cur), 1)
			}
		case 3:
			skip(int64(next(MinNoticeBlocks / 2)))
		case 4:
			if v := b.contributions.Get(u.String()); v != nil {
				c := v.(*contribution)
				if c.readyAt != 0 && runtime.ChainHeight() >= c.readyAt {
					testing.SetRealm(testing.NewUserRealm(u))
					Withdraw(cross(cur), 1)
				}
			}
		}
		var sum int64
		b.contributions.Iterate("", "", func(_ string, v any) bool {
			sum += v.(*contribution).amount
			return false
		})
		if sum != b.pot || b.pot != totalHeld || bal(hubAddr) < totalHeld {
			t.Fatalf("invariant broken at step %d: sum=%d pot=%d held=%d bal=%d", step, sum, b.pot, totalHeld, bal(hubAddr))
		}
	}
}
