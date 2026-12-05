# AR CAPTURES

A responsive photography studio website, private event-gallery platform, and studio admin workspace. The guest face-search flow uses real FaceNet512 embeddings from DeepFace; it is not a simulated recognition UI.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer
- Python 3.10–3.12 for the face-recognition service (DeepFace/TensorFlow do not currently target every Python release)

## First-time setup

1. Copy `.env.example` to `.env`. Set a long, unique `JWT_SECRET`, a PostgreSQL `DATABASE_URL`, and a strong `ADMIN_PASSWORD` (at least 12 characters). The local photo store defaults to `server/storage`.
2. Create the database named in `DATABASE_URL`, then run `npm install` and `npm --prefix client install`, `npm --prefix server install`.
3. Initialize the schema and create the only studio-admin account:

   ```sh
   npm run db:setup
   npm run admin:create
   ```

   There is no public admin-registration endpoint. Run the admin command again to rotate the configured password.
4. Create a Python 3.10–3.12 environment (use Linux/WSL2 for TensorFlow if running on Windows), install `face-service/requirements.txt`, and start the recognition service:

   ```sh
   python -m pip install -r face-service/requirements.txt
   python -m uvicorn app:app --app-dir face-service --host 127.0.0.1 --port 8000
   ```

   The initial DeepFace model load downloads model weights. Keep this service private to the application host; do not expose it directly to the internet.
5. Start the app with `npm run dev`. The public studio site is at `http://localhost:5173`, the studio sign-in is at `/studio`, and the API health check is at `http://localhost:4000/api/health`.

The client production bundle is built with `npm run build`. To serve it from Express, set `NODE_ENV=production` and run `npm start` after building.

## Features

- Responsive luxury-themed studio website, portfolio, services, testimonials, contact form, and event-code lookup.
- JWT-protected studio workspace, bcrypt password hashes, event CRUD/status, QR creation/printing, enquiry list, dashboard counts, and bulk image uploads.
- PostgreSQL-backed event metadata and face embeddings. Original images and optimized thumbnails are kept under the server's private local storage directory, not served as public static files.
- Active events expose a guest page. A guest must choose a selfie and consent before it is sent in memory to DeepFace. Search results use a configurable cosine-similarity threshold (`FACE_MATCH_THRESHOLD`, default `0.72`) and receive a one-hour, photo-scoped gallery token. Selfies are not persisted.
- Image downloads are served only for photo IDs included in a valid gallery token. Bulk downloads create a ZIP and download activity is counted.

## Operational notes

- Face search requires the Python service. Uploads are indexed with real detected-face embeddings and report per-image failures when the service is offline or no face is detected; images without an embedding are not published as successful uploads. Because event-photo embeddings are generated at upload time, obtain the required participant permissions before enabling face search for an event; the guest consent screen separately governs processing of each search selfie.
- `FACE_MATCH_THRESHOLD` accepts a number from 0 to 1. Increase it to make matching more selective. Validate an appropriate operating point on representative studio images before enabling guest searches for production events.
- Local-disk image storage is suitable for a single-host deployment. For horizontally scaled production, move original and thumbnail storage to a private object store with short-lived signed URLs and use managed PostgreSQL backups.
- Face embeddings are retained with their photographs so future searches work; deleting an event cascades its photos, thumbnails, and embeddings. Guest selfies are temporary. Configure encrypted disks, access controls, retention, backups, and customer consent notices to meet your local privacy requirements.
- A QR code points only to an event's public guest URL. Paused events are unavailable to guests. QR codes do not carry admin credentials or tokens.
- Homepage portfolio imagery is sourced from Unsplash for visual preview only. The sample testimonial is explicitly marked and must be replaced with client-approved copy; replace preview imagery and review text before publishing the studio as a real portfolio.
