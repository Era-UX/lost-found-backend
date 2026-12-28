import { createError } from '../utils/createError.js';

const MAX_RESULTS = 5;
const TIMEOUT_MS = 8000;

async function fetchBooks(query) {
  const url = new URL(process.env.BOOKS_API_URL);
  url.searchParams.set('q', query);
  url.searchParams.set('fields', 'title,author_name,first_publish_year');
  url.searchParams.set('limit', MAX_RESULTS);

  // The request also fails if the API does not answer in time
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Open Library answered with status ${response.status}`);
  const data = await response.json();
  return data.docs;
}

// Helps to describe a found book: finds its full title, author and year in Open Library
export async function searchBooks(query) {
  if (typeof query !== 'string' || query.trim() === '') {
    throw createError(400, 'Query parameter "query" is required');
  }

  let books;
  try {
    books = await fetchBooks(query.trim());
  } catch (err) {
    throw createError(502, 'The book service is unavailable. Please try again later.', err);
  }
  if (books.length === 0) {
    throw createError(404, `No books found for "${query.trim()}"`);
  }

  // Only the fields our page needs
  return books.map((book) => ({
    title: book.title,
    author: book.author_name?.join(', ') ?? 'Unknown author',
    year: book.first_publish_year ?? null,
  }));
}
