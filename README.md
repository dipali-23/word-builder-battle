# Word Builder Battle ✏️⚡

A real-time, highly interactive multiplayer vocabulary battleground built using **React, Node.js, Express, Socket.IO, Tailwind CSS, PostgreSQL, and Prisma ORM**.

Players register accounts, log in, create or join competitive game rooms, and race against the clock to build valid English words of 3 or more letters from a randomly generated pool of letters. The application features user authentication, persistent match histories, global leaderboards, detailed profile analytics, and robust mid-game session recovery.

---

## ✨ Features

* **Real-time Gameplay**: Powered by Socket.IO for highly synchronized live scores, lobby coordination, and game timers.
* **Secure User Authentication**: Custom JWT-based user authentication, password hashing with `bcryptjs`, rates-limiting against brute force, and Zod input validators.
* **Persistent Database Storage**: Fully integrated PostgreSQL database managed via Prisma ORM to record user stats, match histories, and player submissions.
* **Global Leaderboards**: Live leaderboard viewable directly in the client, allowing players to filter rankings by **Total Wins**, **High Score**, or **Total Points**.
* **Detailed Match History**: Keep track of previous matches, view participating players' scores, and review the exact words submitted by each player.
* **Automatic Session Recovery & Grace Period**: Players who experience transient connection loss or accidentally refresh their browser are automatically reconnected to their active match within 45 seconds with all scores and states fully preserved.
* **Auto-Host Promotion**: Safe handling of empty lobby or room states. If a room host disconnects, host privileges are automatically promoted to another active player.

---

## 🛠️ Technology Stack

* **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Socket.IO Client.
* **Backend**: Node.js, Express, Socket.IO Server, Zod, Express Rate Limit.
* **Database**: PostgreSQL database client configured via Prisma ORM.

---

## 📂 REST API Endpoints

All statistics and match endpoints require a valid JWT token in the `Authorization: Bearer <TOKEN>` header.

### Authentication Endpoints
* `POST /api/auth/register` - Registers a new player profile and auto-authenticates the user.
* `POST /api/auth/login` - Validates credentials and returns a secure JWT access token.
* `GET /api/auth/me` - Verifies session integrity and returns current user details and cached stats.

### Game Statistics Endpoints
* `GET /api/game/profile` - Retrieves complete player statistics (games played, total wins, high score, average score, and longest word).
* `GET /api/game/leaderboard?sortBy=wins` - Returns top-performing players (supports sorting by `wins`, `highestScore`, or `totalPoints`).
* `GET /api/game/matches` - Returns a list of all historical matches the logged-in user participated in.
* `GET /api/game/match/:id` - Fetches detailed scorecards, winners, and precise word logs for a specific match.

---

## ⚙️ How to Setup & Run Locally

### 1. Prerequisites
* **Node.js** (v18 or higher)
* **PostgreSQL** running locally or a remote connection string

### 2. Configure Environment Variables
Navigate to the `server/` directory, copy the `.env.example` file to `.env`, and update it with your configuration parameters:
```env
PORT=5001
DATABASE_URL="postgresql://username:password@localhost:5432/word_builder_battle?schema=public"
JWT_SECRET="your-secure-secret-key-12345"
```

### 3. Initialize the Database Schema & Seed Data
Inside the `server/` folder, run migrations and database seeding to populate your PostgreSQL instance:
```bash
cd server

# 1. Run migrations to create database tables
npx prisma migrate dev --name init

# 2. Run seed script to load initial demo users and stats
npx prisma db seed
```

### 4. Run the Application

#### Start the Backend Server:
```bash
# In the server/ directory
npm start
```
The server will start listening on **`http://localhost:5001`**.

#### Start the Frontend Client:
In a **separate terminal tab or window**, run the client development server:
```bash
cd client
npm install
npm run dev
```
The client dashboard will launch on **`http://localhost:5173`**.

---

## 🕹️ Game Rules & Scoring System

1. **Available Letters**: At the start of a match, the server generates a random pool of **6 letters** containing a guaranteed balance of vowels and consonants.
2. **Word Formulation**: Players form English words from the shared letter pool. A single letter can only be used as many times as it appears in the pool.
3. **Word Validation**: Submissions must be at least **3 letters** long, exist in the system dictionary (34,000+ words), and cannot be repeated by the same player.
4. **Authoritative Countdown**: Matches run for **60 seconds** under authoritative server control.
5. **Scoring Breakdown**:
   * **3-Letter Word**: 10 points
   * **4-Letter Word**: 20 points
   * **5-Letter Word**: 30 points
   * **6+ Letter Word**: 50 points
