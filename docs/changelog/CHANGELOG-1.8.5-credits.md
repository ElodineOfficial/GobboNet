# 1.8.5 — Credits brought up to date

`CONTRIBUTORS.md` was missing people whose reports and pull requests shaped
1.5.8 through 1.7.9. Each name below was checked against its issue or pull
request, and against the changelog for the release it fed, before it went in.

## Added

**Code contributions**

- **Dae (@DaeNight):** issue #65 and PR #66, Mixture-of-Experts models on
  8-12 GB cards (1.7.8). The entry already covered PRs #77 to #79.
- **orcmaul:** PR #59, stopping the launch.bat windows, reworked in 1.7.8.
- **Sam Henry (@sam-henry-dev):** issue #12, models already on the computer
  (1.7.9), credited with iiiCpu as the 1.7.9 changelog does.

**Reports, findings, and testing**

- **@Solteris-Dev:** issue #63, the first-install test of 1.7.6 behind most of
  1.7.8. The entry already covered issue #62.
- **Zindaar:** issue #41, memory files (1.7.8). The entry already covered #42.
- **@Hammerchief:** issue #9, the file server that never started (1.5.8).
- **@EmilyTempest:** issue #17, web search failing with an Ollama key, and the
  launch-time drive messages.
- **@iiiCpu:** issue #12.
- **@Clydefrosch22:** issue #37, a model load that timed out on a 6 GB laptop.
- **@VeroomTershel:** issue #61, imported chats in folders (1.7.8).

## Left out on purpose

- **Issue #49** was filed from the project's own account.
- **ken00H's PR #50** (dual-GPU laptops, the 6 GB crash, a model per
  character), **wizzense's PR #18** (the engine shown as up without `/health`)
  and **wizzense's PR #11** (web search without an Ollama account) were not
  merged, and the history does not show whether the work that shipped for the
  same problems drew on them. Both authors are already listed for other work.
  Add them if it did.

## Files

- `CONTRIBUTORS.md`
- `docs/changelog/CHANGELOG-1.8.5-credits.md` (this file)

No code changes. Nothing to install.
