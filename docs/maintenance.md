# Maintaining the public preview

The [English README](../README.md) and [Chinese README](../README.zh-CN.md) answer who it is for, how to install, and what has worked. Keep the first success a real reply in the original chat. Link to the two [deployment](deploy.en.md) [guides](deploy.md) for details. The [adoption review](launch-research.md) describes the projects we studied.

1. Record evidence in [acceptance](acceptance.md) using [the original thresholds](goals.md). Separate local simulation, WeChat API acceptance and handset delivery. Promote a feature only after the matching test. Never include private messages, account IDs, real QR codes, credentials or a personal Worker URL.
2. Edit both READMEs, the setup guides and the paired English/Chinese copy in [site/page.mjs](../site/page.mjs) together. Set release version, repository and canonical site in [package.json](../package.json). Artwork, styles and the copy button live in [site/assets](../site/assets). Both languages share one template. Edit [site/demo.mjs](../site/demo.mjs) for the three local examples. Run `npm run site:figures` to regenerate both GitHub illustrations. Never substitute a real chat. The [static build](../scripts/site.mjs) checks that both figures are current.
3. Run `npm ci`, `npm run check` and `npm run site:check`. Preview only `dist/` on loopback. Check 320 px and desktop, both languages, the three examples and the full clipboard contents. Open `/#cloudflare` and `/zh/#local` directly. Switch languages, reload, and confirm that the chosen method stays selected. Without JavaScript, both setup paths should remain readable. Compare claims with the log. Confirm that source and secrets are absent. CI has read-only repository access and never deploys.
4. The maintainer publishes the static site with `npm run site:deploy`. It verifies the existing Pages project and uses a separate temporary directory. **Do not run Pages project creation from the Worker directory.** Wrangler can delegate creation to Workers and deploy the wrong configuration. Forks must set their own project and hostname. Private Worker updates use a separate `npm run ship` after verifying the deployment target.
5. The deployment command waits for both live pages and all static assets to match the build. If propagation is slow, rerun `npm run site:verify` to check the public hostname without uploading again. Read back [English](https://im-dot.pages.dev/) and [中文](https://im-dot.pages.dev/zh/). Follow the links back to GitHub. Verify that the public site has no admin API or MCP endpoint. Confirm the private service independently. For a site rollback rebuild a reviewed commit and republish its static output only.

For the first 14 days, count voluntary independent setup reports, first confirmed phone replies and day-seven replies. Keep blockers in the denominator. Stars help track discovery. They cannot measure activation. No client analytics are bundled.

## Browser and agent installs

Keep the prompt in both READMEs in sync with the site and [INSTALL.md](../INSTALL.md). The button imports the public repository. Keep `.dev.vars.example` empty except for the secret name and equals sign. Never add local secrets to the template. Workers Builds detects the package scripts. It must use the root Wrangler file with the default `npx wrangler deploy`. Only `npm run ship` calls `deploy:configured` with private CLI files. The smoke test can wait up to 120 seconds across short-lived HTML 404 responses on a new route.

Check the button target, the no-JavaScript path, clipboard failure, both language versions, and an unused test Worker. A successful Wrangler deployment tests the template runtime. Verify the dashboard import and actual phone receipt separately.

## Keep the README useful

A new reader should be able to see where the message goes, watch one task finish and find the install path that fits their account. Keep the English and Chinese examples about the same task. Use the words people see on their own screens. If two independent setup reports describe the same confusing step, fix the step and verify it on a fresh install before adding another FAQ.

| Change | What to update together |
| --- | --- |
| New behavior or a failed test | Log the date, test conditions and what arrived on the phone in [acceptance.md](acceptance.md). Correct the limits in both READMEs and on the site. |
| Setup button, command or permission | Update both setup guides, [INSTALL.md](../INSTALL.md), both READMEs and the site. Test the copied command and the first reply. |
| Featured example | Check the original dated result. Use a new illustration with public inputs and rewritten text. Keep the actual chat, identifiers and logs private. Update the caption, alternate text, demo steps and the three files for each language together. |
| Release | Run the verification steps above. Open the image link from each rendered README. Check playback, the language switch and the setup report link. |

Each README image links to its own language at `#demo`. The English files in `site/demo/` are `preview.png` (1400 × 600), `poster.jpg` and `im-dot.mp4` (1080 × 1920, H.264, 15 seconds). The Chinese versions use the `-zh` suffix. Check both previews when sharing a link. Keep each file under 2 MiB. Use native controls and wait for a click to load the video. The three interactive sample conversations use separate SVGs. Running `npm run site:figures` leaves the video and preview untouched.

### After sharing an example

Record the date and channel privately. Check [GitHub Traffic](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository) before sharing, after 24 hours and after a week. Compare unique visitors, reported sources and net new stars. Keep clones separate from people who report installing. Ask volunteers for their last completed step or time to a first reply in the [setup form](https://github.com/farmcan/im-dot/issues/new?template=setup.yml). Follow the [14-day goals](goals.md). If visitors reach the repo but pairing stalls, reproduce that problem before promoting another feature.
