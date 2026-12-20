# Fuji Recipe Manager

[Download the beta](https://github.com/notkayky/Fuji-Recipe-Manager/releases/tag/v0.1.0-beta.1) · Windows x64 and macOS (Apple silicon or Intel) · [Report a bug](https://github.com/notkayky/Fuji-Recipe-Manager/issues)

## Why I built this

If you shoot RAW or JPEG+RAW and want to try a film recipe when you get back to your computer, I recommend giving this a go. Paste the recipe link, check the settings and install it in X RAW STUDIO. Then try it on your RAW photos without entering every setting by hand.

I didn’t want anyone to risk losing their warranty by using a third-party app to send recipes straight to their camera. That’s why Fuji Recipe Manager saves profiles on your computer and leaves the camera connection to Fujifilm’s own software.

— [Kayky](https://github.com/notkayky)

![Recipe library](docs/fuji-recipe-manager.png)

## Try a recipe

1. Paste a [Fuji X Weekly](https://fujixweekly.com/recipes/) or [Film Recipes](https://film.recipes/) article link and click **Import**. For other sites, paste the settings as text.
2. Review the settings and save the recipe to your library.
3. To try the experimental installer, save a neutral X-T5 User Profile in X RAW STUDIO. Close it, select that profile in Fuji Recipe Manager’s settings and click **Save & install** on a recipe. Reopen X RAW STUDIO to check the result.

## Testing and limits

**X RAW STUDIO import is unverified on both platforms.** Windows and both Mac builds passed [UI and startup checks](https://github.com/notkayky/Fuji-Recipe-Manager/actions/runs/50561121446). FP1 tests used synthetic templates. The beta has no verified publisher signature or Apple notarization.

<details>
<summary>Supported settings and development</summary>

FP1 generation requires an X-T5 template, Classic Chrome, Provia, Astia or Velvia, fixed DR and Auto, Daylight, Shade or Kelvin white balance. Other recipes can still be saved locally.

With Node.js 24, run `npm ci`, then `npm start`. Run `npm test` and `npm run test:ui` for tests. Build with `npm run package:win` on Windows or `npm run package:mac` on macOS.

[Photo credits](public/photos/credits.md) · [Licenses](public/licenses) · Independent of Fujifilm.

</details>
