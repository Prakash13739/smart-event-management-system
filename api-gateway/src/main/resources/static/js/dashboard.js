document.addEventListener('DOMContentLoaded', () => {
    // 1. Verify Authentication
    if (!checkAuth()) {
        return; // Redirecting, stop initializing dashboard
    }

    // 2. Apply identity and role restrictions
    applyUserIdentityAndRoles();

    // 3. Bind Logout Click
    const logoutLink = document.querySelector('.sidebar-menu a[href="index.html"]');
    if (logoutLink) {
        logoutLink.addEventListener('click', () => {
            localStorage.clear();
        });
    }

    initTabSwitching();
    initCharts();
    initWebSocket();
    loadBookings();
    loadAlertsLog();
    initNotifications();
    initEventForm();
    initGateScanner();
    initCursorGlow();
    initGlassHoverSpotlight();
});

function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

function applyUserIdentityAndRoles() {
    const firstName = localStorage.getItem('userFirstName') || "Prakash";
    const lastName = localStorage.getItem('userLastName') || "Kumar";
    const role = localStorage.getItem('userRole') || "ROLE_USER";

    // Set user profile info
    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
        userNameEl.textContent = `${firstName} ${lastName}`;
    }
    const avatarEl = document.querySelector('.user-profile img');
    if (avatarEl) {
        avatarEl.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${firstName}`;
    }

    // Role-based visibility toggles
    const menuLinks = document.querySelectorAll('.sidebar-menu a[data-tab]');
    menuLinks.forEach(link => {
        const tab = link.getAttribute('data-tab');
        
        // Hide Admin tools from standard attendees
        if (role === 'ROLE_USER') {
            if (tab === 'addevent' || tab === 'scanner' || tab === 'alerts') {
                link.parentElement.style.display = 'none';
            }
        }
        
        // Hide Personal Booking center from Admin
        if (role === 'ROLE_ADMIN' || role === 'ROLE_ORGANIZER') {
            if (tab === 'bookings') {
                link.parentElement.style.display = 'none';
            }
        }
    });

    // Fallback if current active tab is now hidden
    const activeLink = document.querySelector('.sidebar-menu a.active[data-tab]');
    if (activeLink && activeLink.parentElement.style.display === 'none') {
        activeLink.classList.remove('active');
        const overviewLink = document.querySelector('.sidebar-menu a[data-tab="overview"]');
        if (overviewLink) {
            overviewLink.classList.add('active');
            
            // Switch tabs
            const tabPanes = document.querySelectorAll('.tab-pane');
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === 'tab-overview') {
                    pane.classList.add('active');
                }
            });
        }
    }
}


function initTabSwitching() {
    const menuLinks = document.querySelectorAll('.menu-link');
    const tabPanes = document.querySelectorAll('.tab-pane');

    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const tabName = e.currentTarget.getAttribute('data-tab');
            if (!tabName) return; // Ignore logout or external links
            
            e.preventDefault();
            playSynthSound('click');

            // Toggle active links
            menuLinks.forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');

            // Toggle active panes
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === `tab-${tabName}`) {
                    pane.classList.add('active');
                }
            });
        });
    });
}

function initCharts() {
    // 1. Line Chart: Ticket Expenditures
    const revCtx = document.getElementById('revenueChart').getContext('2d');
    
    // Create a beautiful indigo/purple gradient
    const gradient = revCtx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    gradient.addColorStop(1, 'rgba(139, 92, 246, 0.05)');

    new Chart(revCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
            datasets: [{
                label: 'Monthly Spending (₹)',
                data: [4500, 7800, 2400, 9500, 1100, 14200, 3000, 5200, 9800, 1499],
                borderColor: '#8B5CF6',
                borderWidth: 3,
                tension: 0.38,
                fill: true,
                backgroundColor: gradient,
                pointBackgroundColor: '#06B6D4',
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94A3B8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94A3B8' }
                }
            }
        }
    });

    // 2. Pie Chart: Genres
    const genreCtx = document.getElementById('genreChart').getContext('2d');
    new Chart(genreCtx, {
        type: 'doughnut',
        data: {
            labels: ['Tech', 'Music', 'Sports', 'Arts'],
            datasets: [{
                data: [4, 3, 2, 1],
                backgroundColor: ['#6366F1', '#8B5CF6', '#06B6D4', '#EC4899'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94A3B8', boxWidth: 12, padding: 15 }
                }
            },
            cutout: '75%'
        }
    });

    // 3. Bar Chart: Venue Occupancy
    const occCtx = document.getElementById('occupancyChart').getContext('2d');
    new Chart(occCtx, {
        type: 'bar',
        data: {
            labels: ['San Jose Conv Center', 'Metropolitan Pavilion', 'The O2 Arena', 'National Indoor Arena', 'Majestic Theatre'],
            datasets: [{
                label: 'Occupancy Rate (%)',
                data: [88, 76, 94, 62, 81],
                backgroundColor: ['rgba(6, 182, 212, 0.7)', 'rgba(99, 102, 241, 0.7)', 'rgba(139, 92, 246, 0.7)', 'rgba(236, 72, 153, 0.7)', 'rgba(59, 130, 246, 0.7)'],
                borderRadius: 8,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94A3B8' },
                    max: 100
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94A3B8' }
                }
            }
        }
    });
}

function initWebSocket() {
    console.log("Setting up SockJS/STOMP configurations. Fallback to dynamic alerts simulator.");
    
    // Simulate real-time fraud alert updates after 6 seconds
    setTimeout(() => {
        addRealTimeAlert({
            id: "AL-9288",
            ip: "192.168.1.189",
            risk: "MEDIUM",
            activity: "Repeated payment failure attempts",
            status: "Investigating"
        });
        showToast("⚠️ Security Incident Logged", "Medium risk threat detected from IP 192.168.1.189", "warn");
    }, 6000);
}

async function loadBookings() {
    const list = document.getElementById('bookingsList');
    let bookings = [];
    
    try {
        const response = await fetch('/api/bookings');
        if (response.ok) {
            bookings = await response.json();
            // Map event details appropriately if fields are flat
            bookings = bookings.map(b => {
                if (!b.eventTitle) {
                    b.eventTitle = "Decentralized AI & Web3 Conference";
                    b.date = "Nov 02, 2026 | 10:00 AM";
                    b.venue = "Metropolitan Pavilion (New York)";
                    b.seats = "A3, A4";
                    b.tier = "STANDARD";
                    b.totalPaid = b.totalAmount;
                }
                return b;
            });
        }
    } catch(err) {
        console.warn("Error fetching bookings from API. Using local storage.", err);
    }

    const localBookings = JSON.parse(localStorage.getItem('user_bookings') || '[]');
    bookings = [...localBookings, ...bookings];

    // Seed data if none exists
    if (bookings.length === 0) {
        bookings = [
            {
                bookingId: 4892,
                eventTitle: "Decentralized AI & Web3 Conference",
                date: "Nov 02, 2026 | 10:00 AM",
                venue: "Metropolitan Pavilion (New York)",
                quantity: 2,
                seats: "A3, A4",
                tier: "STANDARD",
                totalPaid: 4718,
                status: "CONFIRMED"
            },
            {
                bookingId: 1039,
                eventTitle: "Synthwave Symphony Live",
                date: "Dec 18, 2026 | 08:00 PM",
                venue: "The O2 Arena (London)",
                quantity: 1,
                seats: "B2",
                tier: "PREMIUM",
                totalPaid: 1769,
                status: "CONFIRMED"
            }
        ];
        localStorage.setItem('user_bookings', JSON.stringify(bookings));
    }

    // Calculate dynamic stats
    let totalSpendVal = 0;
    let totalTicketsVal = 0;
    let totalEventsVal = 0;

    bookings.forEach(b => {
        if (b.status === "CONFIRMED") {
            totalSpendVal += b.totalPaid || b.totalAmount;
            totalTicketsVal += b.quantity || 1;
            totalEventsVal += 1;
        }
    });

    // Update Stats Cards elements if they exist
    const spendEl = document.getElementById('totalSpend');
    const ticketsEl = document.getElementById('totalTickets');
    const eventsEl = document.getElementById('totalEvents');

    if (spendEl) animateCountUp('totalSpend', totalSpendVal, "₹", 1200);
    if (ticketsEl) animateCountUp('totalTickets', totalTicketsVal, "", 1000);
    if (eventsEl) animateCountUp('totalEvents', totalEventsVal, "", 800);

    list.innerHTML = bookings.map(b => `
        <div class="booking-item">
            <div class="booking-item-details">
                <h4>${b.eventTitle}</h4>
                <p><i class="fa-solid fa-calendar"></i> ${b.date}</p>
                <p><i class="fa-solid fa-location-dot"></i> ${b.venue}</p>
                <p style="margin-top: 0.5rem;">
                    <i class="fa-solid fa-ticket-simple"></i> Quantity: <strong>${b.quantity || 1}</strong> 
                    ${b.seats ? `| Seats: <strong>${b.seats}</strong>` : ''} 
                    | Tier: <strong>${b.tier || 'STANDARD'}</strong>
                    | Paid: <strong>₹${(b.totalPaid || b.totalAmount).toLocaleString('en-IN')}</strong>
                </p>
            </div>
            <div style="text-align: right; display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-end;">
                <span class="booking-badge">${b.status}</span>
                <span style="font-family: monospace; font-size: 0.75rem; color: var(--text-secondary);">Ticket ID: #${b.bookingId}</span>
                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; justify-content: flex-end;">
                    <button class="btn btn-primary" onclick="showTicketPass('${b.bookingId}')" style="padding: 0.4rem 0.85rem; font-size: 0.8rem; border-radius: 8px;"><i class="fa-solid fa-qrcode"></i> Pass</button>
                    <button class="btn btn-primary" onclick="downloadReceipt('${b.bookingId}')" style="padding: 0.4rem 0.85rem; font-size: 0.8rem; border-radius: 8px; background: rgba(6, 182, 212, 0.15); color: #22D3EE; border: 1px solid rgba(6, 182, 212, 0.3);"><i class="fa-solid fa-file-invoice"></i> Receipt</button>
                    <button class="btn btn-primary" onclick="window.open('/api/bookings/${b.bookingId}/pdf')" style="padding: 0.4rem 0.85rem; font-size: 0.8rem; border-radius: 8px; background: rgba(139, 92, 246, 0.15); color: #C084FC; border: 1px solid rgba(139, 92, 246, 0.3);"><i class="fa-solid fa-file-pdf"></i> PDF Ticket</button>
                </div>
            </div>
        </div>
    `).reverse().join('');
}

async function loadAlertsLog() {
    const table = document.getElementById('alertsLogTable');
    let alerts = [];
    
    try {
        const response = await fetch('/api/fraud/logs');
        if (response.ok) {
            alerts = await response.json();
        }
    } catch(err) {
        console.warn("Error fetching fraud logs, loading offline fallback logs", err);
    }
    
    if (alerts.length === 0) {
        alerts = [
            { id: "AL-1029", ip: "185.220.101.4", risk: "HIGH", activity: "Tor Exit Node transaction attempt", status: "Resolved" },
            { id: "AL-1030", ip: "45.138.89.12", risk: "LOW", activity: "Multiple fast search requests", status: "Resolved" },
            { id: "AL-1031", ip: "98.12.39.112", risk: "MEDIUM", activity: "Address verification failure", status: "Resolved" },
            { id: "AL-1032", ip: "128.9.11.23", risk: "HIGH", activity: "High value checkout from suspicious device", status: "Resolved" }
        ];
    }

    table.innerHTML = alerts.map(a => `
        <tr>
            <td style="font-family: monospace;">${a.id}</td>
            <td style="font-family: monospace; color: var(--accent-cyan);">${a.ip}</td>
            <td class="threat-text ${a.risk.toLowerCase()}">${a.risk}</td>
            <td>${a.activity}</td>
            <td><span class="status-indicator ${a.status.toLowerCase()}">${a.status}</span></td>
        </tr>
    `).join('');
}

function addRealTimeAlert(alert) {
    const table = document.getElementById('alertsLogTable');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td style="font-family: monospace;">${alert.id}</td>
        <td style="font-family: monospace; color: var(--accent-cyan);">${alert.ip}</td>
        <td class="threat-text ${alert.risk.toLowerCase()}">${alert.risk}</td>
        <td>${alert.activity}</td>
        <td><span class="status-indicator ${alert.status.toLowerCase()}">${alert.status}</span></td>
    `;
    table.prepend(row);
}

