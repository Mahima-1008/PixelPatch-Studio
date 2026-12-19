# PixelPatch Studio

An OCR-assisted image text correction workspace built with React, Tesseract.js, HTML Canvas, Express.js, and MongoDB.

## 1. Project Overview

PixelPatch Studio lets users upload images, detect text regions in the browser using Tesseract.js, inspect and correct OCR results, remove original text via background reconstruction or a manual brush, render replacement typography onto a non-destructive HTML Canvas, export full-resolution PNGs, and persist editable project sessions in MongoDB.

> **Prototype Scope Notice:** This application is a single-user development prototype without authentication or multi-tenant access control.

## 2. Key Features

- **Dashboard & Project History:** Real-time MongoDB project list, usage statistics, inline rename, delete with asset cleanup, loading skeletons, and empty/error states.
- **Image Upload:** Drag-and-drop and file-picker support for JPG, JPEG, PNG, and WebP (up to 10 MB) with MIME/extension validation.
- **Browser-Side OCR (Tesseract.js):** Reusable worker lifecycle, real progress reporting, word-level bounding boxes, confidence scores, optional grayscale/contrast preprocessing, and stale-job cancellation.
- **Interactive Bounding Boxes:** Normalized `[0..1]` SVG overlay aligned across viewport resizing and zoom (`25%–200%`), with clickable selection and drag-to-reposition support.
- **Background Cleanup & Text Replacement:** Solid border-median fill, inverse-distance edge blending with configurable padding, manual cleanup brush, browser-safe fonts, heuristic font/color starter, full typography controls, and structured 50-step Undo/Redo.
- **Comparison & Full-Resolution Export:** `Edited` / `Original` / `Split` comparison modes and full-resolution PNG export via `canvas.toBlob` persisted to `/uploads/exports/`.
- **Debounced Autosave:** 1.5s debounced persistence with sequence-numbered conflict protection and manual Save.

## 3. Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide React, Tesseract.js v7
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Multer, Helmet, CORS
- **Testing:** Vitest, React Testing Library, `jsdom`, `node:test`, Supertest

## 4. Architecture Overview

### System & Frontend Architecture

```mermaid
flowchart LR
  User["User Browser"] --> Router["React Router (/, /editor/:id, /about)"]
  Router --> Dash["DashboardPage (Stats & Project History)"]
  Router --> Editor["EditorPage (Toolbar, Left/Right Panels, Canvas)"]
  Editor --> Hooks["Hooks (useImageUpload, useOCR, useEditorHistory, useProjectAutosave)"]
  Hooks --> Tesseract["Tesseract.js Worker (Browser OCR)"]
  Hooks --> Canvas["3-Stage HTML Canvas Renderer"]
  Hooks -->|"Axios (VITE_API_URL)"| ExpressAPI["Express.js API (:5050)"]
```

### Backend Architecture

```mermaid
flowchart TD
  Req["Incoming HTTP Request"] --> Sec["Helmet + CORS + JSON Limit (5mb)"]
  Sec --> Routes["Express Routes (/api/health, /api/uploads, /api/projects)"]
  Routes --> Multer["Multer Upload Middleware (10 MB, MIME & Ext Check)"]
  Routes --> Ctrl["Controllers (health, upload, project)"]
  Ctrl --> Svc["projectService (ObjectId Validation & Asset Cleanup)"]
  Svc --> DB["MongoDB via Mongoose (Project Model)"]
  Multer --> Disk["Disk Storage (/uploads/originals, /uploads/exports)"]
```

## 5. Folder Structure

```text
PixelPatch-Studio/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   └── editor/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   └── utils/
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
└── README.md
```

## 6. OCR Workflow

```mermaid
flowchart LR
  U["Upload Image (JPG/PNG/WebP)"] --> Opt{"Contrast Enhance?"}
  Opt -->|Yes| Pre["Offscreen Grayscale + Contrast Canvas"]
  Opt -->|No| OrigUrl["Original Image URL"]
  Pre --> Worker["Tesseract.js Worker (eng)"]
  OrigUrl --> Worker
  Worker --> Norm["Normalize Word BBoxes to [0..1]"]
  Norm --> Overlay["SVG BoundingBoxOverlay + DetectedTextList"]
```

1. Upload an image (`JPG`, `JPEG`, `PNG`, `WebP` ≤ 10 MB); the original is stored on disk via `/api/uploads/original` and a `Project` document is created.
2. Click **Detect Text** to initialize/reuse the browser-side Tesseract.js worker (`eng`).
3. Optional grayscale + contrast preprocessing runs on an offscreen canvas without mutating the original image.
4. Extracted word bounding boxes are normalized to `[0..1]` relative to natural image dimensions and rendered in `BoundingBoxOverlay`.

## 7. Image Editing Workflow

```mermaid
flowchart TD
  Orig["Stage A: Untouched Original Image"] --> Work["Stage B: Working Image (Solid/Blend Cleanup + Manual Brush)"]
  Work --> Final["Stage C: Final Preview (Wrapped, Styled Replacement Text)"]
  Final --> Export["Full-Resolution PNG Export (canvas.toBlob)"]
```

All edits are stored as structured JSON (`regionEdits`, `cleanupStrokes`) in `useEditorHistory` and re-rendered reproducibly from the untouched original image.

## 8. Backend & Project Persistence Workflow

