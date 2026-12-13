package rule

import "testing"

type vec struct {
	chain, hub string
	id         uint64
	hunter     string
	input      string
	salt       string
	seal       string
}

// Same vectors as tools/vectors.json (made with Python hashlib) and the
// Studio's seal.test.ts, so Gno, Python and TypeScript must agree.
var vecs = []vec{
	{"onyx-1", "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1", 1, "g1de3cth04fgpqq0294jz8q3mn6gz34rm4r5l0e3", "18446744073709551616", "0000000000000000000000000000000000000000000000000000000000000000", "be7f58c966c016d27df1dd9897d0f835ba1d9c3c1810f07f7190a2ebf04ec862"},
	{"gnoland-1", "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1", 2, "g1de3cth04fgpqq0294jz8q3mn6gz34rm4r5l0e3", "-9223372036854775808,-1", "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", "6eee06718e4f92d544f996fd85da5540d2033b19c865db3b9d93417d7312ee34"},
	{"dev", "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1", 3, "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5", "a|b|c", "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff", "d0486f2bf2c02c87b4aeb55f2c9772a65b780de03be9c97e95f1885f64fa24ae"},
	{"dev", "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1", 4, "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5", "h\u00e9llo\nworld `x`", "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1", "5b51694b26ae828b693f76b85fa1d9fe171075f29c43d3691d6385046a978005"},
}

func TestSealVectors(t *testing.T) {
	for i, v := range vecs {
		got := SealHash(v.chain, v.hub, v.id, v.hunter, v.input, v.salt)
		if got != v.seal {
			t.Errorf("vector %d: got %s want %s", i, got, v.seal)
		}
	}
}

func TestSealBindsEveryField(t *testing.T) {
	v := vecs[0]
	base := SealHash(v.chain, v.hub, v.id, v.hunter, v.input, v.salt)
	others := []string{
		SealHash("gnoland-1", v.hub, v.id, v.hunter, v.input, v.salt),
		SealHash(v.chain, v.hub+"x", v.id, v.hunter, v.input, v.salt),
		SealHash(v.chain, v.hub, v.id+1, v.hunter, v.input, v.salt),
		SealHash(v.chain, v.hub, v.id, "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5", v.input, v.salt),
		SealHash(v.chain, v.hub, v.id, v.hunter, v.input+"0", v.salt),
		SealHash(v.chain, v.hub, v.id, v.hunter, v.input, "1"+v.salt[1:]),
	}
	for i, o := range others {
		if o == base {
			t.Errorf("field %d is not bound into the seal", i)
		}
	}
	// "|" inside input can't shift fields: length prefix keeps them apart
	if SealMessage("c", "h", 1, "u", "a|5|b", "s") == SealMessage("c", "h", 1, "u", "a", "5|b|s") {
		t.Errorf("messages collide")
	}
}

func TestValidSaltAndSeal(t *testing.T) {
	good := "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
	if !ValidSalt(good) || !ValidSeal(good) {
		t.Errorf("good salt rejected")
	}
	bad := []string{"", good[:63], good + "0", "0123456789ABCDEF0123456789abcdef0123456789abcdef0123456789abcdef", "g123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"}
	for _, b := range bad {
		if ValidSalt(b) {
			t.Errorf("bad salt accepted: %q", b)
		}
	}
}

func TestEscapeMarkdown(t *testing.T) {
	cases := map[string]string{
		"plain words":        "plain words",
		"[x](http://evil)":   "\\[x\\]\\(http\\://evil\\)",
		"a|b":                "a\\|b",
		"`code`":             "\\`code\\`",
		"line1\nline2":       "line1 line2",
		"<script>":           "\\<script\\>",
		"# heading":          "\\# heading",
		"bell\x07":           "bell",
		string([]byte{0xff}): "\ufffd",
	}
	for in, want := range cases {
		if got := EscapeMarkdown(in); got != want {
			t.Errorf("EscapeMarkdown(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestFenceCannotBeClosed(t *testing.T) {
	in := "```\n# not a heading\n````"
	out := Fence(in)
	want := "`````text\n" + in + "\n`````"
	if out != want {
		t.Errorf("Fence = %q", out)
	}
	if Fence("x") != "```text\nx\n```" {
		t.Errorf("short fence wrong")
	}
}

func TestPrintableAndHex(t *testing.T) {
	if Printable("a\x00b") != "a\ufffdb" {
		t.Errorf("control byte not replaced")
	}
	if HexView("\x00\xffA") != "00ff41" {
		t.Errorf("hex view wrong")
	}
	if IsPlain("a\nb") || !IsPlain("caf\u00e9") || IsPlain(string([]byte{0xc3})) {
		t.Errorf("IsPlain wrong")
	}
}

func TestJSONString(t *testing.T) {
	cases := map[string]string{
		"hi":                 "\"hi\"",
		"say \"x\"":          "\"say \\\"x\\\"\"",
		"back\\slash":        "\"back\\\\slash\"",
		"nl\n":               "\"nl\\n\"",
		"\x01":               "\"\\u0001\"",
		string([]byte{0xfe}): "\"\\ufffd\"",
		"caf\u00e9":          "\"caf\u00e9\"",
	}
	for in, want := range cases {
		if got := JSONString(in); got != want {
			t.Errorf("JSONString(%q) = %s, want %s", in, got, want)
		}
	}
}
