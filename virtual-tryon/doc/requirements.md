# Requirements

## Functional Requirements
- Detect a person in front of the camera.
- Guide user to pose correctly (on-screen instructions).
- Capture image or short burst frames.
- Display store catalog of garments (kameez, shalwar, dupatta, waistcoat, full suits).
- Overlay selected garment onto the captured image with proper layering.
- Allow size and position adjustments for fit.
- Save session data (selected items, image refs) for analytics.
- Provide a simple admin API for catalog management.

## Non-Functional Requirements
- Usability on touchscreen kiosks.
- Low-latency overlay and smooth interactions.
- Privacy-focused: do not store raw images without consent.
- Reliability for in-store usage (auto-restart, error handling).
- Scalability for multiple kiosks per store.
- Localization support (English/Urdu labels).

## Constraints
- In-store hardware (webcam, kiosk touchscreen).
- Limited network connectivity.
- Pre-approved garments dataset in PNG with transparent backgrounds.