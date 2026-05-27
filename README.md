# Word Builder Battle ✏️⚡ (Phase 2 - Persistent Edition)

A real-time multiplayer word battle game built with **React, Node.js, Express, Socket.IO, Tailwind CSS, PostgreSQL, and Prisma ORM**.

Players register accounts, log in, create or join battle rooms, and compete to build valid English words of 3+ letters. Phase 2 introduces secure user authentication, persistent match history tracking, global player leaderboards, personal profile statistics, and seamless in-game session reconnection.

---

## 📂 REST API Endpoints

All endpoints under `/api/game` are protected by JWT tokens.

* **`POST /api/auth/register`**: Registers a new user. Enforces Zod validations and rate-limiting.
* **`POST /api/auth/login`**: Authenticates users and returns a JWT token. Protected against brute force.
* **`GET /api/auth/me`**: Fetches the logged-in user profile and aggregates stats.
* **`GET /api/game/profile`**: Returns detailed statistics (wins, average score, high score, win rates, longest word).
* **`GET /api/game/leaderboard?sortBy=wins`**: Returns global leaderboards sorted by `wins`, `highestScore`, or `totalPoints`.
* **`GET /api/game/matches`**: Returns the participating player's historical matches.
* **`GET /api/game/match/:id`**: Returns individual match details including detailed word submission listings.

---

## ⚙️ How to Setup & Run Locally

### 1. Prerequisites
* **Node.js** (v18+)
* **PostgreSQL** running locally or remotely

### 2. Configure Environment Variables
Navigate to the `server/` directory. Copy `.env.example` to `.env`:
```bash
cp server/.env.example server/.env
```
Open `server/.env` and update your database connection string and secret key:
```env
PORT=5001
DATABASE_URL="postgresql://username:password@localhost:5432/word_builder_battle?schema=public"
JWT_SECRET="your-secure-secret-key"
```

### 3. Initialize the Database & Prisma ORM
Run the following commands inside the `server/` folder to run migrations and seed sample database statistics:
```bash
cd server

# 1. Run migrations to create PostgreSQL tables
npx prisma migrate dev --name init

# 2. Run seed script to load test users and scoreboard profiles
npx prisma db seed
```

### 4. Start the Backend Server
```bash
# In the server/ directory
npm start
```
The server will start and listen on **`http://localhost:5001`**.

### 5. Start the Frontend Client
In a **new terminal tab**, navigate to the `client/` folder:
```bash
cd client
npm install
npm run dev
```
The frontend dev server will launch on **`http://localhost:5173`**.

---

## 🧪 Phase 2 Verification Flows

1. **Robust Account Creation**: Try registering an account. Enter an invalid email or a password under 6 characters. Verify that Zod errors are displayed cleanly.
2. **Avatar Color Customization**: Pick a custom avatar theme color during registration. Verify that this theme persists in your navbar and leaderboard tables.
3. **Leaderboard Sorts**: Click the **Wins**, **Highest Score**, and **Total Points** tabs. Verify that the table updates instantly.
4. **Session Reconnection mid-game**:
   - Start a battle with two players.
   - Refresh the page for Player B mid-game.
   - Verify that Player B is instantly reconnected to the active game room with their existing score, valid words list, and synchronized timer intact.
5. **Auto Host Transfer**:
   - While in the Lobby or game, close the Host's window.
   - Verify the second player is promoted to **Host** within 45 seconds once the server's disconnect grace period expires.
