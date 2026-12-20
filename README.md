# Fuji Recipe Manager

*Film Recipe Studio*

**Made by [Kayky](https://github.com/notkayky)** · Windows and macOS · [Preview downloads](https://github.com/notkayky/Fuji-Recipe-Manager/releases)

Fuji Recipe Manager turns a recipe link or a block of settings into an editable, local film recipe library for FUJIFILM X RAW STUDIO. It works with profile files on the computer and never connects to a camera.

![Fuji Recipe Manager in dark mode with the example recipe library](docs/fuji-recipe-manager.png)

## Download the preview

Choose the ZIP matching your computer from [GitHub Releases](https://github.com/notkayky/Fuji-Recipe-Manager/releases). This preview has no verified publisher signature. The Mac builds use ad hoc signatures and have not been notarized by Apple. Your operating system may warn or block launch.

| Computer | Archive | After extracting |
| --- | --- | --- |
| Windows x64 | `Fuji-Recipe-Manager-Windows-x64.zip` | Keep the folder together and open `Fuji Recipe Manager.exe`. |
| Mac with Apple silicon | `Fuji-Recipe-Manager-macOS-Apple-Silicon.zip` | Move `Fuji Recipe Manager.app` to Applications. |
| Mac with an Intel processor | `Fuji-Recipe-Manager-macOS-Intel.zip` | Move `Fuji Recipe Manager.app` to Applications. |

**Profile generation is experimental.** Verify every generated profile in X RAW STUDIO before using it. A matching X-T5 template is required for installation. The local recipe library works without a camera.

## Import a recipe

1. Choose [Fuji X Weekly](https://fujixweekly.com/recipes/) or [Film Recipes](https://film.recipes/) under **Supported sites**. Open one public recipe, copy its address, paste it into the top bar and click **Import**. For other sources, use **Paste text** or **New recipe**.
2. Check each extracted value against the original. Save incomplete recipes to finish later. The article text is retained for reference. ISO and exposure advice are shooting notes.
3. Choose a cover, assign a collection, or favorite a recipe. Imported recipes start with a film-box illustration. Starter photos are illustrative, not previews of the RAW conversion.
4. To prepare a profile, save a neutral X-T5 User Profile in X RAW STUDIO. Close X RAW STUDIO, open Fuji Recipe Manager settings, and refresh or select the profile folder. Pick the reference to use for other conversion options.
5. Use **Save & install** or select multiple recipes with the checkbox in the toolbar. After confirming, reopen X RAW STUDIO and check the new profiles. Existing files are never overwritten. Removing a library item leaves the FP1 file alone.

Use the sun or moon at the top right to switch between graphite and light gray. Fuji Recipe Manager remembers the theme and thumbnail size. The sidebar toggle gives the grid more space.

Earlier builds starred three example recipes automatically. The new version clears those three flags once and offers **Restore** under **Favorites** for anyone who intended to keep them. Existing libraries continue to use their original local data folder.

## Testing and limits

I tested the X RAW STUDIO workflow with my **Fujifilm X-T5**. Fuji Recipe Manager’s generated profiles still need end-to-end testing with that camera and a real X-T5 template. The offline tests use synthetic XML.

Experimental FP1 generation currently accepts only X-T5 templates with the expected fields, Classic Chrome, Provia, Astia or Velvia, fixed DR, and Auto, Daylight, Shade or Kelvin white balance. Other recipes can still be saved. Some sites vary their formatting or publish several recipes per page. Always check the extracted values.

Fuji Recipe Manager checks Program Files and Desktop shortcuts on Windows and Applications folders on macOS. It scans local FP1 folders and saves recipes and cover copies in local app storage. URL extraction makes a network request to the selected source. No account is needed. There is no cloud backup. Keep important original settings and profiles separately.

For conversion, [X RAW STUDIO](https://www.fujifilm-x.com/global/support/download/software/x-raw-studio/) handles camera communication and RAW processing. Fuji Recipe Manager is independent of Fujifilm.

## Feedback

[Report a problem or suggest a recipe source on GitHub](https://github.com/notkayky/Fuji-Recipe-Manager/issues). Include your operating system and a public article link if relevant. Keep personal photos, camera identifiers and local paths private.

## Assets and development

Use Node.js 24 and npm. From the project folder run `npm ci`, then `npm start`. Run `npm test` for the unit tests and `npm run test:ui` for an isolated UI test. Use `npm run package:win` on Windows or `npm run package:mac` on macOS. Mac builds target the architecture of the local Node installation.

The app uses Electron, React and Vite. [Photo sources](public/photos/credits.md) are from [Unsplash](https://unsplash.com/license). Font, icon and React notices are in [public/licenses](public/licenses). Keep personal photos, original profiles and private recipe data in the ignored `local-data/` folder. Use synthetic fixtures for tests.
