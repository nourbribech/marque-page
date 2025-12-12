import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { GoogleBooksService, BookSearchResult, BookVolume } from './google-books.service';

describe('GoogleBooksService', () => {
  let service: GoogleBooksService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GoogleBooksService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(GoogleBooksService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchBooks', () => {
    it('should fetch books with correct API parameters', () => {
      const mockResponse: BookSearchResult = {
        items: [
          {
            id: 'test1',
            volumeInfo: {
              title: 'Test Book 1',
              authors: ['Author 1']
            }
          } as BookVolume
        ],
        totalItems: 1
      };

      const query = 'angular';
      service.searchBooks(query).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `https://www.googleapis.com/books/v1/volumes?q=${query}&startIndex=0&maxResults=20&key=AIzaSyCBmCCzLfYtBErW8ocBiy3yDz8fYLQ6b3w`
      );
      
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should include search type when provided', () => {
      const query = 'typescript';
      const searchType = 'intitle';
      service.searchBooks(query, searchType).subscribe();

      const req = httpTestingController.expectOne(
        `https://www.googleapis.com/books/v1/volumes?q=${searchType}:${query}&startIndex=0&maxResults=20&key=AIzaSyCBmCCzLfYtBErW8ocBiy3yDz8fYLQ6b3w`
      );
      
      req.flush({ items: [], totalItems: 0 });
    });

    it('should handle error responses', () => {
      const query = 'angular';
      const errorMessage = 'API Error';

      service.searchBooks(query).subscribe({
        next: () => fail('Expected error, but got success'),
        error: (error) => {
          expect(error.message).toContain('Failed to fetch books');
        }
      });

      const req = httpTestingController.expectOne(
        `https://www.googleapis.com/books/v1/volumes?q=${query}&startIndex=0&maxResults=20&key=AIzaSyCBmCCzLfYtBErW8ocBiy3yDz8fYLQ6b3w`
      );
      
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getBookDetails', () => {
    it('should fetch book details by ID', () => {
      const bookId = 'abc123';
      const mockBook: BookVolume = {
        id: bookId,
        volumeInfo: {
          title: 'Detailed Book',
          authors: ['Detailed Author'],
          description: 'A detailed description'
        }
      };

      service.getBookDetails(bookId).subscribe(book => {
        expect(book).toEqual(mockBook);
      });

      const req = httpTestingController.expectOne(
        `https://www.googleapis.com/books/v1/volumes/${bookId}?key=AIzaSyCBmCCzLfYtBErW8ocBiy3yDz8fYLQ6b3w`
      );
      
      expect(req.request.method).toBe('GET');
      req.flush(mockBook);
    });
  });
});