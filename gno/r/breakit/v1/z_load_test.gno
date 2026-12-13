package breakit

import (
	"strconv"
	"strings"
	"testing"

	"gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos"
	"gno.land/p/nt/testutils/v0"
)

// Load check: fill one bounty with n seals from n/3 hunters, then run an
// operation k times. Per-operation gas = (gas at k=21 - gas at k=1) / 20.
// Comparing n=10 with n=1000 shows whether the cost grows with seals.
// The gas numbers printed by "gno test -v" are recorded in docs/proof.md.

func loadSetup(cur realm, n int) {
	reset()
	register(cur, demos.CheckParseRoundTrip, false)
	fund(cur, alice, 5000000)
	for i := 0; i < n; i++ {
		h := testutils.TestAddress("hunter" + strconv.Itoa(i/3))
		commit(cur, h, strconv.Itoa(i), saltA)
	}
	skip(1)
}

func loadOp(cur realm, op string, k int) {
	for i := 0; i < k; i++ {
		switch op {
		case "home":
			_ = Render("")
		case "bounty":
			_ = Render("bounty/1")
		case "json":
			_ = GetBounty(1)
		case "reveal":
			h := testutils.TestAddress("hunter" + strconv.Itoa(i/3))
			reveal(cur, h, strconv.Itoa(i), saltA)
		}
	}
}

func run(cur realm, t *testing.T, op string, n, k int) {
	loadSetup(cur, n)
	loadOp(cur, op, k)
	if !strings.Contains(Render(""), "Solvency: OK") {
		t.Fatalf("solvency")
	}
}

func TestLoad_home_10_1(cur realm, t *testing.T)      { run(cur, t, "home", 10, 1) }
func TestLoad_home_10_21(cur realm, t *testing.T)     { run(cur, t, "home", 10, 21) }
func TestLoad_home_1000_1(cur realm, t *testing.T)    { run(cur, t, "home", 1000, 1) }
func TestLoad_home_1000_21(cur realm, t *testing.T)   { run(cur, t, "home", 1000, 21) }
func TestLoad_bounty_10_1(cur realm, t *testing.T)    { run(cur, t, "bounty", 10, 1) }
func TestLoad_bounty_10_21(cur realm, t *testing.T)   { run(cur, t, "bounty", 10, 21) }
func TestLoad_bounty_1000_1(cur realm, t *testing.T)  { run(cur, t, "bounty", 1000, 1) }
func TestLoad_bounty_1000_21(cur realm, t *testing.T) { run(cur, t, "bounty", 1000, 21) }
func TestLoad_json_10_1(cur realm, t *testing.T)      { run(cur, t, "json", 10, 1) }
func TestLoad_json_10_21(cur realm, t *testing.T)     { run(cur, t, "json", 10, 21) }
func TestLoad_json_1000_1(cur realm, t *testing.T)    { run(cur, t, "json", 1000, 1) }
func TestLoad_json_1000_21(cur realm, t *testing.T)   { run(cur, t, "json", 1000, 21) }
func TestLoad_reveal_30_1(cur realm, t *testing.T)    { run(cur, t, "reveal", 30, 1) }
func TestLoad_reveal_30_10(cur realm, t *testing.T)   { run(cur, t, "reveal", 30, 10) }
func TestLoad_reveal_1000_1(cur realm, t *testing.T)  { run(cur, t, "reveal", 1000, 1) }
func TestLoad_reveal_1000_10(cur realm, t *testing.T) { run(cur, t, "reveal", 1000, 10) }
