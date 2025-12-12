export interface Book {
  id: number;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: 'want-to-read' | 'reading' | 'completed';
  rating?: number;
  coverImage?: string;
}