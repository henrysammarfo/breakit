import { useMemo, useState } from "react";
import { useApp } from "../state";
import { CopyBox, Field } from "../components/ui";
import { HUB } from "../lib/net";
import { gnokeyCmd } from "../lib/adena";

const ident = (s: string) => /^[a-z][a-z0-9]{0,30}$/.test(s);

export default function Post() {
  const { net, wallet } = useApp();
  const [addr, setAddr] = useState(wallet ?? "");
  const [pkg, setPkg] = useState("mylib");
  const [title, setTitle] = useState("Decode gives back what Encode wrote");
  const [rule, setRule] = useState("For any input, Decode(Encode(input)) returns exactly the same text.");
  const [maxInput, setMaxInput] = useState(256);
  const [crash, setCrash] = useState(false);
  const okAddr = /^g1[02-9ac-hj-np-z]{38}$/.test(addr);
  const ns = okAddr ? addr : "YOUR_g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0pESS";
  const checkPath = "gno.land/p/" + ns + "/" + pkg + "check";
  const regPath = "gno.land/r/" + ns + "/" + pkg + "bounty";
  const q = (s: string) => JSON.stringify(s);
  const checkSrc = useMemo(() => [
    "package " + pkg + "check", "", "// CheckRule returns true when input BREAKS the rule.",
    "// Keep it pure: no time, height, caller or state.", "func CheckRule(input string) bool {",
    "\t// TODO: call your library here, e.g.", "\t// out, err := " + pkg + ".Decode(" + pkg + ".Encode(input))", "\t// return err != nil || out != input", "\treturn false", "}",
  ].join("\n"), [pkg]);
  const regSrc = useMemo(() => [
    "package " + pkg + "bounty", "", "import (", "\tbreakit " + q(HUB), "\t" + q(checkPath), ")", "", "var id uint64", "",
    "// Setup registers the bounty once. Its source is public on gnoweb.", "func Setup(cur realm) {", "\tif id != 0 {", "\t\tpanic(\"already registered\")", "\t}",
    "\tid = breakit.Register(cross(cur), " + pkg + "check.CheckRule,", "\t\t" + q(title) + ",", "\t\t" + q(rule) + ",", "\t\t" + q(checkPath + ".CheckRule") + ",",
    "\t\t" + maxInput + ", breakit.MinNoticeBlocks, " + crash + ")", "}",
  ].join("\n"), [pkg, title, rule, maxInput, crash, checkPath]);
  const add = (path: string, dir: string) => "gnokey maketx addpkg -pkgpath " + path + " -pkgdir ./" + dir + " \\\n  -gas-fee 10000000ugnot -gas-wanted 50000000 -max-deposit 5000000ugnot \\\n  -broadcast -chainid " + net.chainId + " -remote " + net.rpc + " YOUR_KEY";
  return (
    <section className="stack narrow">
      <header className="page-head"><p className="eyebrow">For package authors</p><h2>Post a bounty</h2><p className="lead-sm">Write a tiny check that says when your rule is broken, register it from a small realm, then fund it. The hub only accepts registrations from deployed realms, so everyone can read exactly what runs.</p></header>
      <div className="surface panel stack-sm">
        <Field id="addr" label="Your deploy address" help="Packages go under your own address namespace." error={addr && !okAddr ? "That isn't a g1 address." : undefined}>
          <input id="addr" className="input mono" value={addr} onChange={(e) => setAddr(e.target.value.trim())} placeholder="g1…" spellCheck={false} />
        </Field>
        <Field id="pkg" label="Short name" help="Lowercase letters and digits." error={!ident(pkg) ? "Use lowercase letters and digits, starting with a letter." : undefined}>
          <input id="pkg" className="input mono" value={pkg} onChange={(e) => setPkg(e.target.value.trim())} />
        </Field>
        <Field id="title" label="Title" help={title.length + " / 80"}><input id="title" className="input" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field id="rule" label="The rule, in plain words" help={rule.length + " / 500"}><textarea id="rule" className="input" rows={3} maxLength={500} value={rule} onChange={(e) => setRule(e.target.value.replace(/\n/g, " "))} /></Field>
        <div className="grid2">
          <Field id="max" label="Max input bytes"><input id="max" className="input num" type="number" min={1} max={2048} value={maxInput} onChange={(e) => setMaxInput(Math.min(2048, Math.max(1, Number(e.target.value) || 1)))} /></Field>
          <Field id="crash" label="Does a crash count?"><button id="crash" type="button" role="switch" aria-checked={crash} className={"switch" + (crash ? " on" : "")} onClick={() => setCrash(!crash)}><i />{crash ? "Yes, a crash is a break" : "No"}</button></Field>
        </div>
      </div>
      <CopyBox label={"1 · " + pkg + "check/" + pkg + "check.gno"} text={checkSrc} />
      <CopyBox label={"2 · " + pkg + "bounty/" + pkg + "bounty.gno"} text={regSrc} />
      <CopyBox label="3 · Upload both, check first" text={add(checkPath, pkg + "check") + "\n\n" + add(regPath, pkg + "bounty")} />
      <CopyBox label="4 · Register it" text={gnokeyCmd(net, regPath, "Setup", [])} />
      <CopyBox label="5 · Fund it (id from the Bounties tab)" text={gnokeyCmd(net, HUB, "Fund", ["BOUNTY_ID"], "3000000ugnot")} />
      <p className="hint">Each package also needs a gnomod.toml with its module path. New packages wait for the network's package review before they run.</p>
    </section>
  );
}
