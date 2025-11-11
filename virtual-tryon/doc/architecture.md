# Architecture

## Overview
- Kiosk frontend (React + Tailwind + MediaPipe Pose) for camera UI and overlays.
- Backend API (Express) for catalog, sessions, and data persistence.
- MongoDB for garments and session storage.

## Components
- Frontend modules: camera, pose guidance, canvas overlay, catalog UI, session manager.
- Backend modules: routes (`/api/test`, `/api/garments`, `/api/sessions`), controllers, db config.
- Database: Garment, UserSession schemas.

## Data Flow
1. User approaches kiosk → camera detects presence.
2. Pose guidance displays alignment frame.
3. Capture image → overlay selected garment(s).
4. Persist session with selected items and timestamps.

## Diagrams (to be added)
- Sequence diagram: user interaction and API calls.
- Component diagram: frontend and backend modules.
- Deployment diagram: kiosk devices and central DB.