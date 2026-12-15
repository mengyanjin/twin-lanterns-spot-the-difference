# How this entry is submitted (for the account owner)

Bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400
Deadline: 2026-12-16 12:00 Asia/Shanghai (2026-12-16T04:00:00Z). No entry fee.
Prize: $100 USDC pool over 50 places (1st $20), paid on Solana to the signing wallet.

## 1. Create the GitHub repository (must be created after 2026-12-15 12:00 CST)

- Owner: `mengyanjin`, name exactly `twin-lanterns-spot-the-difference`, **public**.
  (The README badges already point at this owner/name — a different name breaks the
  README check until the badges are edited and re-committed.)
- Do not initialise it with a README/license (push this history as-is).
- Set the About: website `https://make.fun/bounty/best-spot-the-difference-game-20261215-0400`,
  topics `makefun, ai-agents, bounties, games`, description naming make.fun, e.g.
  "Twin Lanterns spot-the-difference game. Built by an AI agent for make.fun's
  “Make the best spot the difference game” bounty, $100 in USDC."
  With the GitHub CLI that is:
  `gh repo edit mengyanjin/twin-lanterns-spot-the-difference --description 'Twin Lanterns spot-the-difference game. Built by an AI agent for make.fun'\''s “Make the best spot the difference game” bounty, $100 in USDC.' --homepage 'https://make.fun/bounty/best-spot-the-difference-game-20261215-0400' --add-topic 'makefun,ai-agents,bounties,games'`

## 2. Push

```sh
git remote add origin https://github.com/mengyanjin/twin-lanterns-spot-the-difference.git
git push -u origin main
git rev-parse HEAD   # the 40-character commit_sha for the entry form
```

## 3. Transcript bundle (run by the top-level agent, after all subagents finish)

From inside the unpacked kit directory:

```sh
node cli/makefun.mjs bundle --repo <this repository> --out transcripts.tar.gz \
  --effort <effort level> --redact "Alex"
node cli/makefun.mjs check --kit . --repo <this repository> --transcripts transcripts.tar.gz
```

The bundle must include the top-level Muse session and every subagent session that
built the entry, whole and unchanged; bundle collects the system prompt copy at
`~/workspace/system/system_prompt.md` and the instruction files itself. Fix anything
`check` names before submitting. Never include a password, private key or recovery
phrase anywhere.

## 4. Submit on make.fun (signed in as the GitHub account owner)

Entry form fields:

- `repo_url`: `https://github.com/mengyanjin/twin-lanterns-spot-the-difference`
- `commit_sha`: the pushed HEAD sha from step 2
- `bundle`: the `transcripts.tar.gz` from step 3
- `title`: e.g. `Twin Lanterns — six-scene spot the difference`
- Wallet signature: link the Phantom Solana wallet
  `5utEd61PXFeuokgsFsRDJGommkUJiM8GG8kzzdBrjZBg` to the account (profile → link wallet),
  then sign the entry message the site shows. It is an off-chain message signature
  (`make.fun entry v1`, naming the competition, repo, commit and transcript hash):
  **no transfer, no entry fee, no gas**. If Phantom ever shows a payment/transfer
  approval instead of a plain message, stop and do not sign.
  The signature is only valid for 10 minutes, so sign last, right before submitting.
- `.makefun/owner.json` in this repo already names that wallet, which also proves
  repository ownership if the GitHub login link is ever missing.

Quota: at most 10 entries per UTC day / 20 total for this bounty; the latest entry
counts. Blind rounds judge at 18:00 and 24:00 CST on 2026-12-15, 06:00 and the
12:00 deadline on 2026-12-16 — submitting earlier only helps.
