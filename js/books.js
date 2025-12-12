// Sistema de Gerenciamento de Livros - VERSÃO CORRIGIDA
class BookSystem {
    constructor() {
        this.books = [];
        this.init();
    }

    init() {
        this.loadBooks();
        
        // Limpa livros antigos sem imagens
        this.fixBookImages();
        
        this.renderBooks();
        this.setupEventListeners();
        
        // Adiciona livros iniciais se não existirem
        if (this.books.length === 0) {
            this.addInitialBooks();
        }
    }

    loadBooks() {
        try {
            this.books = JSON.parse(localStorage.getItem('books') || '[]');
            console.log(`📚 Carregados ${this.books.length} livros`);
        } catch (error) {
            console.error('Erro ao carregar livros:', error);
            this.books = [];
        }
    }

    saveBooks() {
        try {
            localStorage.setItem('books', JSON.stringify(this.books));
            console.log('💾 Livros salvos com sucesso');
        } catch (error) {
            console.error('Erro ao salvar livros:', error);
        }
    }

    fixBookImages() {
        // Corrige URLs de imagens quebradas
        this.books.forEach(book => {
            if (book.image && book.image.includes('encrypted-tbn')) {
                book.image = this.getFallbackImage(book.title);
            }
        });
        this.saveBooks();
    }

    getFallbackImage(title) {
        // Imagens placeholder confiáveis
        const placeholders = [
            'https://m.media-amazon.com/images/I/719esIW3D7L._AC_UF1000,1000_QL80_.jpg', //orgulho
            'https://m.media-amazon.com/images/I/816Yy5v+S5L._AC_UF1000,1000_QL80_.jpg', //solidao
            'https://m.media-amazon.com/images/I/916WkSH4cGL.jpg',//crime
            'https://m.media-amazon.com/images/I/81uo8phJ+zL._AC_UF1000,1000_QL80_.jpg', //rosa
            'https://m.media-amazon.com/images/I/81arD48HpRL._AC_UF1000,1000_QL80_.jpg', //hobbit
            'https://ia903405.us.archive.org/BookReader/BookReaderImages.php?zip=/7/items/orwell-a-revolucao-dos-bichos/orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_jp2.zip&file=orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_jp2/orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_0000.jp2&id=orwell-a-revolucao-dos-bichos&scale=4&rotate=0',
            'https://m.media-amazon.com/images/I/61t0bwt1s3L._AC_UF1000,1000_QL80_.jpg',//19
            'https://upload.wikimedia.org/wikipedia/pt/thumb/1/1d/Harry_Potter_Pedra_Filosofal_2001.jpg/250px-Harry_Potter_Pedra_Filosofal_2001.jpg', //poter
            'https://br.web.img3.acsta.net/medias/nmedia/18/92/91/32/20224832.jpg',//aneis
            'https://m.media-amazon.com/images/I/51Fe45NGwkL.jpg', //guerra
            'https://m.media-amazon.com/images/I/81SVIwe5L9L._UF1000,1000_QL80_.jpg', // prince
            'https://m.media-amazon.com/images/I/8115Gj1cb6L._UF1000,1000_QL80_.jpg', //metamorfose
            'https://m.media-amazon.com/images/I/61x1ZHomWUL._AC_UF1000,1000_QL80_.jpg', //casmurro
            'https://m.media-amazon.com/images/I/61L+4OBhm-L._AC_UF1000,1000_QL80_.jpg', //roubava
            'https://m.media-amazon.com/images/I/91QSDmqQdaL.jpg', ///codigo
            'https://br.web.img3.acsta.net/pictures/14/01/23/14/12/101764.jpg', //estrela


        ];
        
        // Usa hash do título para imagem consistente
        const hash = title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return placeholders[hash % placeholders.length];
    }