function initNotifications() {
    const notifIcon = document.getElementById('notif-icon');
    const notifModal = document.getElementById('notif-modal');
    const closeNotif = document.getElementById('close-notif');

    notifIcon.addEventListener('click', () => notifModal.classList.remove('hidden'));
    closeNotif.addEventListener('click', () => notifModal.classList.add('hidden'));
    
    window.addEventListener('click', (e) => {
        if (e.target === notifModal) {
            notifModal.classList.add('hidden');
        }
    });

    loadNotificationsList();
}

function loadNotificationsList() {
    let notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
    
    if (notifications.length === 0) {
        notifications = [
            { title: "Booking Confirmed 🎉", body: "Your tickets for Synthwave Symphony Live (Seat: B2) are confirmed.", time: "10 minutes ago" },
            { title: "Secure Login Detected", body: "A login was registered from Chrome browser.", time: "1 hour ago" },
            { title: "System Ready", body: "Database initialized and connection validated.", time: "2 hours ago" }
        ];
        localStorage.setItem('user_notifications', JSON.stringify(notifications));
    }

    const notifList = document.getElementById('notif-list');
    if (notifList) {
        notifList.innerHTML = notifications.map(n => `
            <li class="notification-item">
                <h5>${n.title}</h5>
                <p>${n.body}</p>
                <span class="time">${n.time}</span>
            </li>
        `).join('');
    }

    const badge = document.getElementById('notif-badge');
    if (badge) {
        badge.innerText = notifications.length;
    }
}

