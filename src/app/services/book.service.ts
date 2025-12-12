import { Injectable } from '@angular/core';
import { Book } from '../models/book.model';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookService {
  private books: Book[] = [];
  private nextId = 1;

  // Reactive update stream for all components
  private booksChanged = new Subject<void>();
  booksChanged$ = this.booksChanged.asObservable();

  constructor() {
    this.loadFromLocalStorage();
    this.initializeSampleBooks();
  }

  getAllBooks(): Book[] {
    return this.books;
  }
  initializeSampleBooks(): void {
  if (this.books.length === 0) {
    this.addBook('The Great Gatsby', 'F. Scott Fitzgerald', 180, 'https://m.media-amazon.com/images/I/71FTb9X6wsL._SL1500_.jpg');
    this.addBook('1984', 'George Orwell', 328, 'https://m.media-amazon.com/images/I/71Nvk0na0VL._SL1500_.jpg');
    this.addBook('To Kill a Mockingbird', 'Harper Lee', 281);
  }
}

  addBook(title: string, author: string, totalPages: number, coverImage?: string): Book {
    const newBook: Book = {
      id: this.nextId++,
      title,
      author,
      totalPages,
      currentPage: 0,
      status: 'want-to-read',
      rating: undefined,
      coverImage
    };

    this.books.push(newBook);
    this.booksChanged.next();
    this.saveToLocalStorage();
    return newBook;
  }

  updateProgress(bookId: number, currentPage: number): void {
    const book = this.books.find(b => b.id === bookId);
    if (book) {
      book.currentPage = Math.min(currentPage, book.totalPages);

      if (book.currentPage === 0) book.status = 'want-to-read';
      else if (book.currentPage === book.totalPages) book.status = 'completed';
      else book.status = 'reading';

      this.saveToLocalStorage();
    }
  }

  markAsCompleted(bookId: number): void {
    const book = this.books.find(b => b.id === bookId);
    if (book) {
      book.currentPage = book.totalPages;
      book.status = 'completed';
      this.saveToLocalStorage();
    }
  }

  deleteBook(bookId: number): void {
    this.books = this.books.filter(b => b.id !== bookId);
    this.saveToLocalStorage();
  }

  updateStatus(bookId: number, status: 'want-to-read' | 'reading' | 'completed'): void {
    const book = this.books.find(b => b.id === bookId);
    if (book) {
      book.status = status;

      if (status === 'completed') book.currentPage = book.totalPages;
      else if (status === 'want-to-read') book.currentPage = 0;

      this.saveToLocalStorage();
    }
  }

  updateRating(bookId: number, rating: number): void {
    const book = this.books.find(b => b.id === bookId);
    if (book) {
      book.rating = rating;
      this.saveToLocalStorage();
    }
  }

  getStatistics() {
    const totalBooks = this.books.length;
    const completedBooks = this.books.filter(b => b.status === 'completed').length;
    const readingBooks = this.books.filter(b => b.status === 'reading').length;
    const wantToReadBooks = this.books.filter(b => b.status === 'want-to-read').length;

    const totalPagesRead = this.books.reduce((sum, b) => sum + b.currentPage, 0);
    const totalPages = this.books.reduce((sum, b) => sum + b.totalPages, 0);

    const progressPercentage = totalPages > 0
      ? Math.round((totalPagesRead / totalPages) * 100)
      : 0;

    return {
      totalBooks,
      completedBooks,
      readingBooks,
      wantToReadBooks,
      totalPagesRead,
      totalPages,
      progressPercentage
    };
  }

  private saveToLocalStorage(): void {
    localStorage.setItem('bookTracker_books', JSON.stringify(this.books));
    localStorage.setItem('bookTracker_nextId', this.nextId.toString());

    // Notify all listeners
    this.booksChanged.next();
  }

  private loadFromLocalStorage(): void {
    const savedBooks = localStorage.getItem('bookTracker_books');
    const savedNextId = localStorage.getItem('bookTracker_nextId');

    if (savedBooks) this.books = JSON.parse(savedBooks);
    if (savedNextId) this.nextId = parseInt(savedNextId, 10);
  }

  importFromGoogleBooks(googleBook: any): Book {
    const info = googleBook.volumeInfo || {};

    const newBook: Book = {
      id: this.nextId++,
      title: info.title || 'Unknown Title',
      author: info.authors?.join(', ') || 'Unknown Author',
      totalPages: info.pageCount || 300,
      currentPage: 0,
      status: 'want-to-read',
      rating: info.averageRating || undefined,
      coverImage: info.imageLinks?.thumbnail
    };

    this.books.push(newBook);
    this.saveToLocalStorage();
    return newBook;
  }
}
