# Virtual Try-On System for Pakistani Clothing Brands

A camera-based virtual try-on system designed for touchscreen kiosks in Pakistani clothing stores (e.g., Khaadi, Nishat). The system detects a person in front of a camera, guides posing, captures an image, and overlays selected garments (kameez, shalwar, dupatta, waistcoat, full suits) on the user.

## Tech Stack
- Frontend: React.js, Tailwind CSS, MediaPipe Pose, Canvas API
- Backend: Node.js, Express.js
- Database: MongoDB (Mongoose)
- Image Processing: OpenCV or TensorFlow.js (future upgrades)

## Project Structure
```
virtual-tryon/
├── doc/
├── app/
│   ├── frontend/
│   ├── backend/
│   ├── database/
│   └── assets/
└── package.json
```

## Getting Started
1. Install Node.js LTS and MongoDB.
2. In this folder run:
   - `npm install` in root and each sub-app as needed
   - `npm run dev` to start frontend and backend concurrently
3. Frontend dev server runs at `http://localhost:5173/`, backend at `http://localhost:5000/`.

## Development Roadmap
- Phase 1: Basic UI, Express API, DB models
- Phase 2: Camera integration, pose guidance
- Phase 3: Garment overlay with layering logic
- Phase 4: Catalog management, sessions, analytics

## License
Academic use for final-year CS project. Consult store partners for deployment.