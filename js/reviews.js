    // Sistema de Avaliações
class ReviewSystem {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserReviews();
    }

    setupEventListeners() {
        // Formulário de avaliação no modal
        const reviewForm = document.getElementById('review-form');
        if (reviewForm) {
            reviewForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitReview();
            });

            // Estrelas interativas
            const stars = reviewForm.querySelectorAll('.stars-input i');
            stars.forEach(star => {
                star.addEventListener('mouseover', (e) => {
                    const rating = parseInt(e.target.dataset.rating);
                    this.highlightStars(rating);
                });

                star.addEventListener('click', (e) => {
                    const rating = parseInt(e.target.dataset.rating);
                    reviewForm.dataset.rating = rating;
                });
            });

            reviewForm.querySelector('.stars-input').addEventListener('mouseleave', () => {
                const currentRating = parseInt(reviewForm.dataset.rating || '0');
                this.highlightStars(currentRating);
            });
        }
    }

    highlightStars(rating) {
        const stars = document.querySelectorAll('.stars-input i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.remove('far');
                star.classList.add('fas', 'active');
            } else {
                star.classList.remove('fas', 'active');
                star.classList.add('far');
            }
        });
    }

    submitReview() {
        if (!auth.isAuthenticated()) {
            auth.showMessage('Faça login para enviar uma avaliação', 'error');
            return;
        }

        const form = document.getElementById('review-form');
        const rating = parseInt(form.dataset.rating || '0');
        const comment = document.getElementById('review-text').value.trim();
        const currentBookId = document.querySelector('.book-details')?.closest('.modal-content')?.querySelector('.book-details')?.dataset?.bookId;

        if (!currentBookId) {
            auth.showMessage('Erro ao identificar o livro', 'error');
            return;
        }

        if (rating === 0) {
            auth.showMessage('Por favor, selecione uma avaliação', 'error');
            return;
        }

        if (!comment) {
            auth.showMessage('Por favor, escreva um comentário', 'error');
            return;
        }

        const review = {
            id: Date.now().toString(),
            bookId: currentBookId,
            userId: auth.getCurrentUser().id,
            userName: auth.getCurrentUser().name,
            rating,
            comment,
            date: new Date().toISOString()
        };

        // Salva avaliação
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        reviews.push(review);
        localStorage.setItem('reviews', JSON.stringify(reviews));

        // Atualiza rating médio do livro
        this.updateBookRating(currentBookId);

        // Limpa formulário
        form.reset();
        form.dataset.rating = '0';
        this.highlightStars(0);

        // Recarrega reviews
        bookSystem.loadBookReviews(currentBookId);
        
        auth.showMessage('Avaliação enviada com sucesso!', 'success');
    }

    updateBookRating(bookId) {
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

    loadUserReviews() {
        if (!auth.isAuthenticated() || !document.getElementById('my-reviews-list')) return;

        const userId = auth.getCurrentUser().id;
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        
        const userReviews = reviews.filter(r => r.userId === userId);
        const container = document.getElementById('my-reviews-list');

        if (!container) return;

        if (userReviews.length === 0) {
            container.innerHTML = `
                <div class="no-reviews">
                    <i class="fas fa-comment-slash"></i>
                    <h3>Nenhuma avaliação encontrada</h3>
                    <p>Você ainda não avaliou nenhum livro.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = userReviews.map(review => {
            const book = books.find(b => b.id === review.bookId);
            if (!book) return '';

            return `
                <div class="review-item">
                    <div class="review-header">
                        <div class="review-book">
                            <h4>${book.title}</h4>
                            <p class="book-author">${book.author}</p>
                        </div>
                        <div class="review-meta">
                            <div class="stars">
                                ${bookSystem.renderStars(review.rating)}
                            </div>
                            <span class="review-date">${new Date(review.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                    </div>
                    <p class="review-comment">${review.comment}</p>
                    <button class="btn-danger btn-sm btn-delete-review" data-review-id="${review.id}">
                        <i class="fas fa-trash"></i> Excluir Avaliação
                    </button>
                </div>
            `;
        }).join('');

        // Adiciona listeners aos botões de exclusão
        document.querySelectorAll('.btn-delete-review').forEach(button => {
            button.addEventListener('click', (e) => {
                const reviewId = e.target.closest('button').dataset.reviewId;
                this.deleteReview(reviewId);
            });
        });
    }

    deleteReview(reviewId) {
        if (!confirm('Tem certeza que deseja excluir esta avaliação?')) return;

        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const reviewIndex = reviews.findIndex(r => r.id === reviewId);
        
        if (reviewIndex === -1) return;

        const review = reviews[reviewIndex];
        reviews.splice(reviewIndex, 1);
        localStorage.setItem('reviews', JSON.stringify(reviews));

        // Atualiza rating do livro
        this.updateBookRating(review.bookId);

        auth.showMessage('Avaliação excluída com sucesso', 'success');
        this.loadUserReviews();
    }

    loadAllReviews() {
        if (!document.getElementById('all-reviews-list')) return;

        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        const container = document.getElementById('all-reviews-list');

        if (reviews.length === 0) {
            container.innerHTML = '<p class="no-reviews">Nenhuma avaliação encontrada.</p>';
            return;
        }

        container.innerHTML = reviews.map(review => {
            const book = books.find(b => b.id === review.bookId);
            const user = users.find(u => u.id === review.userId);
            
            if (!book || !user) return '';

            return `
                <div class="review-item">
                    <div class="review-header">
                        <div class="reviewer">
                            <i class="fas fa-user-circle"></i>
                            <div>
                                <h4>${user.name}</h4>
                                <p class="review-book-title">${book.title}</p>
                            </div>
                        </div>
                        <div class="review-meta">
                            <div class="stars">
                                ${bookSystem.renderStars(review.rating)}
                            </div>
                            <span class="review-date">${new Date(review.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                    </div>
                    <p class="review-comment">${review.comment}</p>
                    <button class="btn-danger btn-sm btn-delete-review-admin" data-review-id="${review.id}">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            `;
        }).join('');

        // Adiciona listeners aos botões de exclusão
        document.querySelectorAll('.btn-delete-review-admin').forEach(button => {
            button.addEventListener('click', (e) => {
                const reviewId = e.target.closest('button').dataset.reviewId;
                this.deleteReview(reviewId);
            });
        });
    }
}

// Inicializa sistema de avaliações
const reviewSystem = new ReviewSystem();