    addInitialBooks() {
    console.log('📖 Adicionando livros iniciais com SUAS fotos exatas...');
    
    const initialBooks = [
        // 1. DOM CASMURRO
        {
            id: '1',
            title: 'Dom Casmurro',
            author: 'Machado de Assis',
            synopsis: 'A obra narra a vida de Bentinho e Capitu, abordando ciúmes e traições numa trama psicológica profunda.',
            genre: 'classico',
            image: 'https://m.media-amazon.com/images/I/61x1ZHomWUL._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535911234',
            pages: 256,
            rating: 4.5,
            createdAt: new Date().toISOString()
        },
        // 2. 1984
        {
            id: '2',
            title: '1984',
            author: 'George Orwell',
            synopsis: 'Uma distopia sobre vigilância totalitária e controle social num futuro sombrio.',
            genre: 'ficcao',
            image: 'https://m.media-amazon.com/images/I/61t0bwt1s3L._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535914567',
            pages: 328,
            rating: 4.8,
            createdAt: new Date().toISOString()
        },
        // 3. O SENHOR DOS ANÉIS
        {
            id: '3',
            title: 'O Senhor dos Anéis',
            author: 'J.R.R. Tolkien',
            synopsis: 'A épica jornada de Frodo para destruir o Anel do Poder e salvar a Terra Média.',
            genre: 'fantasia',
            image: 'https://br.web.img3.acsta.net/medias/nmedia/18/92/91/32/20224832.jpg',
            isbn: '9788535917898',
            pages: 1216,
            rating: 4.9,
            createdAt: new Date().toISOString()
        },
        // 4. ORGULHO E PRECONCEITO
        {
            id: '4',
            title: 'Orgulho e Preconceito',
            author: 'Jane Austen',
            synopsis: 'A história de Elizabeth Bennet e Mr. Darcy no contexto da sociedade inglesa do século XIX.',
            genre: 'romance',
            image: 'https://m.media-amazon.com/images/I/719esIW3D7L._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535920129',
            pages: 432,
            rating: 4.7,
            createdAt: new Date().toISOString()
        },
        // 5. A REVOLUÇÃO DOS BICHOS
        {
            id: '5',
            title: 'A Revolução dos Bichos',
            author: 'George Orwell',
            synopsis: 'Sátira política sobre animais que tomam uma fazenda e estabelecem sua própria sociedade.',
            genre: 'ficcao',
            image: 'https://ia903405.us.archive.org/BookReader/BookReaderImages.php?zip=/7/items/orwell-a-revolucao-dos-bichos/orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_jp2.zip&file=orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_jp2/orwell%20-%20a%20revolu%C3%A7%C3%A3o%20dos%20bichos_0000.jp2&id=orwell-a-revolucao-dos-bichos&scale=4&rotate=0',
            isbn: '9788535923456',
            pages: 152,
            rating: 4.6,
            createdAt: new Date().toISOString()
        },
        // 6. O PEQUENO PRÍNCIPE
        {
            id: '6',
            title: 'O Pequeno Príncipe',
            author: 'Antoine de Saint-Exupéry',
            synopsis: 'A jornada filosófica de um príncipe por diferentes planetas e seus encontros peculiares.',
            genre: 'infantil',
            image: 'https://m.media-amazon.com/images/I/81SVIwe5L9L._UF1000,1000_QL80_.jpg',
            isbn: '9788535926787',
            pages: 96,
            rating: 4.8,
            createdAt: new Date().toISOString()
        },
        // 7. CEM ANOS DE SOLIDÃO
        {
            id: '7',
            title: 'Cem Anos de Solidão',
            author: 'Gabriel García Márquez',
            synopsis: 'A saga da família Buendía na mágica cidade de Macondo.',
            genre: 'fantasia',
            image: 'https://m.media-amazon.com/images/I/816Yy5v+S5L._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535930112',
            pages: 448,
            rating: 4.7,
            createdAt: new Date().toISOString()
        },
        // 8. HARRY POTTER
        {
            id: '8',
            title: 'Harry Potter e a Pedra Filosofal',
            author: 'J.K. Rowling',
            synopsis: 'O início da jornada de Harry Potter na escola de magia de Hogwarts.',
            genre: 'fantasia',
            image: 'https://upload.wikimedia.org/wikipedia/pt/thumb/1/1d/Harry_Potter_Pedra_Filosofal_2001.jpg/250px-Harry_Potter_Pedra_Filosofal_2001.jpg',
            isbn: '9788535933443',
            pages: 264,
            rating: 4.9,
            createdAt: new Date().toISOString()
        },
        // 9. CRIME E CASTIGO
        {
            id: '9',
            title: 'Crime e Castigo',
            author: 'Fiódor Dostoiévski',
            synopsis: 'O drama psicológico de um estudante que comete um crime e lida com a culpa.',
            genre: 'classico',
            image: 'https://m.media-amazon.com/images/I/916WkSH4cGL.jpg',
            isbn: '9788535936776',
            pages: 576,
            rating: 4.6,
            createdAt: new Date().toISOString()
        },
        // 10. A ARTE DA GUERRA
        {
            id: '10',
            title: 'A Arte da Guerra',
            author: 'Sun Tzu',
            synopsis: 'Tratado militar chinês com estratégias aplicáveis a diversos aspectos da vida.',
            genre: 'filosofia',
            image: 'https://m.media-amazon.com/images/I/51Fe45NGwkL.jpg',
            isbn: '9788535940100',
            pages: 128,
            rating: 4.4,
            createdAt: new Date().toISOString()
        },
        // 11. O HOBBIT
        {
            id: '11',
            title: 'O Hobbit',
            author: 'J.R.R. Tolkien',
            synopsis: 'A aventura de Bilbo Bolseiro em busca do tesouro guardado por um dragão.',
            genre: 'fantasia',
            image: 'https://m.media-amazon.com/images/I/81arD48HpRL._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535943431',
            pages: 310,
            rating: 4.8,
            createdAt: new Date().toISOString()
        },
        // 12. A METAMORFOSE
        {
            id: '12',
            title: 'A Metamorfose',
            author: 'Franz Kafka',
            synopsis: 'A absurda transformação de Gregor Samsa em um inseto monstruoso.',
            genre: 'classico',
            image: 'https://m.media-amazon.com/images/I/8115Gj1cb6L._UF1000,1000_QL80_.jpg',
            isbn: '9788535946762',
            pages: 96,
            rating: 4.3,
            createdAt: new Date().toISOString()
        },
        // 13. O NOME DA ROSA
        {
            id: '13',
            title: 'O Nome da Rosa',
            author: 'Umberto Eco',
            synopsis: 'Mistério medieval em uma abadia onde monges morrem em circunstâncias estranhas.',
            genre: 'misterio',
            image: 'https://m.media-amazon.com/images/I/81uo8phJ+zL._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535950097',
            pages: 592,
            rating: 4.5,
            createdAt: new Date().toISOString()
        },
        // 14. A MENINA QUE ROUBAVA LIVROS
        {
            id: '14',
            title: 'A Menina que Roubava Livros',
            author: 'Markus Zusak',
            synopsis: 'A história de Liesel Meminger na Alemanha nazista, narrada pela Morte.',
            genre: 'historico',
            image: 'https://m.media-amazon.com/images/I/61L+4OBhm-L._AC_UF1000,1000_QL80_.jpg',
            isbn: '9788535953425',
            pages: 480,
            rating: 4.7,
            createdAt: new Date().toISOString()
        },
        // 15. O CÓDIGO DA VINCI
        {
            id: '15',
            title: 'O Código Da Vinci',
            author: 'Dan Brown',
            synopsis: 'Thriller sobre códigos secretos, sociedades secretas e um segredo histórico.',
            genre: 'misterio',
            image: 'https://m.media-amazon.com/images/I/91QSDmqQdaL.jpg',
            isbn: '9788535956754',
            pages: 432,
            rating: 4.2,
            createdAt: new Date().toISOString()
        },
        // 16. A CULPA É DAS ESTRELAS
        {
            id: '16',
            title: 'A Culpa é das Estrelas',
            author: 'John Green',
            synopsis: 'A história de amor entre dois adolescentes que se conhecem num grupo de apoio a câncer.',
            genre: 'romance',
            image: 'https://br.web.img3.acsta.net/pictures/14/01/23/14/12/101764.jpg',
            isbn: '9788535960080',
            pages: 288,
            rating: 4.6,
            createdAt: new Date().toISOString()
        }
    ];

    this.books = initialBooks;
    this.saveBooks();
    this.renderBooks();
    
    console.log('✅ 16 livros adicionados com SUAS fotos exatas!');
}

