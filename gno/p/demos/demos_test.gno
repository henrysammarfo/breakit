package demos

import "testing"

func TestParseRoundTrip(t *testing.T) {
	held := []string{"0", "7", "007", "18446744073709551615", "abc", "", "1234567890123456789012345678901"}
	for _, in := range held {
		if CheckParseRoundTrip(in) {
			t.Errorf("should hold: %q", in)
		}
	}
	broke := []string{"18446744073709551616", "99999999999999999999", "000018446744073709551617"}
	for _, in := range broke {
		if !CheckParseRoundTrip(in) {
			t.Errorf("should break: %q", in)
		}
	}
}

func TestAddReportsOverflow(t *testing.T) {
	held := []string{"1,2", "9223372036854775807,1", "-5,3", "-9223372036854775808,0", "x,1", "1", ",1", "1,"}
	for _, in := range held {
		if CheckAddReportsOverflow(in) {
			t.Errorf("should hold: %q", in)
		}
	}
	broke := []string{"-9223372036854775808,-1", "-9000000000000000000,-9000000000000000000"}
	for _, in := range broke {
		if !CheckAddReportsOverflow(in) {
			t.Errorf("should break: %q", in)
		}
	}
}

func TestHexCrashesOnOddLength(t *testing.T) {
	if got := DecodeHex("0aFF"); len(got) != 2 || got[0] != 0x0a || got[1] != 0xff {
		t.Errorf("decode wrong")
	}
	crashed := false
	func() {
		defer func() {
			if r := recover(); r != nil {
				crashed = true
			}
		}()
		CheckHexNeverCrashes("abc")
	}()
	if !crashed {
		t.Errorf("odd length should crash")
	}
}

func TestB64Control(t *testing.T) {
	for _, in := range []string{"a", "hello world", string([]byte{0, 255, 128}), "\u00e9\u00e9"} {
		if CheckB64RoundTrip(in) {
			t.Errorf("control broke on %q", in)
		}
	}
}
