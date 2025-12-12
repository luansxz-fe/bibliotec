// Sistema de Autenticação
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    // Função para validar email do SENAI
    isValidSenaiEmail(email) {
        const senaiRegex = /^[a-zA-Z0-9._%+-]+@aluno\.senai\.br$/i;
        return senaiRegex.test(email);
    }

    init() {
        // Carrega usuário atual do localStorage
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.updateUI();
        this.setupEventListeners();
        
        // Adiciona usuário admin padrão se não existir
        this.createDefaultAdmin();
    }

    createDefaultAdmin() {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const adminExists = users.some(u => u.email === 'admin@aluno.senai.br');
        
        if (!adminExists) {
            const adminUser = {
                id: 'admin001',
                name: 'Administrador',
                email: 'admin@aluno.senai.br',
                password: 'admin123', // Senha padrão
                createdAt: new Date().toISOString(),
                isAdmin: true
            };
            
            users.push(adminUser);
            localStorage.setItem('users', JSON.stringify(users));
            console.log('Usuário admin criado: admin@aluno.senai.br / admin123');
        }
    }

    setupEventListeners() {
        // Login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.login();
            });
            
            // Validação em tempo real do email
            const emailInput = loginForm.querySelector('#email');
            if (emailInput) {
                emailInput.addEventListener('input', () => {
                    this.validateEmailInput(emailInput);
                });
            }
        }

        // Cadastro
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.register();
            });
            
            // Validação em tempo real do email
            const regEmailInput = registerForm.querySelector('#reg-email');
            if (regEmailInput) {
                regEmailInput.addEventListener('input', () => {
                    this.validateEmailInput(regEmailInput);
                });
            }
        }

        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }

        // Excluir conta
        const deleteAccountBtn = document.getElementById('delete-account-btn');
        if (deleteAccountBtn) {
            deleteAccountBtn.addEventListener('click', () => {
                this.confirmDeleteAccount();
            });
        }

        // Validação no perfil
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
            
            const profileEmailInput = profileForm.querySelector('#profile-email-input');
            if (profileEmailInput) {
                profileEmailInput.addEventListener('input', () => {
                    this.validateEmailInput(profileEmailInput);
                });
            }
        }

        // Alterar senha
        const changePasswordForm = document.getElementById('change-password-form');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePassword();
            });
        }

        // Toggle password visibility
        this.setupPasswordToggle();
    }

    // Função para validar email em tempo real
    validateEmailInput(input) {
        const email = input.value;
        const formGroup = input.closest('.form-group');
        let helpText = formGroup.querySelector('.email-feedback');
        
        if (!helpText) {
            helpText = document.createElement('small');
            helpText.className = 'email-feedback';
            formGroup.appendChild(helpText);
        }
        
        if (!email) {
            helpText.textContent = '';
            helpText.className = 'email-feedback';
            input.style.borderColor = '';
            return;
        }
        
        if (this.isValidSenaiEmail(email)) {
            helpText.textContent = '✓ Email institucional válido';
            helpText.className = 'email-feedback valid';
            input.style.borderColor = 'var(--success)';
        } else {
            helpText.textContent = '✗ Use apenas @aluno.senai.br';
            helpText.className = 'email-feedback invalid';
            input.style.borderColor = 'var(--danger)';
        }
    }

    setupPasswordToggle() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        toggleButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const input = e.target.closest('.form-group').querySelector('input');
                const icon = e.target.closest('.toggle-password').querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
    }

    login() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me')?.checked;

        // Validação simples
        if (!email || !password) {
            this.showMessage('Por favor, preencha todos os campos', 'error');
            return;
        }

        // Valida email do SENAI
        if (!this.isValidSenaiEmail(email)) {
            this.showMessage('Use apenas email institucional @aluno.senai.br', 'error');
            return;
        }

        // Busca usuários
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Remove senha do objeto usuário
            const { password, ...userWithoutPassword } = user;
            
            // Salva sessão
            this.currentUser = userWithoutPassword;
            localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            
            if (rememberMe) {
                localStorage.setItem('rememberedEmail', email);
            }

            this.showMessage('Login realizado com sucesso!', 'success');
            
            // Redireciona após 1 segundo
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            this.showMessage('E-mail ou senha incorretos', 'error');
        }
    }

    register() {
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('reg-confirm-password').value;
        const terms = document.getElementById('terms')?.checked;

        // Validações
        if (!name || !email || !password || !confirmPassword) {
            this.showMessage('Por favor, preencha todos os campos', 'error');
            return;
        }

        // Valida email do SENAI
        if (!this.isValidSenaiEmail(email)) {
            this.showMessage('Use apenas email institucional @aluno.senai.br', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('A senha deve ter pelo menos 6 caracteres', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showMessage('As senhas não coincidem', 'error');
            return;
        }

        if (!terms) {
            this.showMessage('Você deve aceitar os termos de serviço', 'error');
            return;
        }

        // Verifica se usuário já existe
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.some(u => u.email === email)) {
            this.showMessage('Este e-mail já está cadastrado', 'error');
            return;
        }

        // Cria novo usuário
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password,
            createdAt: new Date().toISOString(),
            isAdmin: email === 'admin@aluno.senai.br' // Admin padrão
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Login automático
        const { password: _, ...userWithoutPassword } = newUser;
        this.currentUser = userWithoutPassword;
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));

        this.showMessage('Conta criada com sucesso!', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    updateProfile() {
        if (!auth.isAuthenticated()) return;

        const name = document.getElementById('profile-name-input').value;
        const email = document.getElementById('profile-email-input').value;
        const phone = document.getElementById('profile-phone').value;
        const address = document.getElementById('profile-address').value;

        // Valida email do SENAI
        if (!this.isValidSenaiEmail(email)) {
            this.showMessage('Use apenas email institucional @aluno.senai.br', 'error');
            return;
        }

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

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showMessage('Logout realizado com sucesso', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    confirmDeleteAccount() {
        if (confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
            this.deleteAccount();
        }
    }

    deleteAccount() {
        if (!this.currentUser) return;

        // Remove usuário da lista
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const updatedUsers = users.filter(u => u.email !== this.currentUser.email);
        localStorage.setItem('users', JSON.stringify(updatedUsers));

        // Remove dados do usuário
        localStorage.removeItem(`reservations_${this.currentUser.id}`);
        localStorage.removeItem(`favorites_${this.currentUser.id}`);
        localStorage.removeItem(`reviews_${this.currentUser.id}`);

        // Logout
        this.logout();
        
        this.showMessage('Conta excluída com sucesso', 'success');
    }

    updateUI() {
        const loginLink = document.getElementById('login-link');
        const perfilLink = document.getElementById('perfil-link');
        const adminLink = document.getElementById('admin-link');

        if (this.currentUser) {
            if (loginLink) loginLink.style.display = 'none';
            if (perfilLink) perfilLink.style.display = 'flex';
            
            // Mostra link admin se for administrador
            if (adminLink && this.currentUser.isAdmin) {
                adminLink.style.display = 'flex';
            }
        } else {
            if (loginLink) loginLink.style.display = 'flex';
            if (perfilLink) perfilLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'none';
        }

        // Atualiza perfil se na página de perfil
        this.updateProfilePage();
    }

    updateProfilePage() {
        if (!this.currentUser || !document.querySelector('.profile-container')) return;

        document.getElementById('profile-name').textContent = this.currentUser.name;
        document.getElementById('profile-email').textContent = this.currentUser.email;
        
        if (document.getElementById('profile-name-input')) {
            document.getElementById('profile-name-input').value = this.currentUser.name;
            document.getElementById('profile-email-input').value = this.currentUser.email;
            document.getElementById('profile-phone').value = this.currentUser.phone || '';
            document.getElementById('profile-address').value = this.currentUser.address || '';
        }

        // Atualiza estatísticas
        this.updateUserStats();
    }

    updateUserStats() {
        if (!this.currentUser) return;

        const userId = this.currentUser.id;
        
        // Reservas
        const reservations = JSON.parse(localStorage.getItem(`reservations_${userId}`) || '[]');
        document.getElementById('reservations-count').textContent = reservations.length;

        // Favoritos
        const favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
        document.getElementById('favorites-count').textContent = favorites.length;

        // Avaliações
        const allReviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const userReviews = allReviews.filter(r => r.userId === userId);
        document.getElementById('reviews-count').textContent = userReviews.length;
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

    isAuthenticated() {
        return this.currentUser !== null;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

// Inicializa sistema de autenticação
const auth = new AuthSystem();

// Tabs do perfil
document.addEventListener('DOMContentLoaded', () => {
    // Tabs do perfil
    const tabLinks = document.querySelectorAll('.profile-menu a[data-tab]');
    tabLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Ativa link
            tabLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Mostra tab correspondente
            const tabId = link.getAttribute('data-tab');
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });

    // Tabs admin
    const adminTabs = document.querySelectorAll('.admin-tab');
    adminTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Ativa tab
            adminTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Mostra conteúdo
            const tabId = tab.getAttribute('data-tab');
            document.querySelectorAll('.admin-tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });

    // Modal
    const modal = document.getElementById('book-modal');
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

    // Confirm modal
    const confirmModal = document.getElementById('confirm-modal');
    if (confirmModal) {
        document.getElementById('confirm-cancel').addEventListener('click', () => {
            confirmModal.classList.remove('active');
        });
    }
    
    // Carrega dados específicos da página
    if (document.getElementById('favorites-list')) {
        // Carrega favoritos se estiver na página de perfil
        setTimeout(() => {
            if (typeof reservationSystem !== 'undefined') {
                reservationSystem.loadFavorites();
                reservationSystem.loadUserReservations();
            }
            if (typeof reviewSystem !== 'undefined') {
                reviewSystem.loadUserReviews();
            }
        }, 500);
    }
});