    renderBooks(filter = '', genre = '') {
        const container = document.getElementById('books-container');
        const adminContainer = document.getElementById('admin-books-list');
        
        if (!container && !adminContainer) {
            console.error('❌ Container de livros não encontrado!');
            return;
        }

        let filteredBooks = [...this.books];

        // Aplica filtros
        if (filter) {
            const searchLower = filter.toLowerCase();
            filteredBooks = filteredBooks.filter(book =>
                book.title.toLowerCase().includes(searchLower) ||
                book.author.toLowerCase().includes(searchLower) ||
                book.genre.toLowerCase().includes(searchLower)
            );
        }

        if (genre) {
            filteredBooks = filteredBooks.filter(book => book.genre === genre);
        }

        // Renderiza na página principal
        if (container) {
            console.log(`🎨 Renderizando ${filteredBooks.length} livros...`);
            container.innerHTML = filteredBooks.map(book => this.createBookCard(book)).join('');
            this.setupBookCardListeners();
        }

        // Renderiza na admin
        if (adminContainer) {
            adminContainer.innerHTML = `
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Título</th>
                            <th>Autor</th>
                            <th>Gênero</th>
                            <th>Avaliação</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredBooks.map(book => this.createAdminBookRow(book)).join('')}
                    </tbody>
                </table>
            `;
            this.setupAdminBookListeners();
        }
    }

