const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
app.use(express.urlencoded({ extended: true }));

// Arquivo de dados
const DATA_FILE = 'database.json';

// Inicializar dados
function initDatabase() {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            books: [
                {
                    id: '1',
                    title: 'Dom Casmurro',
                    author: 'Machado de Assis',
                    synopsis: 'A obra narra a vida de Bentinho e Capitu, abordando ciúmes e traições numa trama psicológica profunda.',
                    image: 'https://images-na.ssl-images-amazon.com/images/I/71Q1tPupKjL.jpg',
                    genre: 'classico',
                    isbn: '9788535911234',
                    pages: 256,
                    rating: 4.5,
                    createdAt: new Date().toISOString()
                },
                {
                    id: '2',
                    title: '1984',
                    author: 'George Orwell',
                    synopsis: 'Uma distopia sobre vigilância totalitária e controle social num futuro sombrio.',
                    image: 'https://images-na.ssl-images-amazon.com/images/I/81WJY+1SJqL.jpg',
                    genre: 'ficcao',
                    isbn: '9788535914567',
                    pages: 328,
                    rating: 4.8,
                    createdAt: new Date().toISOString()
                }
            ],
            users: [
                {
                    id: 'admin001',
                    name: 'Administrador',
                    email: 'admin@aluno.senai.br',
                    password: 'admin123',
                    createdAt: new Date().toISOString(),
                    isAdmin: true
                }
            ],
            reservations: [],
            reviews: []
        };
        
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        console.log('📁 Banco de dados inicializado com sucesso!');
    }
}

// Ler dados
function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Erro ao ler dados:', error);
        return { books: [], users: [], reservations: [], reviews: [] };
    }
}

// Salvar dados
function saveData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        return false;
    }
}

// ========== ROTAS DA API ==========

// GET - Listar todos os livros
app.get('/api/books', (req, res) => {
    const data = readData();
    res.json({
        status: 'success',
        count: data.books.length,
        data: data.books
    });
});

// GET - Buscar livro por ID
app.get('/api/books/:id', (req, res) => {
    const data = readData();
    const book = data.books.find(b => b.id === req.params.id);
    
    if (!book) {
        return res.status(404).json({
            status: 'error',
            message: 'Livro não encontrado'
        });
    }
    
    res.json({
        status: 'success',
        data: book
    });
});

// POST - Criar novo livro
app.post('/api/books', (req, res) => {
    const { title, author, synopsis, image, genre, isbn, pages } = req.body;
    
    if (!title || !author || !synopsis) {
        return res.status(400).json({
            status: 'error',
            message: 'Título, autor e sinopse são obrigatórios'
        });
    }
    
    const data = readData();
    const newBook = {
        id: Date.now().toString(),
        title,
        author,
        synopsis,
        image: image || '',
        genre: genre || 'outros',
        isbn: isbn || '',
        pages: pages ? parseInt(pages) : 0,
        rating: 0,
        createdAt: new Date().toISOString()
    };
    
    data.books.push(newBook);
    
    if (saveData(data)) {
        res.status(201).json({
            status: 'success',
            message: 'Livro criado com sucesso!',
            data: newBook
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao salvar livro'
        });
    }
});

// PUT - Atualizar livro
app.put('/api/books/:id', (req, res) => {
    const data = readData();
    const bookIndex = data.books.findIndex(b => b.id === req.params.id);
    
    if (bookIndex === -1) {
        return res.status(404).json({
            status: 'error',
            message: 'Livro não encontrado'
        });
    }
    
    const updatedBook = {
        ...data.books[bookIndex],
        ...req.body,
        updatedAt: new Date().toISOString()
    };
    
    data.books[bookIndex] = updatedBook;
    
    if (saveData(data)) {
        res.json({
            status: 'success',
            message: 'Livro atualizado com sucesso!',
            data: updatedBook
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao atualizar livro'
        });
    }
});

// DELETE - Remover livro
app.delete('/api/books/:id', (req, res) => {
    const data = readData();
    const initialLength = data.books.length;
    
    data.books = data.books.filter(b => b.id !== req.params.id);
    
    if (data.books.length === initialLength) {
        return res.status(404).json({
            status: 'error',
            message: 'Livro não encontrado'
        });
    }
    
    if (saveData(data)) {
        res.json({
            status: 'success',
            message: 'Livro removido com sucesso!'
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao remover livro'
        });
    }
});

