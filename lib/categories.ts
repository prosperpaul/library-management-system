import { CLOTHS } from "@/lib/cloth";
import type { Book } from "@/lib/types";

const [tomato, marigold, pink, sky, green, navy, plum, orange, mint] = CLOTHS;

/** The library's sections, in the order they are shown. */
export const CATEGORIES = [
  { name: "Novels", cloth: plum },
  { name: "Motivation", cloth: marigold },
  { name: "Marriage & family", cloth: pink },
  { name: "Life stories", cloth: sky },
  { name: "School books", cloth: green },
  { name: "College & research", cloth: navy },
  { name: "Business & money", cloth: mint },
  { name: "Science & technology", cloth: tomato },
  { name: "History & society", cloth: orange },
  { name: "Health & food", cloth: mint },
  { name: "Travel & tourism", cloth: sky },
  { name: "Games & sport", cloth: tomato },
  { name: "Children's books", cloth: marigold },
  { name: "Poetry & plays", cloth: plum },
  { name: "Faith & religion", cloth: navy },
  { name: "Art & design", cloth: pink },
  { name: "Languages", cloth: orange },
];
const OTHER = { name: "Other", cloth: green };
export const SECTIONS = [...CATEGORIES, OTHER];

/** Must match the audience list in the server's Book model. */
export const AUDIENCES = ["Children", "Teens", "College", "Adults"];

const known = new Set(CATEGORIES.map((c) => c.name));
export const categoryOf = (book: Book) => (book.category && known.has(book.category) ? book.category : OTHER.name);