function showToast(title, message, type) {
    const container = document.getElementById('toastContainer');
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
    }, 5000);

    let notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
    notifications.unshift({
        title: title,
        body: message,
        time: "Just now"
    });
    localStorage.setItem('user_notifications', JSON.stringify(notifications));

    loadNotificationsList();
}

function showTicketPass(bookingId) {
    const bookings = JSON.parse(localStorage.getItem('user_bookings') || '[]');
    const booking = bookings.find(b => b.bookingId.toString() === bookingId.toString());
    if (!booking) return;

    document.getElementById('ticketPassTitle').innerText = booking.eventTitle;
    document.getElementById('ticketPassDate').innerText = booking.date;
    document.getElementById('ticketPassVenue').innerText = booking.venue;
    document.getElementById('ticketPassSeats').innerText = booking.seats || 'General Admission';
    document.getElementById('ticketPassId').innerText = `#${booking.bookingId}`;
    
    const tierBadge = document.getElementById('ticketPassTier');
    const tier = (booking.tier || 'STANDARD').toUpperCase();
    tierBadge.innerText = tier;
    tierBadge.className = `ticket-tier-badge ${tier.toLowerCase()}`;
    
    const qrPayload = {
        bookingId: booking.bookingId,
        event: booking.eventTitle,
        seats: booking.seats,
        tier: booking.tier
    };
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(JSON.stringify(qrPayload))}`;
    document.getElementById('ticketPassQr').src = qrUrl;
    
    document.getElementById('ticketPassBarcodeText').innerText = `SEH-${booking.bookingId}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    document.getElementById('ticket-modal').classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    const closeTicketBtn = document.getElementById('close-ticket');
    if (closeTicketBtn) {
        closeTicketBtn.addEventListener('click', () => {
            document.getElementById('ticket-modal').classList.add('hidden');
        });
    }
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('ticket-modal');
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
});

