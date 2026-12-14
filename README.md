# Yuya Hirata portfolio

Public site: https://yuya-hoge.github.io/

Static HTML/CSS/JavaScript hosted on GitHub Pages. The interactive harbor scene uses local WebP sprites and Web Audio for optional sound. No npm build is required.

Click the seal to replay the opening. Select a calendar, alarm clock or cooking pot to start a simulated coding sequence. The app menu cycles through all three App Store links. Pick the mug, bookshelf or lamp to read the profile, skills or career in the same room. The top menu opens the same views. Use the left and right arrows to change entries and Escape to close. The page displays the full text and links if JavaScript is off. The animation uses canned code fragments and does not call external AI services. Sound starts muted. The default respects reduced motion. An explicit `?play=1` link starts playback for that visit.

The scene follows the visitor’s local clock. Morning starts at 05:00, daytime at 10:00 and night at 18:00. The sun or moon menu previews any period until reload. Edit the schedule and canvas animations in dist/environment.js.

## Edit with Pages CMS

1. Open https://app.pagescms.org/ and sign in with GitHub.
2. Install/authorize Pages CMS for **YUYA-hoge.github.io only**.
3. Open `YUYA-hoge / YUYA-hoge.github.io`, branch `main`.
4. Choose **ホームページの文章**. Edit names, profile, skills, career or app summaries and save.
5. GitHub Actions deploys the saved changes to GitHub Pages. Wait for the workflow to finish before refreshing the public page.

`.pages.yml` at the repository root configures the form. Text is stored in `dist/content.json`. The CMS account/authorization is separate from this repository config and must be completed by the repository owner at first sign-in. Never add a GitHub token to the public site.

## Edit directly

Change `dist/content.json` on GitHub or locally. Every field referenced by the page must contain non-empty text. Profile text accepts newlines. Text is displayed as text, not HTML.

After local edits run:

```sh
python3 scripts/render_content.py
python3 -m http.server 4175 --directory dist
```

The deploy workflow runs the same renderer. It embeds the latest CMS text in HTML so the page remains readable without JavaScript. The render step escapes text and fails on missing/empty fields rather than silently deploying invalid content.

## Assets and content

- `dist/assets/avatar.png`: profile image supplied by the owner.
- App icons: official App Store artwork for Tabe, Oki and Itsu.
- Arrow icon: Bootstrap Icons (MIT), license in `dist/assets/bootstrap-icons-LICENSE.txt`.
- Skill labels summarize the owner's iOS app code and public `bq-agent`, `bigquery-conversational-analytics`, and `expense-tracker` projects; no proficiency ratings or employment years are inferred.
- Local Latin fonts are Jersey 10 and Pixelify Sans. Japanese uses platform fonts. See the included OFL files.
- Game controls use Pixelarticons (MIT, license included). The room, seal sprites and AI companion were generated for this portfolio using the built-in image generator.
- The scene art is 1487 × 1058. Percent positions in `dist/style.css` anchor the interactive elements. Edit the short in-game copy and animations in `dist/motion.js`.
