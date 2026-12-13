// PKGPATH: gno.land/r/test/evil
package evil

import (
	"chain/runtime"
	"testing"

	"gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/rule"
	breakit "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1"
)

var calls int

// A check declared in an /r/ realm: it panics. Unlike a /p/ check, its
// panic crosses a realm boundary, so the hub can't catch it and the
// whole reveal aborts, even with "crash counts" on.
func rcheck(s string) bool {
	calls++
	panic("r-check crashed")
}

func main(cur realm) {
	id := breakit.Register(cross(cur), rcheck, "r check", "rule", "", 10, breakit.MinNoticeBlocks, true)
	hunter := address("g1de3cth04fgpqq0294jz8q3mn6gz34rm4r5l0e3")
	salt := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	seal := rule.SealHash(runtime.ChainID(), breakit.HubPath, id, hunter.String(), "x", salt)
	testing.SetRealm(testing.NewUserRealm(hunter))
	breakit.Commit(cross(cur), id, seal)
	testing.SetHeight(runtime.ChainHeight() + 1)
	testing.SetRealm(testing.NewUserRealm(hunter))
	breakit.Reveal(cross(cur), id, "x", salt)
	println("not reached")
}

// Error:
// r-check crashed
