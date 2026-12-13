// PKGPATH: gno.land/r/test/main
package main

import (
	"strings"

	breakit "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1"
	"gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos"
)

func main(cur realm) {
	demos.Setup(cross(cur))
	println(strings.Contains(breakit.ListBounties(0, 10, "open"), "\"id\":4"))
	println(strings.Contains(breakit.GetBounty(3), "\"crashCounts\":true"))
	println(strings.Contains(breakit.GetBounty(1), "\"registrar\":\"gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos\""))
	println(strings.Contains(demos.Render(""), "Bounty 4: base64 control"))
	demos.Setup(cross(cur))
}

// Output:
// true
// true
// true
// true

// Error:
// demos already registered