```mermaid
sequenceDiagram
  participant UI as React Editor
  participant API as Express API
  participant Disk as /uploads
  participant DB as MongoDB

  UI->>API: POST /api/uploads/original (image)
  API->>Disk: Save UUID image in /originals
  API-->>UI: { url }
  UI->>API: POST /api/projects (metadata + originalImageUrl)
  API->>DB: Insert Project
  API-->>UI: { _id }
  Note over UI,DB: Edits trigger 1.5s debounced PUT /api/projects/:id
  UI->>API: POST /api/projects/:id/export (PNG blob)
  API->>Disk: Save UUID PNG in /exports
  API->>DB: Update exportedImageUrl & status="exported"
```

- `server/src/app.js`: Configures `helmet` (with `crossOriginResourcePolicy: 'cross-origin'`), `cors`, JSON body limits (`5mb`), static `/uploads` serving, and `/api` routes.
- `server/src/middleware/uploadMiddleware.js`: Enforces 10 MB limit, MIME + extension allowlist, and UUID filenames in `uploads/originals` and `uploads/exports`.
- `server/src/services/projectService.js`: Validates MongoDB ObjectIds, performs partial updates, and safely unlinks disk assets inside `uploads/` when a project is deleted.

## 9. MongoDB Schema Overview

`Project` (`server/src/models/Project.js`):
- `name`: String (trimmed, max 120 chars)
- `originalImageUrl`: String (relative `/uploads/originals/...` path)
- `exportedImageUrl`: String | null (relative `/uploads/exports/...` path)
- `imageWidth`, `imageHeight`: Number
- `status`: `'draft' | 'ocr_completed' | 'edited' | 'exported'`
- `ocrResults`: Array of `{ id, originalText, correctedText, confidence, lineText, isEdited, bbox }`
- `editState`: `{ regionEdits: Map, cleanupStrokes: Array }`
- `createdAt`, `updatedAt`: Mongoose timestamps (indexed on `updatedAt: -1`)

## 10. API Endpoint Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API and MongoDB connection status |
| `POST` | `/api/uploads/original` | Upload original image (`multipart/form-data`, field `image`) |
| `POST` | `/api/uploads/export` | Upload exported PNG (`multipart/form-data`, field `image`) |
| `POST` | `/api/projects` | Create a new project |
| `GET` | `/api/projects` | List projects sorted by `updatedAt` descending |
| `GET` | `/api/projects/:id` | Retrieve complete project state |
| `PUT` | `/api/projects/:id` | Update project metadata, `ocrResults`, and `editState` |
| `DELETE` | `/api/projects/:id` | Delete project and clean up associated disk assets |
| `POST` | `/api/projects/:id/export` | Upload exported PNG and update `exportedImageUrl` & `status` |

## 11. Installation Instructions

```bash
# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

## 12. Environment Configuration

- Copy `server/.env.example` to `server/.env` if customizing settings:
  - `PORT=5050` (port `5000` is avoided by default due to macOS AirPlay Receiver)
  - `MONGODB_URI=mongodb://127.0.0.1:27017/pixelpatch_studio`
  - `CLIENT_URL=http://localhost:5173`
  - `MAX_UPLOAD_SIZE_MB=10`
- Copy `client/.env.example` to `client/.env` if customizing API URL:
  - `VITE_API_URL=http://localhost:5050/api`

## 13. Running the Application & Tests

```bash
# Start MongoDB (macOS Homebrew)
brew services start mongodb-community

# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev

# Run Automated Tests
cd server && npm test
cd client && npm test
```

## 14. Known Limitations

- **Complex Backgrounds:** Solid fill and edge-weighted blending work best on uniform backgrounds or smooth gradients; textured/photographic areas require the manual cleanup brush.
- **Font Matching:** `suggestFontSettings` is a rule-based heuristic (geometry + contrast sampling), not a trained font-recognition model.
- **Single-User Prototype:** No user authentication or authorization is implemented.
- **First-Time OCR:** Tesseract.js downloads `eng` language data from CDN on first run before browser caching.

## 15. Live Demonstration Checklist

1. **Open dashboard** at `http://localhost:5173`.
2. **Create project** by clicking **New Project** (navigates to `/editor`).
3. **Upload image** (JPG, JPEG, PNG, or WebP up to 10 MB) and verify the URL updates to `/editor/:projectId`.
4. **Detect text** by clicking **Detect Text** in the left panel.
5. **Select a detected region** on the canvas bounding-box overlay or in **Detected Text**.
6. **Replace the text** in **Text Replacement** and enable background cleanup (`Solid Fill` or `Local Interpolation`).
7. **Adjust typography** (font family, size, weight, color, alignment, spacing, rotation, or drag to reposition).
8. **Preview the result** using **Edited**, **Original**, or **Split** comparison mode.
9. **Export PNG** via **Export PNG** to download the full-resolution image and persist the export asset.
10. **Save project** (or confirm the **Saved** autosave indicator).
11. **Refresh browser** (`Cmd+R` / `F5`) and confirm the canvas and controls restore automatically.
12. **Reopen project** from the **Dashboard** project history card to verify end-to-end persistence.

## 16. Future Improvements

- User authentication and per-user project isolation
- Multi-language OCR selector with lazy language pack loading
- Additional export formats (JPG, WebP) and batch project export
- Inpainting / texture-aware background reconstruction
