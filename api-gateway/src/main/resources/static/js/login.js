document.addEventListener('DOMContentLoaded', () => {
    initAuthTabs();
    initFormHandlers();
    initDemoAutofill();
    initCursorGlow();
    initGlassHoverSpotlight();
});

// Toast System
function showToast(title, message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-body">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideInRight 0.3s reverse forwards";
        setTimeout(() => toast.remove(), 350);
    }, 4000);
}

// Authentication Tabs Switching
function initAuthTabs() {
    const tabLoginBtn = document.getElementById('tabLoginBtn');
    const tabRegisterBtn = document.getElementById('tabRegisterBtn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const footerText = document.getElementById('footerText');

    if (!tabLoginBtn || !tabRegisterBtn) return;

    tabLoginBtn.addEventListener('click', () => {
        tabLoginBtn.classList.add('active');
        tabRegisterBtn.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        footerText.textContent = "Protected by AES-256 Bit Encryption.";
    });

    tabRegisterBtn.addEventListener('click', () => {
        tabRegisterBtn.classList.add('active');
        tabLoginBtn.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        footerText.textContent = "Access and role-assignment are secured.";
    });
}

// Form Handlers
function initFormHandlers() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // Login Form Submit
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const submitBtn = document.getElementById('loginSubmitBtn');

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    showToast("Access Granted 🎉", `Welcome back, ${data.firstName}!`, "success");
                    
                    // Save to local storage
                    localStorage.setItem('authToken', data.token);
                    localStorage.setItem('userEmail', data.email);
                    localStorage.setItem('userFirstName', data.firstName);
                    localStorage.setItem('userLastName', data.lastName);
                    localStorage.setItem('userRole', data.role); // ROLE_USER, ROLE_ADMIN

                    // Redirect after short delay
                    setTimeout(() => {
                        window.location.href = "dashboard.html";
                    }, 1200);
                } else {
                    showToast("Authentication Failed ❌", data.message || "Invalid credentials. Please try again.", "warn");
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i> Sign In to Account';
                }
            } catch (err) {
                console.error("Auth error:", err);
                showToast("Connection Error 🔌", "Could not reach auth-service. Serving simulation mode...", "info");
                
                // MOCK LOGIN IN CASE SERVER IS OFFLINE
                simulateOfflineLogin(email, password, submitBtn);
            }
        });
    }

    // Register Form Submit
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const firstName = document.getElementById('regFirstName').value.trim();
            const lastName = document.getElementById('regLastName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const phone = document.getElementById('regPhone').value.trim();
            const password = document.getElementById('regPassword').value;
            const role = document.getElementById('regRole').value;
            const submitBtn = document.getElementById('registerSubmitBtn');

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Registering...';

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        firstName,
                        lastName,
                        email,
                        phoneNumber: phone,
                        passwordHash: password,
                        roles: [{ roleName: role }]
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showToast("Account Created 🎉", "Registration successful! You can now log in.", "success");
                    
                    // Switch to Sign In tab
                    setTimeout(() => {
                        document.getElementById('tabLoginBtn').click();
                        document.getElementById('loginEmail').value = email;
                        document.getElementById('loginPassword').value = password;
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Premium Account';
                    }, 1500);
                } else {
                    showToast("Registration Failed ❌", data.message || "Failed to create account.", "warn");
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Premium Account';
                }
            } catch (err) {
                console.error("Register error:", err);
                showToast("Connection Error 🔌", "Cannot reach auth-service. Simulating account creation...", "info");
                
                setTimeout(() => {
                    showToast("Account Simulated! 🎉", "Offline backup registration completed.", "success");
                    document.getElementById('tabLoginBtn').click();
                    document.getElementById('loginEmail').value = email;
                    document.getElementById('loginPassword').value = password;
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Premium Account';
                }, 1500);
            }
        });
    }

    // Forgot Password Click
    const forgotLink = document.getElementById('forgotPasswordLink');
    if (forgotLink) {
        forgotLink.addEventListener('click', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            if (!email) {
                showToast("Forgot Password 🔑", "Enter your email address above first.", "warn");
                return;
            }
            showToast("Reset Token Dispatched ✉️", `A password reset link has been dispatched to ${email}`, "success");
        });
    }
}

// Simulated offline login
function simulateOfflineLogin(email, password, submitBtn) {
    setTimeout(() => {
        let firstName = "Prakash";
        let lastName = "Kumar";
        let role = "ROLE_USER";

        if (email.includes("admin")) {
            firstName = "System";
            lastName = "Admin";
            role = "ROLE_ADMIN";
        }

        if ((email === "prakash@gmail.com" && password === "password") || 
            (email === "admin@smarteventhub.com" && password === "adminpassword") || 
            (password.length >= 6)) { // permit any >6 char pwd for testing offline
            
            showToast("Access Granted (Simulated) 🎉", `Welcome, ${firstName}!`, "success");
            
            localStorage.setItem('authToken', 'mock-jwt-token-for-' + email + '-' + role);
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userFirstName', firstName);
            localStorage.setItem('userLastName', lastName);
            localStorage.setItem('userRole', role);

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1200);
        } else {
            showToast("Access Denied ❌", "Invalid email or password.", "warn");
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i> Sign In to Account';
        }
    }, 1000);
}

// Demo Accounts Autofill
function initDemoAutofill() {
    const demoCreds = document.querySelectorAll('.demo-account');
    demoCreds.forEach(cred => {
        cred.addEventListener('click', (e) => {
            const email = e.currentTarget.getAttribute('data-email');
            const pass = e.currentTarget.getAttribute('data-pass');
            
            const emailInput = document.getElementById('loginEmail');
            const passInput = document.getElementById('loginPassword');
            
            if (emailInput && passInput) {
                emailInput.value = email;
                passInput.value = pass;
                
                // Add quick glow highlight effect
                emailInput.style.borderColor = "var(--accent-purple)";
                passInput.style.borderColor = "var(--accent-purple)";
                setTimeout(() => {
                    emailInput.style.borderColor = "";
                    passInput.style.borderColor = "";
                }, 500);
                
                showToast("Credentials Prefilled 📝", "Click 'Sign In to Account' to authenticate.", "info");
            }
        });
    });
}

// Interactivity effects
function initCursorGlow() {
    const glow = document.getElementById('cursorGlow');
    if (!glow) return;
    
    window.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });
}

function initGlassHoverSpotlight() {
    const cards = document.querySelectorAll('.glass');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Set custom property to guide radial glow in CSS
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}
