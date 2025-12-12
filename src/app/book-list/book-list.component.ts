import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Book } from '../models/book.model';
import { BookService } from '../services/book.service';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, FormsModule],  // ← This is critical!
  templateUrl: './book-list.component.html',
  styleUrls: ['./book-list.component.css']
})
export class BookListComponent implements OnInit, OnDestroy {
  books: Book[] = [];
  stats: any;
  private sub!: Subscription;

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.loadBooks();
    this.sub = this.bookService.booksChanged$.subscribe(() => {
      this.loadBooks();
    });
  }

  loadBooks() {
    this.books = this.bookService.getAllBooks();
    this.stats = this.bookService.getStatistics();
  }

  updateProgress(bookId: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const currentPage = parseInt(input.value, 10);
    
    if (!isNaN(currentPage)) {
      this.bookService.updateProgress(bookId, currentPage);
    }
  }

  deleteBook(bookId: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.deleteBook(bookId);
    }
  }

  getStatusText(status: string): string {
    switch(status) {
      case 'want-to-read': return 'Want to Read';
      case 'reading': return 'Currently Reading';
      case 'completed': return 'Completed';
      default: return status;
    }
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}