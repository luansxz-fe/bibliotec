// Sistema de Reservas
class ReservationSystem {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserReservations();
    }

    setupEventListeners() {
        // Filtro de reservas na página principal
        const reservationsFilter = document.getElementById('filter-reservations');
        if (reservationsFilter) {
            reservationsFilter.addEventListener('click', () => {
                this.showUserReservations();
            });
        }

        // Formulário de perfil
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfile();
            });
        }

        // Alterar senha
        const changePasswordForm = document.getElementById('change-password-form');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePassword();
            });
        }
    }

    loadUserReservations() {
        if (!auth.isAuthenticated() || !document.getElementById('reservations-list')) return;

        const userId = auth.getCurrentUser().id;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        const books = JSON.parse(localStorage.getItem('books') || '[]');

        const container = document.getElementById('reservations-list');
        if (!container) return;

        if (reservations.length === 0) {
            container.innerHTML = `
                <div class="no-reservations">
                    <i class="fas fa-calendar-times"></i>
                    <h3>Nenhuma reserva encontrada</h3>
                    <p>Vá para a página inicial e reserve seus primeiros livros!</p>
                    <a href="index.html" class="btn-primary">Explorar Livros</a>
                </div>
            `;
            return;
        }

        container.innerHTML = reservations.map(reservation => {
            const book = books.find(b => b.id === reservation.bookId);
            if (!book) return '';

            const reservationDate = new Date(reservation.reservationDate);
            const returnDate = new Date(reservation.returnDate);
            const today = new Date();
            const daysUntilReturn = Math.ceil((returnDate - today) / (1000 * 60 * 60 * 24));
            
            let status = 'active';
            let statusClass = 'status-active';
            
            if (today > returnDate) {
                status = 'overdue';
                statusClass = 'status-overdue';
            } else if (daysUntilReturn <= 3) {
                status = 'warning';
                statusClass = 'status-warning';
            }

            return `
                <div class="reservation-card">
                    <div class="reservation-header">
                        <div>
                            <h4>${book.title}</h4>
                            <p class="book-author">${book.author}</p>
                        </div>
                        <span class="reservation-status ${statusClass}">
                            ${status === 'overdue' ? 'Atrasado' : 
                              status === 'warning' ? 'Próximo do vencimento' : 'Ativo'}
                        </span>
                    </div>
                    
                    <div class="reservation-dates">
                        <div class="date-info">
                            <span class="date-label">Reservado em:</span>
                            <span class="date-value">${reservationDate.toLocaleDateString('pt-BR')}</span>
                        </div>
                        <div class="date-info">
                            <span class="date-label">Devolução até:</span>
                            <span class="date-value ${status === 'overdue' ? 'date-overdue' : ''}">
                                ${returnDate.toLocaleDateString('pt-BR')}
                            </span>
                        </div>
                    </div>
                    
                    <div class="reservation-actions">
                        <button class="btn-secondary btn-renew" data-reservation-id="${reservation.id}">
                            <i class="fas fa-redo"></i> Renovar
                        </button>
                        <button class="btn-danger btn-cancel" data-reservation-id="${reservation.id}">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Adiciona listeners aos botões
        this.setupReservationButtons();
    }

    setupReservationButtons() {
        // Botão renovar
        document.querySelectorAll('.btn-renew').forEach(button => {
            button.addEventListener('click', (e) => {
                const reservationId = e.target.closest('button').dataset.reservationId;
                this.renewReservation(reservationId);
            });
        });

        // Botão cancelar
        document.querySelectorAll('.btn-cancel').forEach(button => {
            button.addEventListener('click', (e) => {
                const reservationId = e.target.closest('button').dataset.reservationId;
                this.cancelReservation(reservationId);
            });
        });
    }

    showUserReservations() {
        if (!auth.isAuthenticated()) {
            auth.showMessage('Faça login para ver suas reservas', 'error');
            window.location.href = 'login.html';
            return;
        }

        const container = document.getElementById('books-container');
        if (!container) return;

        const userId = auth.getCurrentUser().id;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        
        const reservedBookIds = reservations.map(r => r.bookId);
        const reservedBooks = books.filter(book => reservedBookIds.includes(book.id));

        if (reservedBooks.length === 0) {
            container.innerHTML = `
                <div class="no-reservations">
                    <i class="fas fa-calendar-times"></i>
                    <h3>Nenhuma reserva encontrada</h3>
                    <p>Vá para a página inicial e reserve seus primeiros livros!</p>
                    <a href="index.html" class="btn-primary">Explorar Livros</a>
                </div>
            `;
        } else {
            container.innerHTML = reservedBooks.map(book => bookSystem.createBookCard(book)).join('');
            bookSystem.setupBookCardListeners();
        }
    }

    renewReservation(reservationId) {
        const userId = auth.getCurrentUser().id;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        const reservationIndex = reservations.findIndex(r => r.id === reservationId);

        if (reservationIndex === -1) return;

        const reservation = reservations[reservationIndex];
        const returnDate = new Date(reservation.returnDate);
        
        // Adiciona mais 14 dias
        returnDate.setDate(returnDate.getDate() + 14);
        reservation.returnDate = returnDate.toISOString();

        localStorage.setItem(`reservations_${userId}`, JSON.stringify(reservations));
        
        auth.showMessage('Reserva renovada por mais 14 dias!', 'success');
        this.loadUserReservations();
    }

    cancelReservation(reservationId) {
        if (!confirm('Tem certeza que deseja cancelar esta reserva?')) return;

        const userId = auth.getCurrentUser().id;
        let reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        reservations = reservations.filter(r => r.id !== reservationId);

        localStorage.setItem(`reservations_${userId}`, JSON.stringify(reservations));
        
        auth.showMessage('Reserva cancelada com sucesso', 'success');
        this.loadUserReservations();
        
        // Atualiza página inicial se estiver nela
        if (document.getElementById('books-container')) {
            bookSystem.renderBooks();
        }
    }

    saveProfile() {
        if (!auth.isAuthenticated()) return;

        const name = document.getElementById('profile-name-input').value;
        const email = document.getElementById('profile-email-input').value;
        const phone = document.getElementById('profile-phone').value;
        const address = document.getElementById('profile-address').value;

        // Atualiza usuário atual
        const currentUser = auth.getCurrentUser();
        currentUser.name = name;
        currentUser.email = email;
        currentUser.phone = phone;
        currentUser.address = address;

        // Atualiza localStorage
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        // Atualiza lista de usuários
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], name, email, phone, address };
            localStorage.setItem('users', JSON.stringify(users));
        }

        auth.showMessage('Perfil atualizado com sucesso!', 'success');
        auth.updateProfilePage();
    }

    changePassword() {
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-new-password').value;

        if (!currentPassword || !newPassword || !confirmPassword) {
            auth.showMessage('Preencha todos os campos', 'error');
            return;
        }

        if (newPassword.length < 6) {
            auth.showMessage('A nova senha deve ter pelo menos 6 caracteres', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            auth.showMessage('As senhas não coincidem', 'error');
            return;
        }

        const currentUser = auth.getCurrentUser();
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);

        if (userIndex === -1) {
            auth.showMessage('Usuário não encontrado', 'error');
            return;
        }

        // Verifica senha atual
        if (users[userIndex].password !== currentPassword) {
            auth.showMessage('Senha atual incorreta', 'error');
            return;
        }

        // Atualiza senha
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));

        // Limpa formulário
        document.getElementById('change-password-form').reset();
        
        auth.showMessage('Senha alterada com sucesso!', 'success');
    }

    loadFavorites() {
        if (!auth.isAuthenticated() || !document.getElementById('favorites-list')) return;

        const userId = auth.getCurrentUser().id;
        const favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
        const books = JSON.parse(localStorage.getItem('books') || '[]');
        
        const favoriteBooks = books.filter(book => favorites.includes(book.id));
        const container = document.getElementById('favorites-list');

        if (!container) return;

        if (favoriteBooks.length === 0) {
            container.innerHTML = `
                <div class="no-favorites">
                    <i class="fas fa-heart-broken"></i>
                    <h3>Nenhum livro favorito</h3>
                    <p>Adicione livros aos seus favoritos para vê-los aqui!</p>
                    <a href="index.html" class="btn-primary">Explorar Livros</a>
                </div>
            `;
        } else {
            container.innerHTML = favoriteBooks.map(book => bookSystem.createBookCard(book)).join('');
            bookSystem.setupBookCardListeners();
        }
    }
}

// Inicializa sistema de reservas
const reservationSystem = new ReservationSystem();