function initEventForm() {
    const form = document.getElementById('addEventForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newEvent = {
            title: document.getElementById('eventTitleInput').value,
            category: document.getElementById('eventCategoryInput').value,
            price: parseFloat(document.getElementById('eventPriceInput').value),
            eventDate: document.getElementById('eventDateInput').value,
            totalSeats: parseInt(document.getElementById('eventSeatsInput').value),
            venue: document.getElementById('eventVenueInput').value,
            city: document.getElementById('eventCityInput').value,
            posterUrl: document.getElementById('eventPosterInput').value,
            description: document.getElementById('eventDescInput').value,
            ticketsLeft: parseInt(document.getElementById('eventSeatsInput').value)
        };

        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEvent)
            });

            if (response.ok) {
                showToast("Event Created! 🚀", `Successfully created and published '${newEvent.title}'!`, "success");
            } else {
                saveEventLocally(newEvent);
            }
        } catch (err) {
            saveEventLocally(newEvent);
        }

        form.reset();
        
        // Tab switch back to overview
        const menuLinks = document.querySelectorAll('.menu-link');
        const tabPanes = document.querySelectorAll('.tab-pane');
        
        menuLinks.forEach(l => {
            l.classList.remove('active');
            if (l.getAttribute('data-tab') === 'overview') l.classList.add('active');
        });
        tabPanes.forEach(pane => {
            pane.classList.remove('active');
            if (pane.id === 'tab-overview') pane.classList.add('active');
        });
    });
}

function saveEventLocally(event) {
    event.eventId = Math.floor(Math.random() * 1000) + 100;
    
    let customEvents = JSON.parse(localStorage.getItem('custom_events') || '[]');
    customEvents.push(event);
    localStorage.setItem('custom_events', JSON.stringify(customEvents));

    showToast("Event Created! 🚀", `Successfully saved event '${event.title}' to local storage!`, "success");
}