// POST - Criar reserva
app.post('/api/reservations', (req, res) => {
    const { bookId, userId } = req.body;
    
    if (!bookId || !userId) {
        return res.status(400).json({
            status: 'error',
            message: 'bookId e userId são obrigatórios'
        });
    }
    
    const data = readData();
    
    // Verificar se livro existe
    const book = data.books.find(b => b.id === bookId);
    if (!book) {
        return res.status(404).json({
            status: 'error',
            message: 'Livro não encontrado'
        });
    }
    
    // Verificar se usuário existe
    const user = data.users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({
            status: 'error',
            message: 'Usuário não encontrado'
        });
    }
    
    const newReservation = {
        id: Date.now().toString(),
        bookId,
        userId,
        reservationDate: new Date().toISOString(),
        returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active'
    };
    
    data.reservations.push(newReservation);
    
    if (saveData(data)) {
        res.status(201).json({
            status: 'success',
            message: 'Reserva criada com sucesso!',
            data: newReservation
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao criar reserva'
        });
    }
});

// POST - Criar avaliação
app.post('/api/reviews', (req, res) => {
    const { bookId, userId, rating, comment } = req.body;
    
    if (!bookId || !userId || !rating || !comment) {
        return res.status(400).json({
            status: 'error',
            message: 'Todos os campos são obrigatórios'
        });
    }
    
    const data = readData();
    
    // Verificar se livro existe
    const book = data.books.find(b => b.id === bookId);
    if (!book) {
        return res.status(404).json({
            status: 'error',
            message: 'Livro não encontrado'
        });
    }
    
    // Verificar se usuário existe
    const user = data.users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({
            status: 'error',
            message: 'Usuário não encontrado'
        });
    }
    
    const newReview = {
        id: Date.now().toString(),
        bookId,
        userId,
        userName: user.name,
        rating: parseInt(rating),
        comment,
        date: new Date().toISOString()
    };
    
    data.reviews.push(newReview);
    
    // Atualizar rating do livro
    const bookReviews = data.reviews.filter(r => r.bookId === bookId);
    const averageRating = bookReviews.reduce((sum, review) => sum + review.rating, 0) / bookReviews.length;
    
    const bookIndex = data.books.findIndex(b => b.id === bookId);
    if (bookIndex !== -1) {
        data.books[bookIndex].rating = parseFloat(averageRating.toFixed(1));
    }
    
    if (saveData(data)) {
        res.status(201).json({
            status: 'success',
            message: 'Avaliação criada com sucesso!',
            data: newReview
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao criar avaliação'
        });
    }
});

// GET - Listar usuários
app.get('/api/users', (req, res) => {
    const data = readData();
    const usersWithoutPasswords = data.users.map(({ password, ...user }) => user);
    
    res.json({
        status: 'success',
        count: usersWithoutPasswords.length,
        data: usersWithoutPasswords
    });
});

// GET - Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        message: 'API da BIBLIOTEC está funcionando!',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// ========== ROTAS DO FRONTEND ==========

// Servir páginas HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/cadastro', (req, res) => {
    res.sendFile(path.join(__dirname, 'cadastro.html'));
});

app.get('/perfil', (req, res) => {
    res.sendFile(path.join(__dirname, 'perfil.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/criar-livro', (req, res) => {
    res.sendFile(path.join(__dirname, 'criar-livro.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    initDatabase();
    console.log(`
    🚀 BIBLIOTEC Server iniciado!
    
    📚 Frontend: http://localhost:${PORT}
    🔧 API: http://localhost:${PORT}/api
    
    📌 Endpoints disponíveis:
    GET    /api/books           - Listar todos os livros
    GET    /api/books/:id       - Buscar livro por ID
    POST   /api/books           - Criar novo livro
    PUT    /api/books/:id       - Atualizar livro
    DELETE /api/books/:id       - Remover livro
    POST   /api/reservations    - Criar reserva
    POST   /api/reviews         - Criar avaliação
    GET    /api/users           - Listar usuários
    GET    /api/health          - Health check
    
    ⚡ Use 'npm start' para iniciar
    🔄 Use 'npm run dev' para desenvolvimento com auto-reload
    `);
});