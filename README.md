# Daily Task Scheduler

A full-stack Eisenhower Matrix task scheduler with account-based task storage.

## Stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Axios

## Requirements
- Node.js 20+
- MongoDB Atlas account or local MongoDB

## Setup
1. Extract the ZIP.
2. Open the project folder in a terminal.
3. Install all dependencies:
   ```bash
   npm run install:all
   ```
4. Create `server/.env` using `server/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=replace_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   ```
5. Start both apps:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173

## Features
- Register, log in and log out
- Four Eisenhower Matrix quadrants
- Add, edit, delete, complete and move tasks
- Tasks persist in MongoDB per account
- Unfinished tasks remain after the date changes and after login
- Daily completion stats based on task completion date
- Dark/light theme preference saved in the browser
- Responsive layout

## Notes
- The app does not automatically delete or reset tasks.
- Daily progress counts tasks completed on the current local date.
- Never commit `server/.env` or share your JWT secret.
- For production, use HTTPS and configure a strong unique JWT secret.
