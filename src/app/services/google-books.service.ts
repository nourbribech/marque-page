import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface BookSearchResult {
  items: any[];
  totalItems: number;
}

export interface BookVolume {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    categories?: string[];
    averageRating?: number;
    ratingsCount?: number;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    previewLink?: string;
    infoLink?: string;
  };
  saleInfo?: {
    buyLink?: string;
    listPrice?: {
      amount: number;
      currencyCode: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class GoogleBooksService {
  private apiUrl = 'https://www.googleapis.com/books/v1/volumes';
  // Get your API key from: https://developers.google.com/books/docs/v1/using#APIKey
  // Replace with your actual API key
  private apiKey = 'AIzaSyCBmCCzLfYtBErW8ocBiy3yDz8fYLQ6b3w'; // This is a sample key, get your own

  constructor(private http: HttpClient) {}

  searchBooks(query: string, searchType: string = '', startIndex: number = 0, maxResults: number = 20): Observable<BookSearchResult> {
    let searchQuery = query;
    
    if (searchType) {
      searchQuery = `${searchType}:${query}`;
    }

    const params = new HttpParams()
      .set('q', searchQuery)
      .set('startIndex', startIndex.toString())
      .set('maxResults', maxResults.toString())
      .set('key', this.apiKey);

    return this.http.get<BookSearchResult>(this.apiUrl, { params }).pipe(
      catchError(error => {
        console.error('Error fetching books:', error);
        return throwError(() => new Error('Failed to fetch books. Please try again.'));
      })
    );
  }

  getBookDetails(bookId: string): Observable<BookVolume> {
    const url = `${this.apiUrl}/${bookId}`;
    const params = new HttpParams().set('key', this.apiKey);

    return this.http.get<BookVolume>(url, { params }).pipe(
      catchError(error => {
        console.error('Error fetching book details:', error);
        return throwError(() => new Error('Failed to fetch book details.'));
      })
    );
  }
}