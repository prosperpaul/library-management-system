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
| **Accounts** | Admin only: everyone who has joined, and their role. Make a member staff here. |

### Open library
- Anyone can join from **Join the library**. They become a **member** with a library card number.
- Members borrow books off the shelf themselves and return them from **Today**: up to 3 books, 14 days each, and no new loans while one is overdue (limits set on the backend).
- Members see whether a book is out and when it is due back, never who has it.

### Authentication & Access Control
- JWT-based authentication (token stored in `localStorage`)
- Optional emailed 6-digit sign-in code, with "don't ask again on this device" for 30 days
- Three roles: **Admin**, **Attendant** (staff) and **Member**
- Members see Today, Books and Authors only; staff pages send them back to Today
- The app re-checks the role with `GET /auth/me`, so a role change shows without signing out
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
| `POST` | `/auth/register` | Join as a member |
| `GET` | `/auth/me` | Current account and role |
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
| `GET` | `/books/mine` | A member's loans and the limits |
| `POST` | `/books/:id/borrow-self` | A member borrows a book |
| `POST` | `/books/:id/return-self` | A member returns their book |
| `GET` | `/users` | Admin: all accounts |
| `PATCH` | `/users/:id/role` | Admin: change a role |

---

## Roles & Permissions

| Action | Admin | Attendant | Member |
|---|:---:|:---:|:---:|
| Browse books and authors, read online | ✅ | ✅ | ✅ |
| Borrow and return books for themselves | ✅ | ✅ | ✅ (with limits) |
| See who has a book, students, attendants | ✅ | ✅ | ❌ |
| Issue a book to anyone, mark returned | ✅ | ✅ | ❌ |
| Add books / students / attendants | ✅ | ❌ | ❌ |
| Delete books / authors / attendants | ✅ | ❌ | ❌ |
| Change account roles | ✅ | ❌ | ❌ |

---

Author **Chiamaka Prosper Nkwazema**