// API para Thunder Client
class API {
    constructor() {
        this.baseURL = 'http://localhost:5500';
        this.init();
    }

    init() {
        this.setupAPIEndpoints();
    }

    setupAPIEndpoints() {
        // Esta API é simulada usando localStorage
        // Em um projeto real, você usaria um servidor Node.js com Express
        
        console.log('API disponível nos seguintes endpoints:');
        console.log('GET    /api/books');
        console.log('GET    /api/books/:id');
        console.log('POST   /api/books');
        console.log('PUT    /api/books/:id');
        console.log('DELETE /api/books/:id');
        console.log('POST   /api/reservations');
        console.log('POST   /api/reviews');
    }

    // Métodos simulados para uso com Thunder Client
    static getBooks() {
        return JSON.parse(localStorage.getItem('books') || '[]');
    }

    static getBook(id) {
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        return books.find(book => book.id === id);
    }

    static addBook(bookData) {
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        const newBook = {
            id: Date.now().toString(),
            ...bookData,
            rating: 0,
            createdAt: new Date().toISOString()
        };
        books.push(newBook);
        localStorage.setItem('books', JSON.stringify(books));
        return newBook;
    }

    static updateBook(id, bookData) {
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        const bookIndex = books.findIndex(book => book.id === id);
        
        if (bookIndex === -1) return null;
        
        books[bookIndex] = { ...books[bookIndex], ...bookData };
        localStorage.setItem('books', JSON.stringify(books));
        return books[bookIndex];
    }

    static deleteBook(id) {
        let books = JSON.parse(localStorage.getItem('books') || '[]');
        books = books.filter(book => book.id !== id);
        localStorage.setItem('books', JSON.stringify(books));
        return { success: true };
    }

    static addReservation(reservationData) {
        const userId = reservationData.userId;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        
        const newReservation = {
            id: Date.now().toString(),
            ...reservationData,
            reservationDate: new Date().toISOString(),
            returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active'
        };
        
        reservations.push(newReservation);
        localStorage.setItem(`reservations_${userId}`, JSON.stringify(reservations));
        return newReservation;
    }

    static addReview(reviewData) {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        
        const newReview = {
            id: Date.now().toString(),
            ...reviewData,
            date: new Date().toISOString()
        };
        
        reviews.push(newReview);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        
        // Atualiza rating do livro
        API.updateBookRating(reviewData.bookId);
        
        return newReview;
    }

    static updateBookRating(bookId) {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const bookReviews = reviews.filter(r => r.bookId === bookId);
        
        if (bookReviews.length === 0) return;
        
        const averageRating = bookReviews.reduce((sum, review) => sum + review.rating, 0) / bookReviews.length;
        
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        const bookIndex = books.findIndex(b => b.id === bookId);
        
        if (bookIndex !== -1) {
            books[bookIndex].rating = parseFloat(averageRating.toFixed(1));
            localStorage.setItem('books', JSON.stringify(books));
        }
    }
}

// Inicializa API
const api = new API();

// Para testar no Thunder Client, crie uma collection com os seguintes requests:
/*
1. GET http://localhost:5500/api/books
2. POST http://localhost:5500/api/books
   Body (JSON):
   {
     "title": "Novo Livro",
     "author": "Autor Teste",
     "synopsis": "Sinopse do livro...",
     "image": "",
     "genre": "ficcao"
   }
3. PUT http://localhost:5500/api/books/1
4. DELETE http://localhost:5500/api/books/1
5. POST http://localhost:5500/api/reservations
6. POST http://localhost:5500/api/reviews
*/