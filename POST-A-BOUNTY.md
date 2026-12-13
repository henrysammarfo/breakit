# Post a bounty on BreakIt

The fastest way is the Post tab in BreakIt Studio, which fills these files in for you.

1. **Write the check** in a /p/ package under your address. It returns true when the input breaks your rule. Keep it pure: no time, height, caller or state.

        package mylibcheck
        func CheckRule(input string) bool {
            out, err := mylib.Decode(mylib.Encode(input))
            return err != nil || out != input
        }

2. **Write a tiny registrar realm** that registers it once:

        package mylibbounty
        import (
            breakit "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1"
            "gno.land/p/YOUR_g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0pESS/mylibcheck"
        )
        var id uint64
        func Setup(cur realm) {
            if id != 0 { panic("already registered") }
            id = breakit.Register(cross(cur), mylibcheck.CheckRule,
                "Decode gives back what Encode wrote",
                "For any input, Decode(Encode(input)) returns exactly the same text.",
                "gno.land/p/YOUR_g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0pESS/mylibcheck.CheckRule",
                256, breakit.MinNoticeBlocks, false)
        }

3. **Upload** the check package first, then the registrar (gnokey maketx addpkg). New packages wait for the network's package review before they run.
4. **Call Setup** once.
5. **Fund it** with gnokey maketx call -func Fund -args <id> -send 3000000ugnot (direct call only).

Rules the hub enforces: title up to 80 plain characters, rule text up to 500, max input 1 to 2048 bytes, notice between 25,000 and 750,000 blocks.

To take your money back later: RequestWithdraw, wait the notice (the money can still be won meanwhile), then Withdraw.
