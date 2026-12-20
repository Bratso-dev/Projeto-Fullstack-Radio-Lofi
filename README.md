# Lofi Radio

A web-based lo-fi music radio with themed stations, continuous playback, and a visual interface inspired by different musical atmospheres.

The project is a full-stack application composed of a React/Vite frontend, a Laravel API, and a PostgreSQL database. Tracks are loaded by station and played directly in the browser, with automatic progression to the next track.

## Features

* Selection between different lo-fi themed stations:

  * Lo-Fi Chill & 8-Bit
  * Vaporwave Nostalgia
  * Lo-Fi Bossa & Brasil
  * Midnight R&B
* Play, pause, next track, and previous track controls.
* Volume control and mute option.
* Automatic queue progression when a track finishes or fails to load.
* Display of the current station, track, and artist.
* Track listing by station.
* Favorites stored locally in the browser.
* Station-specific background images and visual identity.
* API health check endpoint.

## Technologies

### Frontend

* React 19
* TypeScript
* Vite
* Tailwind CSS
* Axios
* Lucide React

### Backend

* PHP 8.2+
* Laravel 12
* Laravel Sanctum
* Eloquent ORM
* PHPUnit

### Infrastructure

* PostgreSQL 16
* Nginx
* Docker and Docker Compose

## Project Structure

```text
.
├── backend/       # Laravel API, models, migrations, and seeders
├── frontend/      # React/Vite application
├── nginx/         # Nginx server configuration
└── docker-compose.yml
```

## Prerequisites

To run with Docker:

* Docker Desktop with Docker Compose
* Git

To run manually, in addition to Git:

* PHP 8.2 or higher
* Composer
* Node.js 20 or higher
* PostgreSQL 16 or higher

## Running with Docker

1. Clone the repository and enter the project directory:

```bash
git clone https://github.com/caiodjss/Projeto-Fullstack-Radio-Lofi.git
cd Projeto-Fullstack-Radio-Lofi
```

2. Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

On Windows PowerShell, use:

```powershell
Copy-Item backend/.env.example backend/.env
```

3. Start the containers:

```bash
docker compose up --build -d
```

4. Install the dependencies, generate the application key, and configure the database:

```bash
docker compose exec backend composer install
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
```

Stations and tracks are no longer created by a seeder. In production, the backend runs `radio:sync-r2` during startup and synchronizes the existing files under the `audios/` prefix in Cloudflare R2.

5. Open the frontend at http://localhost:5173.

The API will be available at http://localhost:8000. The initial station, artist, and track data is inserted by `RadioSeeder`.

To stop the containers:

```bash
docker compose down
```

To also remove the PostgreSQL volume and start with an empty database:

```bash
docker compose down -v
```

## API Configuration

The music synchronizer runs when the backend starts and is also scheduled to run every ten minutes. For the scheduler to work on Railway, create a Cron service pointing to:

```bash
php artisan schedule:run
```

Configure it to run every minute. Laravel will determine when `radio:sync-r2` should run. The sync process does not interrupt the backend if R2 is temporarily unavailable.

The frontend uses `http://localhost:8000/api` as its default API URL. To change this URL, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:8000/api
```

When running the application on another domain or port, update this value before starting Vite.

On Railway, configure `EXPO_PUBLIC_API_URL` (or the legacy `VITE_API_URL`) as a build variable for the frontend service, for example:

```env
EXPO_PUBLIC_API_URL=https://your-backend.up.railway.app/api
```

For the backend service, configure at least:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-backend.up.railway.app
APP_KEY=base64:...
DB_CONNECTION=pgsql
DB_HOST=...
DB_PORT=5432
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...
FILESYSTEM_DISK=r2
CLOUDFLARE_R2_ACCESS_KEY_ID=...
CLOUDFLARE_R2_SECRET_ACCESS_KEY=...
CLOUDFLARE_R2_BUCKET=lofi-radio-assets
CLOUDFLARE_R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
CLOUDFLARE_R2_URL=https://<public-domain-r2>
CORS_ALLOWED_ORIGINS=https://your-frontend.up.railway.app
```

`CLOUDFLARE_R2_ENDPOINT` must contain only the `.r2.cloudflarestorage.com` domain, without the bucket name at the end. The bucket is configured separately through `CLOUDFLARE_R2_BUCKET`.

R2 credentials must be regenerated if they have been exposed in any commit or log. Never commit them to the repository.

## Public Endpoints

| Method | Endpoint                           | Description                                   |
| ------ | ---------------------------------- | --------------------------------------------- |
| `GET`  | `/api/health`                      | Checks whether the API is online              |
| `GET`  | `/api/stations`                    | Lists active stations with tracks and artists |
| `GET`  | `/api/stations/{slug}`             | Returns an active station by slug             |
| `GET`  | `/api/tracks`                      | Lists active tracks                           |
| `GET`  | `/api/tracks?station_id={id}`      | Filters tracks by station                     |
| `GET`  | `/api/stations/{slug}/now-playing` | Returns the current track and radio offset    |

Example:

```bash
curl http://localhost:8000/api/health
```

## Running Without Docker

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Configure the credentials for a local PostgreSQL instance in `backend/.env`, for example:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=lofi_radio_db
DB_USERNAME=postgres
DB_PASSWORD=root
```

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:5173.

## Useful Scripts

### Frontend

```bash
npm run dev       # starts the development server
npm run build     # generates the production build
npm run lint      # runs ESLint
npm run preview   # previews the production build
```

### Backend

```bash
php artisan test  # runs the tests
php artisan migrate
php artisan db:seed
```

## Media

Production audio files and background images are stored in Cloudflare R2. The synchronizer looks for MP3 files under the `audios/` prefix and background images under the `backgrounds/` prefix.

## Contributing

1. Create a branch for your changes.
2. Make the necessary changes and add tests when appropriate.
3. Run the frontend lint and backend tests.
4. Open a pull request describing the changes.
