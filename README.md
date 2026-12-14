# LibraryOS — School Library Management System

A full-stack school library management system built with **Next.js 16**, **React 19**, and **TypeScript** on the frontend, backed by an **Express.js + MongoDB** REST API. Designed to be clean, responsive, and production-ready.

---

## Features

### Core Modules
| Module | Description |
|---|---|
| **Today** | Every book as a spine on a shelf, with gaps for books on loan and arrows to move along it, plus totals and the loans due back next. |
| **Books** | Covers with search by title, author or ISBN, and categories (novels, marriage, school, travel and more), reader ages, and filters for on shelf, on loan and overdue. |
| **Loans** | Issue and return books, grouped by overdue, due soon and due later. |
| **Students** | Register and browse students, with what each one has on loan. |
| **Authors** | Manage authors with nationality and bio. |
| **Attendants** | Manage library staff and their shifts. |

### Authentication & Access Control
- JWT-based authentication (token stored in `localStorage`)
- Optional emailed 6-digit sign-in code, with "don't ask again on this device" for 30 days
- Two roles: **Admin** and **Attendant**
- Admins can add/delete records across all modules
- Attendants have read-only access (Add/Delete buttons are hidden)
- Auth state managed via React Context (`AuthContext`)

### Design
- Bottle green and marigold, with nine book-cloth colours for covers and spines. A title always gets the same colour.
- Light and dark themes share the same accent colours
- Sidebar on desktop, tab bar on phones
- Colours and spacing are CSS variables at the top of `app/globals.css`

### Speed
- Lists are kept in the browser (`lib/cache.ts`), shown at once, then refreshed in the background
- Opening the sign-in page wakes the API if its free host has put it to sleep
- Signing out clears everything that was kept

---

## Tech Stack

**Frontend**
- [Next.js 16](https://nextjs.org/) (App Router)
- React 19 + TypeScript
- Plain CSS (no external UI library)

**Backend** *(separate repository)*
- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication (`jsonwebtoken`)
- bcrypt password hashing

---

## Project Structure

```
library-system-client/
├── app/                  # One folder per page, plus layout.tsx and globals.css
├── components/
│   ├── layout/           # AppShell (sidebar, tab bar) and AuthLayout
│   ├── library/          # Shelf, covers, loan rows, issue and book dialogs
│   └── ui/               # Dialogs, fields, icons, page pieces
├── context/              # Sign-in, theme and toast messages
├── lib/                  # API client, cache, session, book helpers
└── .env.local                 # Environment variables (see below)
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- The backend API running locally or deployed

### Installation

```bash
# Clone the repository
git clone <https://github.com/prosperpaul/library-management-system>
cd library-system-client

# Install dependencies
pnpm install
```

### Environment Variables

Create a `.env.local` file in the root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Replace the URL with your backend's base URL.

### Running Locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
pnpm build
pnpm start
```

---

## API Endpoints Used

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/login` | Login and receive JWT |
| `POST` | `/auth/register` | Create a new account |
| `POST` | `/auth/forgot-password` | Request password reset |
| `POST` | `/auth/reset-password` | Set a new password |
| `GET/POST` | `/books` | List or add books |
| `DELETE` | `/books/:id` | Delete a book |
| `GET/POST` | `/authors` | List or add authors |
| `DELETE` | `/authors/:id` | Delete an author |
| `GET/POST` | `/students` | List or register students |
| `GET/POST` | `/attendants` | List or add attendants |
| `DELETE` | `/attendants/:id` | Remove an attendant |
| `POST` | `/books/:id/borrow` | Issue a book |
| `POST` | `/books/:id/return` | Mark a book as returned |

---

## Roles & Permissions

| Action | Admin | Attendant |
|---|:---:|:---:|
| View all records | ✅ | ✅ |
| Add books / authors / students / attendants | ✅ | ❌ |
| Delete books / authors / attendants | ✅ | ❌ |
| Issue borrow | ✅ | ✅ |
| Mark book returned | ✅ | ✅ |

---

Author **Chiamaka Prosper Nkwazema**