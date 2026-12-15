export interface Author { _id: string; name: string; nationality?: string; bio?: string }
export interface Student { _id: string; name: string; studentId: string; email?: string; department?: string }
export interface Attendant { _id: string; name: string; staffId: string; email?: string; shift?: string }
export interface Book {
  _id: string;
  title: string;
  isbn?: string;
  authors?: (Author | string)[];
  publishedYear?: number;
  category?: string;
  audience?: string;
  readUrl?: string;
  status: "IN" | "OUT";
  borrowedBy?: { _id: string; name: string; studentId?: string } | null;
  returnDate?: string | null;
  /** Set for members: this book is on loan to them. */
  mine?: boolean;
}
/** A member's own loans and the library's limits. */
export interface MyLoans { card: string | null; maxLoans: number; loanDays: number; books: Book[] }
/** A sign-in account, as the admin sees it. */
export interface Account { _id: string; name: string; email: string; role: "admin" | "attendant" | "member"; createdAt?: string }
