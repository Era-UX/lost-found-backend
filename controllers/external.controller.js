import * as externalService from '../services/external.service.js';

export async function getBooks(req, res) {
  const books = await externalService.searchBooks(req.query.query);
  res.status(200).json(books);
}
