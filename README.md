# Fuji Recipe Manager

**[Download for Windows](https://github.com/notkayky/Fuji-Recipe-Manager/releases/download/v0.1.0-beta.1/Fuji-Recipe-Manager-Windows.exe)** · **[Download for Mac](https://github.com/notkayky/Fuji-Recipe-Manager/releases/download/v0.1.0-beta.1/Fuji-Recipe-Manager-Mac.dmg)** · [Beta notes](https://github.com/notkayky/Fuji-Recipe-Manager/releases/tag/v0.1.0-beta.1)

- **Windows x64** · Open the downloaded EXE. No installation needed.
- **Mac** · Open the DMG and drag Fuji Recipe Manager into Applications. The same file works on Apple silicon and Intel.

## Why I built this

If you shoot RAW or JPEG+RAW and want to try a film recipe when you get back to your computer, I recommend giving this a go. Paste the recipe link, check the settings and install it in X RAW STUDIO. Then try it on your RAW photos without entering every setting by hand.

I didn’t want anyone wondering if sending recipes straight to their camera with a third-party app could affect their warranty. Fuji Recipe Manager saves profiles on your computer and leaves the camera connection to Fujifilm’s own software.

— [Kayky](https://github.com/notkayky)

![Recipe library](docs/fuji-recipe-manager.png)

## Try a recipe

1. Paste a [Fuji X Weekly](https://fujixweekly.com/recipes/) or [Film Recipes](https://film.recipes/) article link and click **Import**. For other sites, paste the settings as text.
2. Review the settings and save the recipe to your library.
3. To try the experimental installer, save a neutral X-T5 User Profile in X RAW STUDIO, then quit X RAW STUDIO.
4. Select that profile in Fuji Recipe Manager’s **Settings**. Click **Save & install** on a recipe and reopen X RAW STUDIO to check the result.

On Mac, use **Settings → Choose app** if detection misses X RAW STUDIO. If your saved profile is missing, use **Choose folder** to select the folder containing your `.FP1` file. The camera model comes from that file. [Fujifilm’s X-T5 guide](https://app.fujifilm-dsc.com/en-int/manual/x-t5/connections/raw/) explains how to connect over USB for RAW processing.

## What should I add next?

Would you use a C1–C7 planner to line up seven recipes on your computer before entering them on your camera? [Let me know or suggest another idea](https://github.com/notkayky/Fuji-Recipe-Manager/issues/new).

## Testing and limits

**X RAW STUDIO import is unverified on both platforms.** The [Mac tests](https://github.com/notkayky/Fuji-Recipe-Manager/actions/runs/50562659564) check startup on Apple silicon and Intel. Discovery and file tests use sample profiles. The beta has no verified publisher signature or Apple notarization, so your system may block it.

<details>
<summary>Supported settings and development</summary>

FP1 generation requires an X-T5 template, Classic Chrome, Provia, Astia or Velvia, fixed DR and Auto, Daylight, Shade or Kelvin white balance. Other recipes can still be saved locally.

With Node.js 24, run `npm ci`, then `npm start`. Run `npm test` and `npm run test:ui` for tests. From a clean checkout, build with `npm run portable:win` on Windows or `npm run dmg:mac` on macOS. Find the downloads in `release/downloads`.

[Photo credits](public/photos/credits.md) · [Licenses](public/licenses) · Independent of Fujifilm.

</details>
