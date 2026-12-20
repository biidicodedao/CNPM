const bookRepository = require("../repositories/book.repository");

function createBadRequestError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function parsePositiveInt(value, fieldName) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) {
    throw createBadRequestError(`${fieldName} phải là số nguyên dương`);
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw createBadRequestError(`${fieldName} phải lớn hơn 0`);
  }
  return parsed;
}

function parseNonNegativeFloat(value, fieldName) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const parsed = Number(String(value).trim());
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw createBadRequestError(`${fieldName} phải là số không âm`);
  }
  return parsed;
}

async function searchBooks(query = {}) {
  const keyword = typeof query.q === "string" ? query.q.trim() : "";

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 50);
  const offset = (page - 1) * limit;

  const categoryId = parsePositiveInt(query.category, "category");
  const authorId = parsePositiveInt(query.author, "author");
  const minPrice = parseNonNegativeFloat(query.minPrice, "minPrice");
  const maxPrice = parseNonNegativeFloat(query.maxPrice, "maxPrice");

  const result = await bookRepository.searchBooks({
    keyword,
    categoryId,
    authorId,
    minPrice,
    maxPrice,
    sortBy: query.sort || null,
    limit,
    offset,
  });

  return {
    keyword,
    page,
    limit,
    total: result.total,
    totalPages: Math.ceil(result.total / limit),
    books: result.books,
  };
}

async function getCategories() {
  return await bookRepository.getCategories();
}

async function getAuthors() {
  return await bookRepository.getAuthors();
}

module.exports = { searchBooks, getCategories, getAuthors };
