# TelCaps AI — compact one-page prototype

The site has two main actions: reveal the supplied reference examples or open the OCT upload area.

## Run

Open `index.html` in a current browser. No backend or package install is required. Google Fonts are optional; system-font fallbacks are included.

## Examples and scores

- The TelCap example is cropped from panel **1a** of the figure image supplied by the user. It displays a fixed 93% prototype score.
- The normal retina example is the user-supplied normal fundus image. It displays a fixed 8% prototype score.
- Both values are preset illustrations for the interface. They are not patient risk, calibrated probabilities, diagnostic findings, or validated scores.

## OCT upload

PNG, JPG, JPEG and WEBP images can be uploaded and previewed locally. The browser computes an experimental number from basic grayscale brightness and local contrast. This is not a trained model or TelCap detector and has no clinical validity. Images are not uploaded to a server or saved between sessions.

## Tests

With Node.js installed, run:

```powershell
node --test tests/scoring.test.js
```

The suite checks the two reference assets, their demo score ranges, and the bounded contrast heuristic used for uploaded images.

