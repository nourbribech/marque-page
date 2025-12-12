import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { BookService } from '../services/book.service';

@Component({
  selector: 'app-add-book',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-book.component.html',
  styleUrls: ['./add-book.component.css']
})
export class AddBookComponent {
  @Output() bookAdded = new EventEmitter<void>(); // Add this line
  
  newBook = {
    title: '',
    author: '',
    totalPages: null as number | null,
    coverImage: ''
  };

  constructor(private bookService: BookService) {}

  addBook(): void {
    if (!this.newBook.title || !this.newBook.author || !this.newBook.totalPages) {
      alert('Please fill in all required fields');
      return;
    }

    this.bookService.addBook(
      this.newBook.title,
      this.newBook.author,
      this.newBook.totalPages!,
      this.newBook.coverImage || undefined
    );

    // Emit event to notify parent
    this.bookAdded.emit(); // Add this line

    // Reset form
    this.newBook = {
      title: '',
      author: '',
      totalPages: null,
      coverImage: ''
    };

    alert('Book added successfully!');
  }

  addExample(title: string, author: string, pages: number, coverImage?: string): void {
    this.bookService.addBook(title, author, pages, coverImage);
    this.bookAdded.emit(); // Add this line
    alert(`${title} added to your collection!`);
  }
}