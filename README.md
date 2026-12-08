# PSL LAB — Advanced local-first prototype

PSL LAB is a free, browser-local facial-geometry entertainment prototype. This update adds a deterministic scoring module, centralized tier classification, an experimental PSL Ceiling, synthetic numeric reference profiles, preference-driven recommendations, diet/exclusion-aware food suggestions, and scoring tests.

## Run locally

1. Extract the ZIP.
2. Open a terminal in the `psl_lab` folder.
3. Run:

   ```bash
   python -m http.server 8000
   ```

4. Open `http://localhost:8000`.

A local server is recommended because the app loads JSON datasets and JavaScript modules. No account, backend, paid API, subscription, payment method, or paid hosting is required.

## Included files

- `index.html` — existing interactive interface, upload flow, scan animation, score reveal, feature cards, nutrition, product carousel, and 30/60/90-day plan.
- `scoring-engine.js` — standalone deterministic score, tier, ceiling, reference-comparison, recommendation-priority, and food-filter logic.
- `reference-profiles.json` — synthetic numeric geometry profiles for demonstration/testing only.
- `foods.json` — bundled educational food examples with approximate serving/protein data, dietary tags, and allergen/exclusion metadata.
- `assets/product-placeholder.svg` — generic illustrative package artwork. It is explicitly not a photograph of any named product.
- `tests.js` — Node.js tests for tier boundaries, deterministic scoring, weak-feature penalties, missing data, personalized recommendations, food restrictions, reference comparison against bundled synthetic values, and ceiling limits.

## Scoring behavior and limits

- The app uses four rough MediaPipe-derived geometry signals when available: face width/height, eye spacing, jaw/cheek width, lower-face proportion, midface proportion, and a rough left/right landmark symmetry estimate, with related heuristic scores.
- These signals are low confidence and sensitive to camera angle, lighting, expression, and landmark placement.
- Skin, feature contrast, haircut, facial hair, and grooming are not scored from the photo. Unsupported categories remain unavailable rather than receiving fabricated values.
- If fewer than three usable geometry signals are available, the app withholds the PSL score.
- With only four rough geometry signals, the current score is conservatively capped at 6.2. The current pipeline cannot justify 7–8 classifications; that would require a representative, validated calibration dataset and more reliable measurements. This is deliberate, not a claim that higher scores are impossible in real life.
- Tier labels are assigned centrally by `PSLEngine.tierFor()` using the displayed one-decimal score. All valid numeric scores receive one concrete label; no “between tiers” output is used.
- PSL Ceiling is a separate scenario estimate based only on optional self-reported presentation goals (haircut, grooming, skin routine, and photo conditions). It does not add potential for bone structure, eye spacing, or fundamental facial proportions. It is not a forecast or guarantee.
- The synthetic reference profiles are not empirical norms, percentiles, or objective attractiveness standards. No real-person photos or identity matching are included.

## Personalization and recommendations

The optional questionnaire is stored in localStorage on the current browser/device. Recommendations use the lowest measured geometry signal as context, selected grooming/skin/photo goals, diet preference, food exclusions, budget, and products the user says they already own. The app avoids recommending a paid product when the user selects free-only options or has not selected a skin concern. Food values are approximate educational examples, not a diet prescription.

## Product image limitation

No product image assets with confirmed redistribution rights were available in the supplied project. To avoid using fake or unrelated product photos, the UI displays a clearly labeled generic placeholder. Replace it only with an official image whose license/permission explicitly allows local redistribution. Product prices and availability are not stated.

## Privacy and zero-cost operation

- Facial photos are processed in the browser and are not uploaded to a PSL LAB server.
- User preferences and habit progress remain in browser localStorage.
- MediaPipe Tasks Vision and its model are loaded from public CDNs when analysis starts. This is free to use in this prototype but requires internet access and depends on third-party CDN availability/terms. If the CDN/model cannot load, no facial score is generated from placeholder values.
- The app has no paid API, paid database, paid hosting, subscription, or credit-card requirement.

## Tests and verification

Run the scoring tests with Node.js:

```bash
node tests.js
```

The test suite covers the requested tier boundaries (1.0/1.1 through 7.9/8.0), deterministic output, a strong single feature not overriding several weaker signals, missing-data score withholding, preference-specific recommendations, dietary filtering/exclusions, reference comparison against bundled synthetic values, and ceiling limits.

The JavaScript module syntax was checked with `node --check`, the test suite passed, and the local HTTP server returned HTTP 200 for the app. A full interactive browser smoke test could not be completed in the build environment because headless Chromium did not exit; therefore, photo upload/MediaPipe inference and end-to-end visual interactions should still be checked on your computer.

## Safety and intended use

PSL LAB is intended for adults 18+ and for subjective entertainment only. It is not scientifically validated, does not determine human worth, does not diagnose skin or nutrition conditions, and does not recommend weight loss, supplements, hormones, steroids, diuretics, jaw trainers, or bone-remodeling practices. Do not upload another person's photo without their permission.
