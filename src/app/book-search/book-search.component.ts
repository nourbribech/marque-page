import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { GoogleBooksService, BookVolume } from '../services/google-books.service';

@Component({
  selector: 'app-book-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './book-search.component.html',
  styleUrls: ['./book-search.component.css']
})
export class BookSearchComponent {
  @Output() bookSelected = new EventEmitter<BookVolume>();
  
  searchForm: FormGroup;
  searchResults: BookVolume[] = [];
  isLoading = false;
  errorMessage = '';
  totalResults = 0;
  currentPage = 0;
  maxResults = 20;
  
  searchTypes = [
    { value: '', label: 'All Fields' },
    { value: 'intitle', label: 'Title' },
    { value: 'inauthor', label: 'Author' },
    { value: 'subject', label: 'Subject' }
  ];

  constructor(
    private googleBooksService: GoogleBooksService,
    private fb: FormBuilder
  ) {
    this.searchForm = this.fb.group({
      query: [''],
      searchType: ['']
    });
  }

  // ADD THESE HELPER METHODS:
  
  // Method to get thumbnail URL safely
  getThumbnail(book: BookVolume): string {
    return book.volumeInfo?.imageLinks?.thumbnail || '';
  }

  // Method to calculate end result number
  calculateEndResult(): number {
    return Math.min(
      (this.currentPage + 1) * this.maxResults,
      this.totalResults
    );
  }

  // Method to calculate start result number
  calculateStartResult(): number {
    return this.currentPage * this.maxResults + 1;
  }

  // Method to get total pages
  getTotalPages(): number {
    return Math.ceil(this.totalResults / this.maxResults);
  }

  searchBooks(): void {
    const { query, searchType } = this.searchForm.value;
    
    if (!query.trim()) {
      this.errorMessage = 'Please enter a search term';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.currentPage = 0;

    this.googleBooksService.searchBooks(
      query.trim(),
      searchType,
      this.currentPage * this.maxResults,
      this.maxResults
    ).subscribe({
      next: (result) => {
        this.searchResults = result.items || [];
        this.totalResults = result.totalItems || 0;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.isLoading = false;
      }
    });
  }

  onPageChange(direction: number): void {
    const { query, searchType } = this.searchForm.value;
    const newPage = this.currentPage + direction;
    const startIndex = newPage * this.maxResults;

    if (startIndex < 0 || startIndex >= this.totalResults) {
      return;
    }

    this.currentPage = newPage;
    this.isLoading = true;

    this.googleBooksService.searchBooks(
      query.trim(),
      searchType,
      startIndex,
      this.maxResults
    ).subscribe({
      next: (result) => {
        this.searchResults = result.items || [];
        this.isLoading = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.isLoading = false;
      }
    });
  }

  selectBook(book: BookVolume): void {
    this.bookSelected.emit(book);
  }

  clearSearch(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.totalResults = 0;
    this.errorMessage = '';
  }

  hasNextPage(): boolean {
    return (this.currentPage + 1) * this.maxResults < this.totalResults;
  }

  hasPrevPage(): boolean {
    return this.currentPage > 0;
  }

  onImageError(event: any): void {
    event.target.style.display = 'none';
    event.target.parentElement.innerHTML = '<div class="no-cover">📚</div>';
  }
}