    createBookCard(book) {
        const isFavorite = this.isBookFavorite(book.id);
        const isReserved = this.isBookReserved(book.id);
        
        // Garante que a imagem existe
        const bookImage = book.image || this.getFallbackImage(book.title);
        
        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-image">
                    <img src="${bookImage}" 
                         alt="${book.title}" 
                         class="book-cover"
                         loading="lazy"
                         onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 300%22><rect width=%22200%22 height=%22300%22 fill=%22%231a73e8%22 rx=%2210%22 ry=%2210%22/><text x=%22100%22 y=%22150%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2240%22 font-family=%22Arial%22>📚</text><text x=%22100%22 y=%22200%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2216%22 font-family=%22Arial%22>${book.title.substring(0, 20)}</text></svg>';">
                    ${isReserved ? '<span class="book-badge">Reservado</span>' : ''}
                </div>
                <div class="book-content">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">${book.author}</p>
                    <p class="book-synopsis">${book.synopsis.substring(0, 150)}${book.synopsis.length > 150 ? '...' : ''}</p>
                    
                    <div class="book-rating">
                        ${this.renderStars(book.rating)}
                        <span>(${book.rating.toFixed(1)})</span>
                    </div>
                    
                    <div class="book-actions">
                        <button class="btn-reserve ${isReserved ? 'active' : ''}" 
                                data-action="reserve">
                            <i class="fas ${isReserved ? 'fa-calendar-check' : 'fa-calendar-plus'}"></i>
                            ${isReserved ? 'Reservado' : 'Reservar'}
                        </button>
                        <button class="btn-favorite ${isFavorite ? 'active' : ''}" 
                                data-action="favorite">
                            <i class="fas ${isFavorite ? 'fa-heart' : 'far fa-heart'}"></i>
                        </button>
                        <button class="btn-secondary" data-action="details">
                            <i class="fas fa-info-circle"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    createAdminBookRow(book) {
        return `
            <tr data-book-id="${book.id}">
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${this.getGenreName(book.genre)}</td>
                <td>${this.renderStars(book.rating)} ${book.rating.toFixed(1)}</td>
                <td>
                    <button class="btn-secondary btn-sm" data-action="edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-danger btn-sm" data-action="delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        if (halfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        return stars;
    }

    getGenreName(genre) {
        const genres = {
            'ficcao': 'Ficção',
            'romance': 'Romance',
            'fantasia': 'Fantasia',
            'classico': 'Clássico',
            'infantil': 'Infantil',
            'filosofia': 'Filosofia',
            'misterio': 'Mistério',
            'historico': 'Histórico'
        };
        return genres[genre] || genre;
    }

    setupEventListeners() {
        console.log('🔧 Configurando event listeners...');
        
        // Busca
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        
        if (searchInput && searchBtn) {
            const performSearch = () => {
                const searchTerm = searchInput.value;
                const genreFilter = document.getElementById('genre-filter')?.value || '';
                this.renderBooks(searchTerm, genreFilter);
            };
            
            searchBtn.addEventListener('click', performSearch);
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') performSearch();
            });
        }

        // Filtro de gênero
        const genreFilter = document.getElementById('genre-filter');
        if (genreFilter) {
            genreFilter.addEventListener('change', () => {
                const searchTerm = searchInput?.value || '';
                const genre = genreFilter.value;
                this.renderBooks(searchTerm, genre);
            });
        }

        // Filtro de favoritos
        const favoritesFilter = document.getElementById('filter-favorites');
        if (favoritesFilter) {
            favoritesFilter.addEventListener('click', () => {
                this.showFavorites();
            });
        }

        // Adicionar livro (admin)
        const addBookForm = document.getElementById('add-book-form');
        if (addBookForm) {
            addBookForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addBookFromForm();
            });
        }
    }

    setupBookCardListeners() {
        document.querySelectorAll('.book-card').forEach(card => {
            const bookId = card.dataset.bookId;
            const book = this.books.find(b => b.id === bookId);
            
            if (!book) {
                console.warn(`Livro com ID ${bookId} não encontrado!`);
                return;
            }

            // Botões de ação
            card.querySelectorAll('button').forEach(button => {
                button.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const action = button.dataset.action;
                    
                    switch(action) {
                        case 'reserve':
                            this.toggleReservation(bookId);
                            break;
                        case 'favorite':
                            this.toggleFavorite(bookId);
                            break;
                        case 'details':
                            this.showBookDetails(bookId);
                            break;
                    }
                });
            });

            // Clique no card (exceto nos botões)
            card.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    this.showBookDetails(bookId);
                }
            });
        });
    }

    setupAdminBookListeners() {
        document.querySelectorAll('#admin-books-list button').forEach(button => {
            const row = button.closest('tr');
            if (!row) return;
            
            const bookId = row.dataset.bookId;
            const action = button.dataset.action;
            
            button.addEventListener('click', () => {
                switch(action) {
                    case 'edit':
                        this.editBook(bookId);
                        break;
                    case 'delete':
                        this.deleteBook(bookId);
                        break;
                }
            });
        });
    }

    toggleReservation(bookId) {
        if (!auth.isAuthenticated()) {
            auth.showMessage('Faça login para reservar livros', 'error');
            window.location.href = 'login.html';
            return;
        }

        const userId = auth.getCurrentUser().id;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        const existingIndex = reservations.findIndex(r => r.bookId === bookId);

        if (existingIndex >= 0) {
            // Cancela reserva
            reservations.splice(existingIndex, 1);
            auth.showMessage('Reserva cancelada', 'success');
        } else {
            // Cria nova reserva
            const reservationDate = new Date();
            const returnDate = new Date();
            returnDate.setDate(returnDate.getDate() + 14); // 2 semanas

            reservations.push({
                id: Date.now().toString(),
                bookId,
                userId,
                reservationDate: reservationDate.toISOString(),
                returnDate: returnDate.toISOString(),
                status: 'active'
            });
            auth.showMessage('Livro reservado com sucesso!', 'success');
        }

        localStorage.setItem(`reservations_${userId}`, JSON.stringify(reservations));
        this.renderBooks();
    }

    toggleFavorite(bookId) {
        if (!auth.isAuthenticated()) {
            auth.showMessage('Faça login para favoritar livros', 'error');
            window.location.href = 'login.html';
            return;
        }

        const userId = auth.getCurrentUser().id;
        const favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
        const existingIndex = favorites.indexOf(bookId);

        if (existingIndex >= 0) {
            favorites.splice(existingIndex, 1);
            auth.showMessage('Removido dos favoritos', 'info');
        } else {
            favorites.push(bookId);
            auth.showMessage('Adicionado aos favoritos', 'success');
        }

        localStorage.setItem(`favorites_${userId}`, JSON.stringify(favorites));
        this.renderBooks();
    }

    isBookFavorite(bookId) {
        if (!auth.isAuthenticated()) return false;
        const userId = auth.getCurrentUser().id;
        const favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
        return favorites.includes(bookId);
    }

    isBookReserved(bookId) {
        if (!auth.isAuthenticated()) return false;
        const userId = auth.getCurrentUser().id;
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        return reservations.some(r => r.bookId === bookId);
    }

    showBookDetails(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        const modal = document.getElementById('book-modal');
        const detailsContainer = document.getElementById('modal-book-details');

        // Garante imagem para o modal
        const bookImage = book.image || this.getFallbackImage(book.title);

        detailsContainer.innerHTML = `
            <div class="book-details">
                <div class="book-details-header">
                    <div class="book-details-image">
                        <img src="${bookImage}" alt="${book.title}" 
                             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 450%22><rect width=%22300%22 height=%22450%22 fill=%22%231a73e8%22 rx=%2215%22 ry=%2215%22/><text x=%22150%22 y=%22225%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2260%22 font-family=%22Arial%22>📚</text><text x=%22150%22 y=%22300%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2220%22 font-family=%22Arial%22>${book.title}</text></svg>';">
                    </div>
                    <div class="book-details-info">
                        <h2>${book.title}</h2>
                        <h3>${book.author}</h3>
                        <div class="book-meta">
                            <span><i class="fas fa-book-open"></i> ${book.pages || 'N/A'} páginas</span>
                            <span><i class="fas fa-tag"></i> ${this.getGenreName(book.genre)}</span>
                            <span><i class="fas fa-barcode"></i> ${book.isbn || 'N/A'}</span>
                        </div>
                        <div class="book-rating">
                            ${this.renderStars(book.rating)}
                            <span>${book.rating.toFixed(1)}/5.0</span>
                        </div>
                    </div>
                </div>
                <div class="book-details-content">
                    <h4>Sinopse</h4>
                    <p>${book.synopsis}</p>
                </div>
                <div class="book-details-actions">
                    <button class="btn-reserve ${this.isBookReserved(bookId) ? 'active' : ''}" 
                            data-action="reserve">
                        <i class="fas ${this.isBookReserved(bookId) ? 'fa-calendar-check' : 'fa-calendar-plus'}"></i>
                        ${this.isBookReserved(bookId) ? 'Cancelar Reserva' : 'Reservar Livro'}
                    </button>
                    <button class="btn-favorite ${this.isBookFavorite(bookId) ? 'active' : ''}" 
                            data-action="favorite">
                        <i class="fas ${this.isBookFavorite(bookId) ? 'fa-heart' : 'far fa-heart'}"></i>
                        ${this.isBookFavorite(bookId) ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                    </button>
                </div>
            </div>
        `;

        modal.classList.add('active');
        
        // Configura listeners dos botões no modal
        setTimeout(() => {
            modal.querySelectorAll('button[data-action]').forEach(button => {
                button.addEventListener('click', (e) => {
                    const action = button.dataset.action;
                    switch(action) {
                        case 'reserve':
                            this.toggleReservation(bookId);
                            break;
                        case 'favorite':
                            this.toggleFavorite(bookId);
                            break;
                    }
                    // Atualiza modal
                    this.showBookDetails(bookId);
                });
            });
        }, 100);

        // Carrega reviews
        this.loadBookReviews(bookId);
    }

    addBookFromForm() {
        if (!auth.getCurrentUser()?.isAdmin) {
            auth.showMessage('Apenas administradores podem adicionar livros', 'error');
            return;
        }

        const title = document.getElementById('book-title').value;
        const author = document.getElementById('book-author').value;
        const image = document.getElementById('book-image').value;
        const genre = document.getElementById('book-genre').value;
        const synopsis = document.getElementById('book-synopsis').value;
        const isbn = document.getElementById('book-isbn').value;
        const pages = document.getElementById('book-pages').value;

        if (!title || !author || !synopsis) {
            auth.showMessage('Preencha título, autor e sinopse', 'error');
            return;
        }

        // Usa imagem fornecida ou placeholder
        const bookImage = image || this.getFallbackImage(title);

        const newBook = {
            id: Date.now().toString(),
            title,
            author,
            image: bookImage,
            genre,
            synopsis,
            isbn,
            pages: parseInt(pages) || 0,
            rating: 0,
            createdAt: new Date().toISOString()
        };

        this.books.push(newBook);
        this.saveBooks();
        this.renderBooks();

        // Limpa formulário
        document.getElementById('add-book-form').reset();
        auth.showMessage('Livro adicionado com sucesso!', 'success');
    }

    editBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        // Preenche formulário
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-author').value = book.author;
        document.getElementById('book-image').value = book.image || '';
        document.getElementById('book-genre').value = book.genre;
        document.getElementById('book-synopsis').value = book.synopsis;
        document.getElementById('book-isbn').value = book.isbn || '';
        document.getElementById('book-pages').value = book.pages || '';

        // Altera comportamento do botão
        const form = document.getElementById('add-book-form');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Atualizar Livro';
        
        const originalSubmit = form.onsubmit;
        form.onsubmit = (e) => {
            e.preventDefault();
            this.updateBook(bookId);
            
            // Restaura comportamento original
            submitBtn.innerHTML = originalText;
            form.onsubmit = originalSubmit;
            form.reset();
        };

        // Rola para o formulário
        form.scrollIntoView({ behavior: 'smooth' });
    }

    updateBook(bookId) {
        const bookIndex = this.books.findIndex(b => b.id === bookId);
        if (bookIndex === -1) return;

        this.books[bookIndex] = {
            ...this.books[bookIndex],
            title: document.getElementById('book-title').value,
            author: document.getElementById('book-author').value,
            image: document.getElementById('book-image').value || this.getFallbackImage(document.getElementById('book-title').value),
            genre: document.getElementById('book-genre').value,
            synopsis: document.getElementById('book-synopsis').value,
            isbn: document.getElementById('book-isbn').value,
            pages: parseInt(document.getElementById('book-pages').value) || 0
        };

        this.saveBooks();
        this.renderBooks();
        auth.showMessage('Livro atualizado com sucesso!', 'success');
    }

    deleteBook(bookId) {
        if (confirm('Tem certeza que deseja excluir este livro?')) {
            this.books = this.books.filter(b => b.id !== bookId);
            this.saveBooks();
            this.renderBooks();
            auth.showMessage('Livro excluído com sucesso', 'success');
        }
    }

    showFavorites() {
        if (!auth.isAuthenticated()) {
            auth.showMessage('Faça login para ver seus favoritos', 'error');
            window.location.href = 'login.html';
            return;
        }

        const userId = auth.getCurrentUser().id;
        const favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
        const favoriteBooks = this.books.filter(book => favorites.includes(book.id));
        
        const container = document.getElementById('books-container');
        if (container) {
            if (favoriteBooks.length === 0) {
                container.innerHTML = `
                    <div class="no-results">
                        <i class="fas fa-heart-broken"></i>
                        <h3>Nenhum livro favorito</h3>
                        <p>Adicione livros aos seus favoritos para vê-los aqui!</p>
                    </div>
                `;
            } else {
                container.innerHTML = favoriteBooks.map(book => this.createBookCard(book)).join('');
                this.setupBookCardListeners();
            }
        }
    }

    loadBookReviews(bookId) {
        const reviewsList = document.getElementById('reviews-list');
        if (!reviewsList) return;

        const allReviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const bookReviews = allReviews.filter(r => r.bookId === bookId);

        if (bookReviews.length === 0) {
            reviewsList.innerHTML = '<p class="no-reviews">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>';
        } else {
            reviewsList.innerHTML = bookReviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <div class="reviewer">
                            <i class="fas fa-user-circle"></i>
                            <div>
                                <h4>${review.userName}</h4>
                                <div class="stars">
                                    ${this.renderStars(review.rating)}
                                </div>
                            </div>
                        </div>
                        <span class="review-date">${new Date(review.date).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <p>${review.comment}</p>
                </div>
            `).join('');
        }
    }
}

// Inicializa sistema de livros
const bookSystem = new BookSystem();