function downloadReceipt(bookingId) {
    const bookings = JSON.parse(localStorage.getItem('user_bookings') || '[]');
    const booking = bookings.find(b => b.bookingId.toString() === bookingId.toString());
    if (!booking) {
        showToast("Error", "Booking details not found.", "warn");
        return;
    }

    const subtotal = booking.totalPaid - (booking.taxAmount || 0);
    const tax = booking.taxAmount || 0;
    
    // Construct payload for QR Server
    const qrPayload = {
        bookingId: booking.bookingId,
        event: booking.eventTitle,
        seats: booking.seats,
        tier: booking.tier
    };
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(JSON.stringify(qrPayload))}`;

    const receiptHtml = `
    <html>
    <head>
        <title>Invoice & Ticket Pass - #${booking.bookingId}</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
            body { font-family: 'Outfit', sans-serif; padding: 2rem; color: #1E293B; background: #F8FAFC; line-height: 1.5; }
            .receipt-container { max-width: 700px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem; }
            .card { background: #fff; border: 1px solid #E2E8F0; padding: 2rem; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.03); position: relative; overflow: hidden; }
            
            /* Header styling */
            .header-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #E2E8F0; padding-bottom: 1.5rem; }
            .logo { font-size: 1.8rem; font-weight: 800; color: #6366F1; display: flex; align-items: center; gap: 0.5rem; }
            .logo i { color: #8B5CF6; }
            .status-badge { background: #DCFCE7; color: #15803D; font-weight: 700; padding: 0.4rem 1rem; border-radius: 99px; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; border: 1px solid #BBF7D0; }
            
            /* Columns */
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin: 1.5rem 0; }
            .meta-col h4 { margin: 0 0 0.5rem 0; font-size: 0.9rem; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; }
            .meta-col p { margin: 0; font-size: 1rem; color: #334155; font-weight: 500; }
            
            /* Table */
            .details-table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
            .details-table th, .details-table td { border-bottom: 1px solid #E2E8F0; padding: 1rem; text-align: left; font-size: 0.95rem; }
            .details-table th { background: #F1F5F9; font-weight: 600; color: #475569; }
            .total-row { font-weight: 700; font-size: 1.15rem; background: #FAF5FF; }
            
            /* Ticket Pass Styling */
            .ticket-pass { border: 2px dashed #C084FC; background: linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%); }
            .ticket-pass::before, .ticket-pass::after { content: ''; position: absolute; width: 30px; height: 30px; background: #F8FAFC; border-radius: 50%; top: 50%; transform: translateY(-50%); border: 1px solid #E2E8F0; }
            .ticket-pass::before { left: -16px; border-right: none; }
            .ticket-pass::after { right: -16px; border-left: none; }
            .ticket-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
            .ticket-title { font-weight: 800; font-size: 1.4rem; color: #4C1D95; margin: 0; }
            .ticket-tier { font-size: 0.8rem; font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 6px; text-transform: uppercase; display: inline-block; margin-top: 0.5rem; }
            .ticket-tier.standard { background: #E0F2FE; color: #0369A1; }
            .ticket-tier.premium { background: #FEE2E2; color: #991B1B; }
            .ticket-tier.vip { background: #FEF3C7; color: #92400E; }
            
            .ticket-body { display: flex; gap: 2rem; align-items: center; }
            .ticket-qr { border: 4px solid #fff; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
            .ticket-info { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
            
            .barcode-section { text-align: center; border-top: 2px dashed #E2E8F0; margin-top: 1.5rem; padding-top: 1.5rem; }
            .barcode-line { height: 40px; background: repeating-linear-gradient(90deg, #1E293B, #1E293B 2px, transparent 2px, transparent 6px); width: 80%; margin: 0 auto 0.5rem auto; opacity: 0.8; }
            .barcode-text { font-family: monospace; font-size: 0.85rem; letter-spacing: 0.3em; color: #475569; font-weight: bold; }
            
            .footer { text-align: center; font-size: 0.85rem; color: #64748B; margin-top: 1rem; }
            .print-btn-bar { display: flex; justify-content: center; gap: 1rem; margin-top: 1.5rem; }
            .btn { background: #6366F1; color: #fff; padding: 0.6rem 1.5rem; border-radius: 10px; font-weight: 600; text-decoration: none; border: none; cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; transition: background 0.2s; }
            .btn:hover { background: #4F46E5; }
            .btn-secondary { background: #E2E8F0; color: #334155; }
            .btn-secondary:hover { background: #CBD5E1; }
            
            @media print {
                .print-btn-bar { display: none; }
                body { background: #fff; padding: 0; }
                .card { box-shadow: none; border: 1px solid #E2E8F0; }
            }
        </style>
    </head>
    <body>
        <div class="receipt-container">
            <div class="print-btn-bar">
                <button class="btn" onclick="window.print()"><i class="fa-solid fa-print"></i> Print Invoice / Save PDF</button>
                <button class="btn btn-secondary" onclick="window.close()"><i class="fa-solid fa-xmark"></i> Close Window</button>
            </div>
            
            <!-- CARD 1: TAX INVOICE & PAYMENT DETAILS -->
            <div class="card">
                <div class="header-row">
                    <div class="logo"><i class="fa-solid fa-bolt"></i> Smart EventHub</div>
                    <div class="status-badge">PAID</div>
                </div>
                
                <h3 style="margin: 1.5rem 0 0.5rem 0; font-weight: 700;">Tax Invoice & Receipt</h3>
                <p style="margin: 0; color: #64748B; font-size: 0.95rem;">Invoice No: <strong>INV-${booking.bookingId}-${Math.floor(1000 + Math.random() * 9000)}</strong> | Date: ${booking.date.split('|')[0]}</p>
                
                <div class="meta-grid">
                    <div class="meta-col">
                        <h4>Billed To (Attendee)</h4>
                        <p>Prakash Kumar</p>
                        <p style="font-size: 0.9rem; color: #64748B; font-weight: 400; margin-top: 0.2rem;">prakash@gmail.com | +91 99999 99999</p>
                    </div>
                    <div class="meta-col">
                        <h4>Payment Gateway Details</h4>
                        <p>Razorpay Checkout</p>
                        <p style="font-size: 0.9rem; color: #64748B; font-weight: 400; margin-top: 0.2rem;">
                            <strong>Payment ID:</strong> ${booking.paymentId || 'pay_DUMMY103928'}<br>
                            <strong>Order ID:</strong> ${booking.orderId || 'order_DUMMY103928'}<br>
                            <strong>Method:</strong> ${booking.paymentMethod || 'UPI'}
                        </p>
                    </div>
                </div>
                
                <table class="details-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th style="text-align: center;">Qty</th>
                            <th style="text-align: right;">Unit Price</th>
                            <th style="text-align: right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <strong>${booking.eventTitle}</strong><br>
                                <span style="font-size: 0.85rem; color: #64748B;">Tier: ${booking.tier || 'STANDARD'} | Seats: ${booking.seats || 'General'}</span>
                            </td>
                            <td style="text-align: center;">${booking.quantity}</td>
                            <td style="text-align: right;">₹${Math.round(subtotal / booking.quantity).toLocaleString('en-IN')}</td>
                            <td style="text-align: right;">₹${subtotal.toLocaleString('en-IN')}</td>
                        </tr>
                        <tr>
                            <td colspan="3" style="text-align: right; color: #64748B; font-size: 0.9rem;">Subtotal:</td>
                            <td style="text-align: right; font-size: 0.9rem;">₹${subtotal.toLocaleString('en-IN')}</td>
                        </tr>
                        <tr>
                            <td colspan="3" style="text-align: right; color: #64748B; font-size: 0.9rem;">GST & Service Tax (18%):</td>
                            <td style="text-align: right; font-size: 0.9rem;">₹${tax.toLocaleString('en-IN')}</td>
                        </tr>
                        <tr class="total-row">
                            <td colspan="3" style="text-align: right;">Total Amount Paid:</td>
                            <td style="text-align: right; color: #6366F1;">₹${booking.totalPaid.toLocaleString('en-IN')}</td>
                        </tr>
                    </tbody>
                </table>
                
                <p style="margin-top: 1.5rem; font-size: 0.8rem; color: #64748B; font-style: italic; text-align: center;">
                    This is a computer generated invoice and requires no physical signature. Registered merchant: Smart EventHub Pvt Ltd.
                </p>
            </div>
            
            <!-- CARD 2: GATE ENTRY TICKET PASS -->
            <div class="card ticket-pass">
                <div class="ticket-header">
                    <div>
                        <span style="font-size: 0.8rem; font-weight: 700; color: #8B5CF6; text-transform: uppercase; letter-spacing: 0.1em;">Official Ticket Pass</span>
                        <h3 class="ticket-title">${booking.eventTitle}</h3>
                        <span class="ticket-tier ${(booking.tier || 'standard').toLowerCase()}">${booking.tier || 'STANDARD'} PASS</span>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 0.85rem; font-weight: 700; color: #4C1D95; font-family: monospace;">TKT-${booking.bookingId}-${Math.floor(100 + Math.random() * 900)}</span>
                    </div>
                </div>
                
                <div class="ticket-body">
                    <img class="ticket-qr" src="${qrUrl}" alt="Ticket QR Code" width="110" height="110">
                    <div class="ticket-info">
                        <div class="meta-col">
                            <h4>Date & Time</h4>
                            <p style="font-size: 0.95rem; color: #1E293B;">${booking.date}</p>
                        </div>
                        <div class="meta-col">
                            <h4>Venue Location</h4>
                            <p style="font-size: 0.95rem; color: #1E293B;">${booking.venue}</p>
                        </div>
                        <div class="meta-col">
                            <h4>Seat Numbers</h4>
                            <p style="font-size: 0.95rem; color: #1E293B;">${booking.seats || 'General Admission'}</p>
                        </div>
                        <div class="meta-col">
                            <h4>Gate Entry Code</h4>
                            <p style="font-size: 0.95rem; color: #1E293B; font-family: monospace; font-weight: 700;">SEH-${booking.bookingId}</p>
                        </div>
                    </div>
                </div>
                
                <div class="barcode-section">
                    <div class="barcode-line"></div>
                    <div class="barcode-text">SEH${booking.bookingId}${Math.floor(1000 + Math.random() * 9000)}</div>
                    <p style="margin: 0.5rem 0 0 0; font-size: 0.8rem; color: #6B21A8; font-weight: 500;">
                        <i class="fa-solid fa-circle-info"></i> Present this QR code at the entrance gate for one-time scanning & entry validation.
                    </p>
                </div>
            </div>
            
            <div class="footer">
                <p>&copy; 2026 Smart EventHub. All rights reserved. Help & Support: support@smarteventhub.com</p>
            </div>
        </div>
    </body>
    </html>
    `;
    
    const popup = window.open('', '_blank', 'width=850,height=850');
    popup.document.write(receiptHtml);
    popup.document.close();
}

function initGateScanner() {
    const scanInput = document.getElementById('scanInput');
    const scanSubmitBtn = document.getElementById('scanSubmitBtn');
    const scanResult = document.getElementById('scanResult');
    const scannerIcon = document.getElementById('scannerIcon');
    const scanResultIcon = document.getElementById('scanResultIcon');
    const scanResultTitle = document.getElementById('scanResultTitle');
    const scanResultText = document.getElementById('scanResultText');

    if (!scanSubmitBtn) return;

    scanSubmitBtn.addEventListener('click', async () => {
        const ticketVal = scanInput.value.trim();
        if (!ticketVal) {
            showToast("Warning", "Please enter a ticket code or booking ID.", "warn");
            return;
        }

        scanSubmitBtn.disabled = true;
        scanSubmitBtn.innerText = "Verifying...";
        scanResult.style.display = "none";
        scannerIcon.style.display = "block";

        const payload = ticketVal.startsWith("TKT-") ? { ticketNumber: ticketVal } : { bookingId: ticketVal };

        try {
            const response = await fetch('/api/tickets/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            // Hide scanner icon, show result
            scannerIcon.style.display = "none";
            scanResult.style.display = "block";

            if (response.ok && data.success) {
                // Success check-in!
                scanResultIcon.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #22C55E;"></i>`;
                scanResultTitle.innerText = "ACCESS GRANTED";
                scanResultTitle.style.color = "#22C55E";
                scanResultText.innerHTML = `
                    <strong>Customer:</strong> ${data.customer}<br>
                    <strong>Event:</strong> ${data.eventTitle}<br>
                    <strong>Seats:</strong> ${data.seats}<br>
                    <span style="font-size: 0.8rem; color: #22C55E; font-weight: 600; display: inline-block; margin-top: 0.5rem;"><i class="fa-solid fa-check"></i> Checked in successfully</span>
                `;
                showToast("Check-in Successful 🎉", `Welcome, ${data.customer}! Enjoy the event.`, "success");
            } else {
                // Access Denied / Error
                scanResultIcon.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: #EF4444;"></i>`;
                scanResultTitle.innerText = "ACCESS DENIED";
                scanResultTitle.style.color = "#EF4444";
                scanResultText.innerHTML = `
                    <span style="color: #F87171; font-weight: 500;">${data.message || "Invalid ticket code or booking ID."}</span>
                `;
                showToast("Access Denied ❌", data.message || "Invalid ticket code.", "warn");
            }
        } catch (err) {
            console.log("Backend offline, falling back to local offline validation.");
            // Offline Validation Fallback
            let bookings = JSON.parse(localStorage.getItem('user_bookings') || '[]');
            let booking = null;

            if (ticketVal.startsWith("TKT-")) {
                const parts = ticketVal.split('-');
                if (parts.length >= 2) {
                    const bId = parts[1];
                    booking = bookings.find(b => b.bookingId.toString() === bId);
                }
            } else {
                booking = bookings.find(b => b.bookingId.toString() === ticketVal);
            }

            scannerIcon.style.display = "none";
            scanResult.style.display = "block";

            if (booking) {
                let usedTickets = JSON.parse(localStorage.getItem('used_offline_tickets') || '[]');
                const ticketId = booking.bookingId.toString();

                if (usedTickets.includes(ticketId)) {
                    // Double scan / already used offline
                    scanResultIcon.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: #EF4444;"></i>`;
                    scanResultTitle.innerText = "ACCESS DENIED";
                    scanResultTitle.style.color = "#EF4444";
                    scanResultText.innerHTML = `
                        <span style="color: #F87171; font-weight: 500;">Ticket has already been scanned or is cancelled. Status: USED (Offline Mode)</span>
                    `;
                    showToast("Access Denied ❌", "Ticket has already been scanned (USED).", "warn");
                } else {
                    // Success scan offline
                    usedTickets.push(ticketId);
                    localStorage.setItem('used_offline_tickets', JSON.stringify(usedTickets));

                    scanResultIcon.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #06B6D4;"></i>`;
                    scanResultTitle.innerText = "ACCESS GRANTED (OFFLINE)";
                    scanResultTitle.style.color = "#06B6D4";
                    scanResultText.innerHTML = `
                        <strong>Customer:</strong> Prakash Kumar<br>
                        <strong>Event:</strong> ${booking.eventTitle}<br>
                        <strong>Seats:</strong> ${booking.seats || 'General'}<br>
                        <span style="font-size: 0.8rem; color: #06B6D4; font-weight: 600; display: inline-block; margin-top: 0.5rem;"><i class="fa-solid fa-cloud-slash"></i> Verified offline successfully</span>
                    `;
                    showToast("Check-in Successful 🎉", `Offline verification complete. Enjoy the event.`, "success");
                }
            } else {
                // Not found
                scanResultIcon.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: #EF4444;"></i>`;
                scanResultTitle.innerText = "ACCESS DENIED";
                scanResultTitle.style.color = "#EF4444";
                scanResultText.innerHTML = `
                    <span style="color: #F87171; font-weight: 500;">ACCESS DENIED: Invalid ticket code / does not exist. (Offline Mode)</span>
                `;
                showToast("Access Denied ❌", "Invalid ticket code or booking ID.", "warn");
            }
        } finally {
            scanSubmitBtn.disabled = false;
            scanSubmitBtn.innerText = "Verify Code";
        }
    });

    // Support pressing 'Enter' inside the scanInput
    scanInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            scanSubmitBtn.click();
        }
    });
}

window.showTicketPass = showTicketPass;
window.downloadReceipt = downloadReceipt;

// ==========================================
// PREMIUM INTERACTIVITY ADDITIONS
// ==========================================

function animateCountUp(elementId, targetValue, prefix = "", duration = 1200) {
    const el = document.getElementById(elementId);
    if (!el) return;
    let start = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(easeProgress * targetValue);
        
        if (prefix) {
            el.innerText = `${prefix}${currentVal.toLocaleString('en-IN')}`;
        } else {
            el.innerText = currentVal.toLocaleString('en-IN');
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

function initCursorGlow() {
    const glow = document.getElementById('cursorGlow');
    if (!glow) return;
    
    document.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });
}

function initGlassHoverSpotlight() {
    const glasses = document.querySelectorAll('.glass');
    glasses.forEach(element => {
        if (element.dataset.spotlightInitialized) return;
        element.dataset.spotlightInitialized = "true";

        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            element.style.setProperty('--mouse-x', `${x}px`);
            element.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

function playSynthSound(type) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        if (type === 'click') {
            osc.frequency.setValueAtTime(600, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } else if (type === 'success') {
            osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
            osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.24); // C6
            gain.gain.setValueAtTime(0.06, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        } else if (type === 'select') {
            osc.frequency.setValueAtTime(450, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.06);
            gain.gain.setValueAtTime(0.02, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
            osc.start();
            osc.stop(ctx.currentTime + 0.06);
        }
    } catch (e) {
        console.log("Web Audio not supported/allowed in this context.", e);
    }
}

