// Sistema de Criação de Livros
class CreateBookSystem {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAdminAccess();
    }

    checkAdminAccess() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        if (!currentUser.isAdmin) {
            this.showMessage('Apenas administradores podem adicionar livros', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }
        
        // Mostra nome do admin
        document.querySelector('.create-book-header p').innerHTML += 
            ` <strong>(Logado como: ${currentUser.name})</strong>`;
    }

    setupEventListeners() {
        // Formulário principal
        const form = document.getElementById('create-book-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitBook();
            });
        }

        // Pré-visualização de imagem
        const imageInput = document.getElementById('book-image-url');
        if (imageInput) {
            imageInput.addEventListener('input', () => {
                this.previewImage();
            });
        }

        // Contador de caracteres da sinopse
        const synopsisInput = document.getElementById('book-synopsis');
        if (synopsisInput) {
            synopsisInput.addEventListener('input', () => {
                this.updateCharCount();
            });
        }

        // Botão de pré-visualização
        const previewBtn = document.getElementById('preview-btn');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                this.showPreview();
            });
        }

        // Modal
        const modal = document.getElementById('preview-modal');
        if (modal) {
            const closeBtn = modal.querySelector('.close-modal');
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });

            window.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        }
    }

    previewImage() {
        const imageUrl = document.getElementById('book-image-url').value;
        const preview = document.getElementById('image-preview');
        
        if (imageUrl && this.isValidUrl(imageUrl)) {
            preview.innerHTML = `
                <img src="${imageUrl}" alt="Pré-visualização da capa" 
                     onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📚</text></svg>';">
                <small>Pré-visualização da capa</small>
            `;
        } else {
            preview.innerHTML = `
                <i class="fas fa-book"></i>
                <span>Digite uma URL válida para ver a pré-visualização</span>
            `;
        }
    }

    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    updateCharCount() {
        const synopsis = document.getElementById('book-synopsis').value;
        const charCount = document.getElementById('char-count');
        charCount.textContent = synopsis.length;
        
        if (synopsis.length > 2000) {
            charCount.style.color = 'var(--danger)';
        } else if (synopsis.length >= 50) {
            charCount.style.color = 'var(--success)';
        } else {
            charCount.style.color = 'var(--warning)';
        }
    }

    showPreview() {
        const bookData = this.getFormData();
        
        if (!this.validateForm(true)) {
            return;
        }
        
        const modal = document.getElementById('preview-modal');
        const previewContent = document.getElementById('book-preview');
        
        previewContent.innerHTML = `
            <div class="preview-book-card">
                <div class="preview-book-header">
                    <div class="preview-book-image">
                        ${bookData.image ? 
                            `<img src="${bookData.image}" alt="${bookData.title}">` : 
                            `<i class="fas fa-book"></i>`
                        }
                    </div>
                    <div class="preview-book-info">
                        <h3>${bookData.title}</h3>
                        <h4>${bookData.author}</h4>
                        <div class="preview-book-meta">
                            <span><i class="fas fa-tag"></i> ${this.getGenreName(bookData.genre)}</span>
                            <span><i class="fas fa-file-alt"></i> ${bookData.pages || 'N/A'} páginas</span>
                            <span><i class="fas fa-language"></i> ${this.getLanguageName(bookData.language)}</span>
                        </div>
                    </div>
                </div>
                <div class="preview-book-synopsis">
                    <h5>Sinopse:</h5>
                    <p>${bookData.synopsis}</p>
                </div>
                <div class="preview-book-footer">
                    <div class="preview-book-isbn">
                        <strong>ISBN:</strong> ${bookData.isbn || 'Não informado'}
                    </div>
                    <div class="preview-book-status">
                        <span class="status-new">Novo Livro</span>
                    </div>
                </div>
            </div>
            
            <div class="preview-actions">
                <p><i class="fas fa-info-circle"></i> Esta é uma pré-visualização. O livro será salvo após confirmar.</p>
                <button class="btn-primary" id="confirm-create-btn">
                    <i class="fas fa-check"></i> Confirmar e Salvar
                </button>
            </div>
        `;
        
        modal.classList.add('active');
        
        // Botão de confirmação no modal
        setTimeout(() => {
            const confirmBtn = document.getElementById('confirm-create-btn');
            if (confirmBtn) {
                confirmBtn.addEventListener('click', () => {
                    this.submitBook();
                    modal.classList.remove('active');
                });
            }
        }, 100);
    }

    getFormData() {
        return {
            title: document.getElementById('book-title').value.trim(),
            author: document.getElementById('book-author').value.trim(),
            image: document.getElementById('book-image-url').value.trim(),
            genre: document.getElementById('book-genre').value,
            isbn: document.getElementById('book-isbn').value.trim(),
            pages: document.getElementById('book-pages').value,
            language: document.getElementById('book-language').value,
            synopsis: document.getElementById('book-synopsis').value.trim()
        };
    }

    validateForm(isPreview = false) {
        const data = this.getFormData();
        let isValid = true;
        let errorMessage = '';

        // Validação do título
        if (!data.title || data.title.length < 3) {
            isValid = false;
            errorMessage = 'O título deve ter pelo menos 3 caracteres';
            this.highlightError('book-title');
        } else {
            this.removeHighlight('book-title');
        }

        // Validação do autor
        if (!data.author || data.author.length < 3) {
            isValid = false;
            errorMessage = 'O autor deve ter pelo menos 3 caracteres';
            this.highlightError('book-author');
        } else {
            this.removeHighlight('book-author');
        }

        // Validação do gênero
        if (!data.genre) {
            isValid = false;
            errorMessage = 'Selecione um gênero';
            this.highlightError('book-genre');
        } else {
            this.removeHighlight('book-genre');
        }

        // Validação da sinopse
        if (!data.synopsis || data.synopsis.length < 50) {
            isValid = false;
            errorMessage = 'A sinopse deve ter pelo menos 50 caracteres';
            this.highlightError('book-synopsis');
        } else {
            this.removeHighlight('book-synopsis');
        }

        // Validação da URL da imagem (se fornecida)
        if (data.image && !this.isValidUrl(data.image)) {
            isValid = false;
            errorMessage = 'URL da imagem inválida';
            this.highlightError('book-image-url');
        } else {
            this.removeHighlight('book-image-url');
        }

        // Validação do ISBN (se fornecido)
        if (data.isbn && !/^[0-9\-]+$/.test(data.isbn)) {
            isValid = false;
            errorMessage = 'ISBN deve conter apenas números e hífens';
            this.highlightError('book-isbn');
        } else {
            this.removeHighlight('book-isbn');
        }

        // Validação do número de páginas (se fornecido)
        if (data.pages && (data.pages < 1 || data.pages > 5000)) {
            isValid = false;
            errorMessage = 'Número de páginas deve ser entre 1 e 5000';
            this.highlightError('book-pages');
        } else {
            this.removeHighlight('book-pages');
        }

        if (!isValid && !isPreview) {
            this.showMessage(errorMessage, 'error');
        }

        return isValid;
    }

    highlightError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.style.borderColor = 'var(--danger)';
            field.style.boxShadow = '0 0 0 3px rgba(234, 67, 53, 0.1)';
        }
    }

    removeHighlight(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.style.borderColor = '';
            field.style.boxShadow = '';
        }
    }

    getGenreName(genreCode) {
        const genres = {
            'ficcao': 'Ficção',
            'romance': 'Romance',
            'fantasia': 'Fantasia',
            'aventura': 'Aventura',
            'suspense': 'Suspense',
            'terror': 'Terror',
            'biografia': 'Biografia',
            'historia': 'História',
            'ciencia': 'Ciência',
            'tecnologia': 'Tecnologia',
            'autoajuda': 'Autoajuda',
            'poesia': 'Poesia',
            'drama': 'Drama',
            'comedia': 'Comédia',
            'outros': 'Outros'
        };
        return genres[genreCode] || genreCode;
    }

    getLanguageName(langCode) {
        const languages = {
            'portugues': 'Português',
            'ingles': 'Inglês',
            'espanhol': 'Espanhol',
            'frances': 'Francês',
            'outro': 'Outro'
        };
        return languages[langCode] || langCode;
    }

    async submitBook() {
        if (!this.validateForm()) {
            return;
        }

        const bookData = this.getFormData();
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        // Adicionar dados do criador
        bookData.createdBy = currentUser.id;
        bookData.createdByName = currentUser.name;

        // Desativar botão de envio
        const submitBtn = document.querySelector('#create-book-form button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';
        submitBtn.disabled = true;

        try {
            // Tentar enviar para a API do servidor
            const response = await this.sendToServerAPI(bookData);
            
            if (response.status === 'success') {
                this.showMessage('Livro criado com sucesso!', 'success');
                this.resetForm();
                
                // Redirecionar após 2 segundos
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                throw new Error(response.message || 'Erro ao criar livro');
            }
        } catch (error) {
            console.warn('Falha na API do servidor, usando localStorage:', error);
            
            // Fallback para localStorage
            if (this.saveToLocalStorage(bookData)) {
                this.showMessage('Livro salvo localmente com sucesso!', 'success');
                this.resetForm();
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                this.showMessage('Erro ao salvar o livro', 'error');
            }
        } finally {
            // Reativar botão
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async sendToServerAPI(bookData) {
        try {
            const response = await fetch('/api/books', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookData)
            });
            
            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    saveToLocalStorage(bookData) {
        try {
            // Gerar ID único
            bookData.id = Date.now().toString();
            bookData.rating = 0;
            bookData.createdAt = new Date().toISOString();
            
            // Adicionar ao localStorage
            const books = JSON.parse(localStorage.getItem('books') || '[]');
            books.push(bookData);
            localStorage.setItem('books', JSON.stringify(books));
            
            return true;
        } catch (error) {
            console.error('Erro ao salvar no localStorage:', error);
            return false;
        }
    }

    resetForm() {
        document.getElementById('create-book-form').reset();
        document.getElementById('image-preview').innerHTML = `
            <i class="fas fa-book"></i>
            <span>Pré-visualização aparecerá aqui</span>
        `;
        document.getElementById('char-count').textContent = '0';
        document.getElementById('char-count').style.color = '';
    }

    showMessage(message, type) {
        // Remove mensagem anterior
        const existingMessage = document.querySelector('.message');
        if (existingMessage) existingMessage.remove();

        // Cria nova mensagem
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <span>${message}</span>
            <button class="close-message">&times;</button>
        `;

        // Adiciona ao body
        document.body.appendChild(messageDiv);

        // Adiciona estilo
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: var(--radius);
            color: white;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            min-width: 300px;
            max-width: 400px;
            z-index: 3000;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? 'var(--success)' : 'var(--danger)'};
        `;

        // Animação
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        // Botão fechar
        const closeBtn = messageDiv.querySelector('.close-message');
        closeBtn.addEventListener('click', () => {
            messageDiv.remove();
        });

        // Remove automaticamente após 5 segundos
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }
}

// Inicializar sistema
const createBookSystem = new CreateBookSystem();