/* Library Management System JavaScript Logic */

const app = {
    // ---- Constants & State ----
    STORAGE_USERS: 'lms_users',
    STORAGE_BOOKS: 'lms_books',
    STORAGE_SESSION: 'lms_session',
    STORAGE_THEME: 'lms_theme',
    
    // Sample Initial Data
    initialBooks: [
        { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', isAvailable: true, borrowerId: null, dueDate: null },
        { id: 2, title: '1984', author: 'George Orwell', category: 'Sci-Fi', isAvailable: true, borrowerId: null, dueDate: null },
        { id: 3, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', isAvailable: false, borrowerId: 'user1', dueDate: '2026-04-10' },
        { id: 4, title: 'Moby-Dick', author: 'Herman Melville', category: 'Fiction', isAvailable: true, borrowerId: null, dueDate: null },
        { id: 5, title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Fiction', isAvailable: true, borrowerId: null, dueDate: null }
    ],
    
    // Category Icons
    categoryIcons: {
        'Fiction': '🎭',
        'Sci-Fi': '🚀',
        'History': '🏛️',
        'Science': '🧬',
        'Other': '📚'
    },
    
    initialUsers: [
        { id: 'user1', username: 'john_doe', password: 'password123', role: 'user' }
    ],

    // Local State
    users: [],
    books: [],
    session: null,

    // ---- Initialization ----
    init() {
        this.loadData();
        this.bindEvents();
        
        // Initialize Theme
        const storedTheme = localStorage.getItem(this.STORAGE_THEME) || 'light';
        document.documentElement.setAttribute('data-theme', storedTheme);
        this.updateThemeIcon(storedTheme);

        // Check session and route accordingly
        if (this.session) {
            if (this.session.role === 'admin') {
                this.navigateTo('admin-dashboard');
            } else {
                this.navigateTo('user-dashboard');
            }
        } else {
            this.navigateTo('landing');
        }
    },

    loadData() {
        // Load Users
        const storedUsers = localStorage.getItem(this.STORAGE_USERS);
        if (storedUsers) {
            this.users = JSON.parse(storedUsers);
        } else {
            this.users = [...this.initialUsers];
            this.saveUsers();
        }

        // Load Books
        const storedBooks = localStorage.getItem(this.STORAGE_BOOKS);
        if (storedBooks) {
            this.books = JSON.parse(storedBooks);
        } else {
            this.books = [...this.initialBooks];
            this.saveBooks();
        }

        // Load Session
        const storedSession = localStorage.getItem(this.STORAGE_SESSION);
        if (storedSession) {
            this.session = JSON.parse(storedSession);
        }
    },

    saveUsers() { localStorage.setItem(this.STORAGE_USERS, JSON.stringify(this.users)); },
    saveBooks() { localStorage.setItem(this.STORAGE_BOOKS, JSON.stringify(this.books)); },
    saveSession() { 
        if (this.session) {
            localStorage.setItem(this.STORAGE_SESSION, JSON.stringify(this.session));
        } else {
            localStorage.removeItem(this.STORAGE_SESSION);
        }
    },

    // ---- Navigation & UI ----
    navigateTo(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(v => {
            v.classList.add('hidden');
            v.classList.remove('active');
        });
        
        // Show target view
        const target = document.getElementById(`view-${viewId}`);
        if(target) {
            target.classList.remove('hidden');
            target.classList.add('active');
        }

        // Handle Navbar visibility
        const navbar = document.getElementById('navbar');
        if (viewId === 'landing' || viewId.startsWith('auth-')) {
            navbar.classList.add('hidden');
        } else {
            navbar.classList.remove('hidden');
            document.getElementById('current-username').textContent = `Hello, ${this.session?.username || 'Guest'}`;
        }

        // Render specific view data
        if (viewId === 'admin-dashboard') this.renderAdminDashboard();
        if (viewId === 'user-dashboard') this.renderUserDashboard();
    },

    showToast(message, type = 'info') {
        const toast = document.getElementById('notification-toast');
        const msgEl = document.getElementById('notification-message');
        
        // Remove existing classes
        toast.className = '';
        
        msgEl.textContent = message;
        toast.classList.add('show', `toast-${type}`);
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    // ---- Authentication ----
    loginAdmin(e) {
        e.preventDefault();
        const user = document.getElementById('admin-username').value;
        const pass = document.getElementById('admin-password').value;
        const errorEl = document.getElementById('admin-login-error');

        // Hardcoded admin credentials
        if (user === 'badal_sharma' && pass === 'badal0936') {
            this.session = { id: 'admin', username: 'admin', role: 'admin' };
            this.saveSession();
            errorEl.classList.add('hidden');
            e.target.reset();
            this.showToast('Welcome back, Admin!', 'success');
            this.navigateTo('admin-dashboard');
        } else {
            errorEl.textContent = 'Invalid admin credentials.';
            errorEl.classList.remove('hidden');
        }
    },

    loginUser(e) {
        e.preventDefault();
        const user = document.getElementById('user-login-username').value;
        const pass = document.getElementById('user-login-password').value;
        const errorEl = document.getElementById('user-login-error');

        const foundUser = this.users.find(u => u.username === user && u.password === pass);
        if (foundUser) {
            this.session = { id: foundUser.id, username: foundUser.username, role: 'user' };
            this.saveSession();
            errorEl.classList.add('hidden');
            e.target.reset();
            this.showToast(`Welcome back, ${foundUser.username}!`, 'success');
            this.navigateTo('user-dashboard');
        } else {
            errorEl.textContent = 'Invalid username or password.';
            errorEl.classList.remove('hidden');
        }
    },

    signupUser(e) {
        e.preventDefault();
        const user = document.getElementById('user-signup-username').value.trim();
        const pass = document.getElementById('user-signup-password').value;
        const errorEl = document.getElementById('user-signup-error');

        if (this.users.some(u => u.username === user)) {
            errorEl.textContent = 'Username already exists.';
            errorEl.classList.remove('hidden');
            return;
        }

        const newUser = {
            id: 'user_' + Date.now(),
            username: user,
            password: pass,
            role: 'user'
        };

        this.users.push(newUser);
        this.saveUsers();
        
        // Auto-login
        this.session = { id: newUser.id, username: newUser.username, role: 'user' };
        this.saveSession();
        
        errorEl.classList.add('hidden');
        e.target.reset();
        this.showToast('Account created successfully!', 'success');
        this.navigateTo('user-dashboard');
    },

    logout() {
        this.session = null;
        this.saveSession();
        this.navigateTo('landing');
        this.showToast('Logged out successfully.', 'info');
    },

    // ---- Admin Functions ----
    renderAdminDashboard() {
        // Update stats
        const total = this.books.length;
        const available = this.books.filter(b => b.isAvailable).length;
        const borrowed = total - available;

        document.getElementById('stat-total-books').textContent = total;
        document.getElementById('stat-borrowed-books').textContent = borrowed;
        document.getElementById('stat-available-books').textContent = available;

        this.renderAdminAllBooks(this.books);
        this.renderAdminBorrowedBooks();
    },

    renderAdminAllBooks(bookList) {
        const tbody = document.querySelector('#table-admin-books tbody');
        tbody.innerHTML = '';

        if(bookList.length === 0){
            tbody.innerHTML = `<tr><td colspan="5" class="text-center">No books found.</td></tr>`;
            return;
        }

        bookList.forEach(book => {
            const tr = document.createElement('tr');
            const statusBadge = book.isAvailable 
                ? '<span class="badge badge-success">Available</span>'
                : '<span class="badge badge-warning">Borrowed</span>';
            
            tr.innerHTML = `
                <td>#${book.id}</td>
                <td style="font-weight: 600">${book.title}</td>
                <td>${book.author}</td>
                <td>${statusBadge}</td>
                <td>
                    ${book.isAvailable ? `<button class="btn btn-secondary" onclick="app.editBook(${book.id})" style="padding: 0.25rem 0.5rem; margin-right: 0.5rem; font-size: 0.75rem;">Edit</button>
                    <button class="btn btn-danger" onclick="app.deleteBook(${book.id})" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">Delete</button>` : `<span style="font-size: 0.75rem; color: var(--text-light)">Issued to: ${book.borrowerId || 'Unknown'}</span>`}
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    renderAdminBorrowedBooks() {
        const tbody = document.querySelector('#table-admin-borrowed tbody');
        tbody.innerHTML = '';
        
        const borrowedBooks = this.books.filter(b => !b.isAvailable);
        
        if (borrowedBooks.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center">No books currently borrowed.</td></tr>`;
            return;
        }

        borrowedBooks.forEach(book => {
            // Find borrower name
            const borrower = this.users.find(u => u.id === book.borrowerId)?.username || book.borrowerId;
            const isOverdue = new Date(book.dueDate) < new Date();
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${book.id}</td>
                <td style="font-weight: 500">${book.title}</td>
                <td>${borrower}</td>
                <td>${new Date(book.dueDate).toLocaleDateString()}</td>
                <td>${isOverdue ? '<span class="badge badge-danger">Overdue</span>' : '<span class="badge badge-success">On Time</span>'}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    handleAdminSearch() {
        const term = document.getElementById('admin-search').value.toLowerCase();
        const category = document.getElementById('admin-category-filter').value;
        const filtered = this.books.filter(b => 
            (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)) &&
            (category === 'all' || b.category === category)
        );
        this.renderAdminAllBooks(filtered);
    },

    showAddBookModal() {
        document.getElementById('form-book').reset();
        document.getElementById('book-id').value = '';
        document.getElementById('modal-book-title').textContent = 'Add New Book';
        document.getElementById('modal-book').classList.remove('hidden');
    },

    closeBookModal() {
        document.getElementById('modal-book').classList.add('hidden');
    },

    saveBook(e) {
        e.preventDefault();
        const idInput = document.getElementById('book-id').value;
        const title = document.getElementById('book-title').value.trim();
        const author = document.getElementById('book-author').value.trim();
        const category = document.getElementById('book-category').value;

        if (idInput) {
            // Edit mode
            const book = this.books.find(b => b.id == idInput);
            if (book) {
                book.title = title;
                book.author = author;
                book.category = category;
                this.showToast('Book updated successfully.', 'success');
            }
        } else {
            // Add mode
            const newId = this.books.length > 0 ? Math.max(...this.books.map(b => b.id)) + 1 : 1;
            this.books.push({
                id: newId,
                title: title,
                author: author,
                category: category,
                isAvailable: true,
                borrowerId: null,
                dueDate: null
            });
            this.showToast('Book added successfully.', 'success');
        }

        this.saveBooks();
        this.renderAdminDashboard();
        this.closeBookModal();
    },

    editBook(id) {
        const book = this.books.find(b => b.id === id);
        if(!book) return;

        document.getElementById('book-id').value = book.id;
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-author').value = book.author;
        document.getElementById('book-category').value = book.category || 'Other';
        document.getElementById('modal-book-title').textContent = 'Edit Book';
        document.getElementById('modal-book').classList.remove('hidden');
    },

    deleteBook(id) {
        if (confirm('Are you sure you want to delete this book?')) {
            this.books = this.books.filter(b => b.id !== id);
            this.saveBooks();
            this.renderAdminDashboard();
            this.showToast('Book deleted.', 'info');
        }
    },

    switchAdminTab(e) {
        if(!e.target.classList.contains('tab-btn')) return;
        
        // Update tabs
        document.querySelectorAll('#view-admin-dashboard .tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Update content
        document.querySelectorAll('#view-admin-dashboard .tab-content').forEach(c => c.classList.add('hidden'));
        document.getElementById(e.target.dataset.tab).classList.remove('hidden');
    },

    // ---- User Functions ----
    renderUserDashboard() {
        const myBooks = this.books.filter(b => b.borrowerId === this.session.id);
        
        // Update stats
        document.getElementById('stat-user-borrowed').textContent = `${myBooks.length} / 3`;
        
        // Check deadlines
        const deadlineCard = document.getElementById('stat-user-deadline');
        const deadlineText = document.getElementById('stat-user-deadline-text');
        
        // Find closest deadline
        if (myBooks.length > 0) {
            const sortedByDate = [...myBooks].sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
            const closest = sortedByDate[0];
            const msDiff = new Date(closest.dueDate) - new Date();
            const daysLeft = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            
            if (daysLeft < 0) {
                deadlineText.textContent = `Overdue: ${closest.title}`;
                deadlineCard.classList.remove('hidden');
                // Optional alert for overdue
            } else if (daysLeft <= 3) {
                deadlineText.textContent = `Due in ${daysLeft} days: ${closest.title}`;
                deadlineCard.classList.remove('hidden');
            } else {
                deadlineCard.classList.add('hidden');
            }
        } else {
            deadlineCard.classList.add('hidden');
        }

        this.renderUserAvailable(this.books.filter(b => b.isAvailable));
        this.renderUserBorrowed(myBooks);
    },

    renderUserAvailable(bookList) {
        const grid = document.getElementById('grid-user-available');
        grid.innerHTML = '';

        if(bookList.length === 0){
            grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-light); padding: 2rem;">No available books match your search.</p>`;
            return;
        }

        bookList.forEach(book => {
            const icon = this.categoryIcons[book.category] || '📚';

            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `
                <div class="book-icon">${icon}</div>
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">By ${book.author}</p>
                <p style="font-size: 0.75rem; color: var(--text-light); margin-top: -0.5rem; margin-bottom: 1rem;">${book.category || 'Other'}</p>
                <div class="book-footer">
                    <span class="badge badge-success">Available</span>
                    <button class="btn btn-primary" onclick="app.showBorrowModal(${book.id})">Borrow</button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    renderUserBorrowed(myBooks) {
        const tbody = document.querySelector('#table-user-borrowed tbody');
        tbody.innerHTML = '';

        if(myBooks.length === 0){
            tbody.innerHTML = `<tr><td colspan="4" class="text-center">You haven't borrowed any books yet.</td></tr>`;
            return;
        }

        myBooks.forEach(book => {
            const isOverdue = new Date(book.dueDate) < new Date();
            const dateStr = new Date(book.dueDate).toLocaleDateString();

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 500">${book.title}</td>
                <td>${book.author}</td>
                <td><span class="${isOverdue ? 'text-danger' : ''}">${dateStr} ${isOverdue ? '(Overdue)' : ''}</span></td>
                <td><button class="btn btn-secondary" onclick="app.returnBook(${book.id})">Return Book</button></td>
            `;
            tbody.appendChild(tr);
        });
    },

    handleUserSearch() {
        const term = document.getElementById('user-search').value.toLowerCase();
        const category = document.getElementById('user-category-filter').value;
        const availableBooks = this.books.filter(b => b.isAvailable);
        
        const filtered = availableBooks.filter(b => 
            (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)) &&
            (category === 'all' || b.category === category)
        );
        this.renderUserAvailable(filtered);
    },

    showBorrowModal(bookId) {
        // Enforce max 3 books limit
        const myBooks = this.books.filter(b => b.borrowerId === this.session.id);
        if (myBooks.length >= 3) {
            this.showToast('You have reached the maximum borrow limit (3 books). Please return a book first.', 'error');
            return;
        }

        const book = this.books.find(b => b.id === bookId);
        if(!book) return;

        document.getElementById('borrow-book-id').value = book.id;
        document.getElementById('borrow-book-info').innerHTML = `
            <p><strong>Title:</strong> ${book.title}</p>
            <p><strong>Author:</strong> ${book.author}</p>
        `;
        
        // Set default date to 14 days from now
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 14);
        document.getElementById('borrow-deadline').value = defaultDate.toISOString().split('T')[0];
        
        // Set min date to today
        document.getElementById('borrow-deadline').min = new Date().toISOString().split('T')[0];

        document.getElementById('modal-borrow').classList.remove('hidden');
    },

    closeBorrowModal() {
        document.getElementById('modal-borrow').classList.add('hidden');
    },

    confirmBorrow(e) {
        e.preventDefault();
        const bookId = parseInt(document.getElementById('borrow-book-id').value);
        const deadline = document.getElementById('borrow-deadline').value;

        const book = this.books.find(b => b.id === bookId);
        if (book && book.isAvailable) {
            book.isAvailable = false;
            book.borrowerId = this.session.id;
            book.dueDate = deadline;
            
            this.saveBooks();
            this.showToast(`Successfully borrowed "${book.title}".`, 'success');
            this.renderUserDashboard();
            this.closeBorrowModal();

            // Clear search explicitly
            document.getElementById('user-search').value = '';
        }
    },

    returnBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (book && book.borrowerId === this.session.id) {
            book.isAvailable = true;
            book.borrowerId = null;
            book.dueDate = null;

            this.saveBooks();
            this.showToast(`Returned "${book.title}". Thank you!`, 'success');
            this.renderUserDashboard();
        }
    },

    switchUserTab(e) {
        if(!e.target.classList.contains('tab-btn')) return;
        
        // Update tabs
        document.querySelectorAll('#view-user-dashboard .tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Update content
        document.querySelectorAll('#view-user-dashboard .tab-content').forEach(c => c.classList.add('hidden'));
        document.getElementById(e.target.dataset.tab).classList.remove('hidden');
    },

    // ---- Theme & Appearance ----
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem(this.STORAGE_THEME, newTheme);
        this.updateThemeIcon(newTheme);
    },

    updateThemeIcon(theme) {
        const moon = document.querySelector('.icon-moon');
        const sun = document.querySelector('.icon-sun');
        if (theme === 'dark') {
            moon.classList.add('hidden');
            sun.classList.remove('hidden');
        } else {
            sun.classList.add('hidden');
            moon.classList.remove('hidden');
        }
    },

    // ---- Event Binding ----
    bindEvents() {
        // Auth Forms
        document.getElementById('form-admin-login').addEventListener('submit', this.loginAdmin.bind(this));
        document.getElementById('form-user-login').addEventListener('submit', this.loginUser.bind(this));
        document.getElementById('form-user-signup').addEventListener('submit', this.signupUser.bind(this));
        
        // Global
        document.getElementById('btn-logout').addEventListener('click', this.logout.bind(this));
        document.getElementById('theme-toggle').addEventListener('click', this.toggleTheme.bind(this));

        // Admin
        document.getElementById('form-book').addEventListener('submit', this.saveBook.bind(this));
        document.getElementById('admin-search').addEventListener('input', this.handleAdminSearch.bind(this));
        document.getElementById('admin-category-filter').addEventListener('change', this.handleAdminSearch.bind(this));
        document.querySelector('#view-admin-dashboard .dashboard-tabs').addEventListener('click', this.switchAdminTab.bind(this));

        // User
        document.getElementById('form-borrow').addEventListener('submit', this.confirmBorrow.bind(this));
        document.getElementById('user-search').addEventListener('input', this.handleUserSearch.bind(this));
        document.getElementById('user-category-filter').addEventListener('change', this.handleUserSearch.bind(this));
        document.querySelector('#view-user-dashboard .dashboard-tabs').addEventListener('click', this.switchUserTab.bind(this));
    }
};

// Initialize App on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
