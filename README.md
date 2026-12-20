# Kaychrome

*Film Recipe Studio*

**Made by [Kayky](https://github.com/notkayky)** · Windows x64 prototype

Kaychrome turns a recipe link or a block of settings into an editable, local film recipe library for FUJIFILM X RAW STUDIO. It works with profile files on the computer and never connects to a camera.

## Try it

Use Node.js 24 and npm on Windows. From the project folder run `npm ci`, then `npm start`. Run `npm test` for the offline test suite. Run `npm run package:win` to build the portable app in `release/Kaychrome-win32-x64`. Keep the executable and its supporting files together.

1. Paste a public article URL from **Fuji X Weekly** or **Film Recipes** and click **Import**. For other sources, use **Paste text** or **New recipe**.
2. Check each extracted value against the original. Save incomplete recipes to finish later. The article text is retained for reference. ISO and exposure advice are shooting notes.
3. Choose a cover, assign a collection, or favorite a recipe. Imported recipes start with a film-box illustration. Starter photos are illustrative, not previews of the RAW conversion.
4. To prepare a profile, save a neutral X-T5 User Profile in X RAW STUDIO. Close X RAW STUDIO, open Kaychrome settings, and refresh or select the profile folder. Pick the reference to use for other conversion options.
5. Use **Save & install** or select multiple recipes with the checkbox in the toolbar. After confirming, reopen X RAW STUDIO and check the new profiles. Existing files are never overwritten. Removing a library item leaves the FP1 file alone.

Use the sun or moon at the top right to switch between graphite and light gray. Kaychrome remembers the theme and thumbnail size. The sidebar toggle gives the grid more space.

Earlier builds starred three example recipes automatically. The new version clears those three flags once and offers **Restore** under **Favorites** for anyone who intended to keep them. Existing libraries continue to use their original local data folder.

## Testing and limits

I tested the X RAW STUDIO workflow with my **Fujifilm X-T5**. Kaychrome’s generated profiles still need end-to-end testing with that camera and a real X-T5 template. The offline tests use synthetic XML.

Experimental FP1 generation currently accepts only X-T5 templates with the expected fields, Classic Chrome, Provia, Astia or Velvia, fixed DR, and Auto, Daylight, Shade or Kelvin white balance. Other recipes can still be saved. Some sites vary their formatting or publish several recipes per page. Always check the extracted values.

The app detects the Windows installation, including its Desktop shortcut, and scans local FP1 folders. Kaychrome stores the library in local app storage and saves selected cover copies under the app’s user data directory. URL extraction makes a network request to the selected source. No account is needed. There is no cloud backup. Keep important original settings and profiles separately.

For conversion, [X RAW STUDIO](https://www.fujifilm-x.com/global/support/download/software/x-raw-studio/) handles camera communication and RAW processing. Kaychrome is independent of Fujifilm.

## Assets and development

The app uses Electron, React and Vite. [Photo sources](public/photos/credits.md) are from [Unsplash](https://unsplash.com/license). Font, icon and React notices are in [public/licenses](public/licenses). Keep personal photos, original profiles and private recipe data in the ignored `local-data/` folder. Use synthetic fixtures for tests.
