# Airline Voucher Seat Assignment Application

This is a full-stack web application designed for an airline promotional campaign to assign 3 unique, non-repeating seats to voucher winners based on the aircraft type. It includes a beautiful Next.js frontend and a robust Laravel backend API.

## Prerequisites

- **PHP** 8.2+
- **Composer** (latest)
- **Node.js** 20+ (Next.js requires >= 20.9.0)
- **npm** (latest)

## Setup Instructions

### 1. Backend Setup (Laravel)

1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install PHP dependencies:
   ```bash
   composer install
   ```
3. Set up the environment file:
   ```bash
   cp .env.example .env
   ```
   *Note: The `.env` is pre-configured to use SQLite. Ensure `DB_CONNECTION=sqlite` is present.*
4. Generate the application key:
   ```bash
   php artisan key:generate
   ```
5. Run the database migrations (this will create `database/vouchers.db` if it doesn't exist and run the schema migrations):
   ```bash
   touch database/vouchers.db
   php artisan migrate
   ```
6. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   *The backend API will run on `http://127.0.0.1:8000`.*

### 2. Frontend Setup (Next.js)

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The frontend application will run on `http://localhost:3000`.*

## Running the Application

1. Open your web browser and navigate to [http://localhost:3000](http://localhost:3000).
2. Enter the Crew Name, Crew ID, Flight Number, Date, and select an Aircraft Type.
3. Click **Generate Vouchers**.
4. The system will hit the Laravel `/api/check` endpoint. If valid, it will call `/api/generate` to assign and persist 3 random unique seats to the SQLite database.
5. If you attempt to assign vouchers for the same flight number and date, the application will catch the duplicate check and display an error message.

## Features implemented

- **Next.js React Frontend**: Rich, premium UI using Tailwind CSS with glassmorphism and dynamic blob animations.
- **Laravel Backend**: Clean REST API returning JSON Resources.
- **Seat Generation Service**: Dedicated service class (`SeatGeneratorService`) ensuring seat combinations perfectly match the aircraft's physical row/seat layout mapping.
- **Duplicate Prevention**: DB-level composite constraints + API-level `exists` validations.
- **Form Requests**: Strict type and format validation for all incoming API data.
