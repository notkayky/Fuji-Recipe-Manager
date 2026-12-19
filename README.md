# MyFujiProject

MyFujiProject is a planned desktop app for importing film simulation recipes in batches into **FUJIFILM X RAW STUDIO’s local User Profiles**. The goal is to try different looks on your RAW photos without entering each recipe by hand or changing your camera’s custom settings.

**Status** — Planning. This repository contains project setup only. There’s no importer to download yet.

## How it will work

1. Select a batch of recipes and choose your camera model.
2. Review unsupported settings and duplicate profiles before importing.
3. Install compatible recipes in X RAW STUDIO’s local profile folder. Existing profiles will be left untouched.
4. Open X RAW STUDIO and choose a recipe from User Profiles to try it on a RAW photo.

## What stays on your computer

You’ll be able to import recipes with the camera disconnected. MyFujiProject will work with local files only. It won’t communicate with the camera over USB or Bluetooth, write to custom settings such as C1–C7, or modify firmware.

For RAW conversion, connect your camera to Fujifilm’s [X RAW STUDIO](https://www.fujifilm-x.com/global/support/download/software/x-raw-studio/). Fujifilm’s software handles the camera connection and image processing.

## Camera testing

I tested the X RAW STUDIO workflow with my **Fujifilm X-T5**. The first development milestone is to verify that X RAW STUDIO recognizes a batch of generated X-T5 profiles and applies their settings correctly. Other [supported camera models](https://www.fujifilm-x.com/global/support/compatibility/software/x-raw-studio/) will need separate checks.

## Working with camera data

Keep personal photos and original X RAW STUDIO profiles in `local-data/`. Use synthetic or sanitized fixtures for tests. Check for camera identifiers, file paths and personal metadata before sharing examples.

This project is independent of Fujifilm.
