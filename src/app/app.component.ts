import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookListComponent } from './book-list/book-list.component';
import { AddBookComponent } from './add-book/add-book.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    BookListComponent,
    AddBookComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'book-tracker';
  showAddBookDropdown = false;
  
  // Add reference to book list component
  @ViewChild(BookListComponent, { static: false })
bookListComponent!: BookListComponent;

ngAfterViewInit() {
  // Safe to access the ViewChild here
}

   

toggleDropdown() {
  this.showAddBookDropdown = !this.showAddBookDropdown;
}

onBookAdded() {
  this.showAddBookDropdown = false; // auto-close after adding
  this.bookListComponent.loadBooks();
}

}