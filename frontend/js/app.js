document.addEventListener('DOMContentLoaded', () => {
    // Initial fetch of events
    fetchEvents();
    initEventListeners();
    initCursorGlow();
    initGlassHoverSpotlight();
    updateNavbarAuth();
});

function updateNavbarAuth() {
    const token = localStorage.getItem('authToken');
    const firstName = localStorage.getItem('userFirstName');
    const authBtn = document.querySelector('.nav-links a.btn-primary');
    
    if (token && firstName && authBtn) {
        authBtn.innerHTML = `<i class="fa-solid fa-user-astronaut"></i> Hi, ${firstName}`;
        authBtn.style.background = "var(--grad-primary)";
    }
}

// Mock Events Data (Highly detailed and premium content)
let eventsData = [
    {
        eventId: 1,
        title: "Silicon Valley Tech Summit 2026",
        category: "Tech",
        date: "Oct 15, 2026 | 09:00 AM",
        venue: "San Jose Convention Center",
        city: "Silicon Valley",
        price: 999,
        posterUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80",
        ticketsLeft: 42
    },
    {
        eventId: 2,
        title: "Decentralized AI & Web3 Conference",
        category: "Tech",
        date: "Nov 02, 2026 | 10:00 AM",
        venue: "Metropolitan Pavilion",
        city: "New York",
        price: 1999,
        posterUrl: "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?auto=format&fit=crop&w=600&q=80",
        ticketsLeft: 18
    },
    {
        eventId: 3,
        title: "Synthwave Symphony Live",
        category: "Music",
        date: "Dec 18, 2026 | 08:00 PM",
        venue: "The O2 Arena",
        city: "London",
        price: 1499,
        posterUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
        ticketsLeft: 120
    },
    {
        eventId: 4,
        title: "Championship Volleyball Finals",
        category: "Sports",
        date: "Sep 05, 2026 | 04:00 PM",
        venue: "National Indoor Arena",
        city: "Mumbai",
        price: 499,
        posterUrl: "https://images.unsplash.com/photo-1592656094270-b9bd3b242e2b?auto=format&fit=crop&w=600&q=80",
        ticketsLeft: 8
    },
    {
        eventId: 5,
        title: "Broadways Neo-Classical Hamlet",
        category: "Arts",
        date: "Jan 12, 2027 | 07:30 PM",
        venue: "Majestic Theatre",
        city: "New York",
        price: 2499,
        posterUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=600&q=80",
        ticketsLeft: 35
    }
];

let selectedEvent = null;
let selectedPrice = 999;
let activeCategory = "All";
let selectedSeats = [];
let selectedTier = "STANDARD";
let paymentMethod = "upi";

async function fetchEvents() {
    try {
        const response = await fetch('/api/events');
        if (response.ok) {
            const data = await response.json();
            if (data && data.length > 0) {
                eventsData = data;
            }
        }
    } catch(err) {
        console.log("Serving high-fidelity local mock events data.", err);
    }
    
    // Merge offline custom events
    let customEvents = JSON.parse(localStorage.getItem('custom_events') || '[]');
    eventsData = [...customEvents, ...eventsData];
    
    renderEvents(eventsData);
}

function renderEvents(events) {
    const grid = document.getElementById('events-list');
    
    // Filter events by category & search inputs
    const query = document.getElementById('searchInput').value.toLowerCase();
    const location = document.getElementById('locationSelect').value;
    
    const filtered = events.filter(e => {
        const matchesCategory = (activeCategory === "All" || e.category === activeCategory);
        const matchesSearch = e.title.toLowerCase().includes(query) || e.venue.toLowerCase().includes(query);
        const matchesLocation = (location === "All" || e.city === location);
        return matchesCategory && matchesSearch && matchesLocation;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center" style="grid-column: 1 / -1; padding: 4rem 0; text-align: center; color: var(--text-secondary);">
                <i class="fa-solid fa-calendar-xmark" style="font-size: 3rem; margin-bottom: 1rem; color: var(--accent-purple);"></i>
                <p style="font-size: 1.1rem;">No matching events found. Try another query or location!</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map((e, idx) => {
        let catClass = 'purple';
        let catIcon = 'fa-globe';
        if (e.category === 'Tech') { catClass = 'cyan'; catIcon = 'fa-microchip'; }
        else if (e.category === 'Music') { catClass = 'pink'; catIcon = 'fa-music'; }
        else if (e.category === 'Sports') { catClass = 'purple'; catIcon = 'fa-volleyball'; }
        else if (e.category === 'Arts') { catClass = 'amber'; catIcon = 'fa-palette'; }

        return `
        <div class="event-card glass" style="animation-delay: ${idx * 0.08}s;">
            <div class="event-poster" style="background-image: url('${e.posterUrl}')">
                <span class="card-badge" style="left: 1.2rem; right: auto; background: rgba(3, 7, 18, 0.85); border: 1px solid var(--accent-${catClass}); color: var(--accent-${catClass});"><i class="fa-solid ${catIcon}"></i> ${e.category}</span>
                <span class="card-badge"><i class="fa-solid fa-ticket"></i> ${e.ticketsLeft} left</span>
            </div>
            <div class="event-details">
                <h3>${e.title}</h3>
                <div class="event-meta">
                    <span><i class="fa-solid fa-calendar-day"></i> ${e.date}</span>
                    <span><i class="fa-solid fa-location-dot"></i> ${e.venue} (${e.city})</span>
                </div>
                <div class="card-footer">
                    <div class="event-price">
                        <span>Tickets From</span>
                        <span class="price-val">₹${e.price.toLocaleString('en-IN')}</span>
                    </div>
                    <button class="btn btn-gradient" onclick="openBooking(${e.eventId})">Book Now</button>
                </div>
            </div>
        </div>
        `;
    }).join('');

    // Re-initialize glass spotlight highlights for newly rendered cards
    initGlassHoverSpotlight();
}

function initEventListeners() {
    // Search inputs
    document.getElementById('searchInput').addEventListener('input', () => renderEvents(eventsData));
    document.getElementById('locationSelect').addEventListener('change', () => renderEvents(eventsData));
    document.getElementById('searchBtn').addEventListener('click', () => renderEvents(eventsData));

    // Category pills click handlers
    const pills = document.querySelectorAll('.cat-pill');
    pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            pills.forEach(p => p.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            activeCategory = target.getAttribute('data-category');
            renderEvents(eventsData);
        });
    });

    // Close Modal triggers
    document.getElementById('closeModal').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('bookingModal')) {
            closeModal();
        }
        if (e.target === document.getElementById('razorpayModal')) {
            closeRazorpayModal();
        }
    });

    // Tier Cards selector
    const tierCards = document.querySelectorAll('.tier-card');
    tierCards.forEach(card => {
        card.addEventListener('click', (e) => {
            tierCards.forEach(c => {
                c.classList.remove('active');
                c.querySelector('.tier-radio i').className = "fa-solid fa-circle";
            });
            const target = e.currentTarget;
            target.classList.add('active');
            target.querySelector('.tier-radio i').className = "fa-solid fa-circle-check";
            selectedPrice = parseInt(target.getAttribute('data-price'));
            selectedTier = target.getAttribute('data-tier');
            updatePrices();
        });
    });

    // Confirm Booking button opens Razorpay checkout
    document.getElementById('confirmBookingBtn').addEventListener('click', openRazorpayCheckout);

    // Razorpay payment methods selection
    const rzpMethods = document.querySelectorAll('.rzp-method');
    rzpMethods.forEach(method => {
        method.addEventListener('click', (e) => {
            rzpMethods.forEach(m => m.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            paymentMethod = target.getAttribute('data-method');
            
            const upiInput = document.getElementById('rzpUpiInput');
            if (paymentMethod === 'upi') {
                upiInput.classList.add('active');
            } else {
                upiInput.classList.remove('active');
            }
        });
    });

    // Razorpay Pay Now button click
    document.getElementById('rzpPayNowBtn').addEventListener('click', processPayment);
}

function openBooking(eventId) {
    selectedEvent = eventsData.find(e => e.eventId === eventId);
    if (!selectedEvent) return;

    document.getElementById('modalEventTitle').innerText = selectedEvent.title;
    document.getElementById('modalEventMeta').innerHTML = `<i class="fa-solid fa-calendar"></i> ${selectedEvent.date} | <i class="fa-solid fa-location-dot"></i> ${selectedEvent.venue}`;
    
    // Set default standard price
    selectedPrice = selectedEvent.price;
    selectedTier = "STANDARD";
    selectedSeats = [];
    
    // Reset selections
    const tierCards = document.querySelectorAll('.tier-card');
    tierCards.forEach((c, idx) => {
        c.classList.remove('active');
        c.querySelector('.tier-radio i').className = "fa-solid fa-circle";
        if (idx === 0) { // Set default standard tier values
            c.classList.add('active');
            c.querySelector('.tier-radio i').className = "fa-solid fa-circle-check";
            c.setAttribute('data-price', selectedEvent.price);
            c.querySelector('.tier-price').innerText = `₹${selectedEvent.price.toLocaleString('en-IN')}`;
            selectedPrice = selectedEvent.price;
        } else if (idx === 1) { // Premium
            const premPrice = Math.round(selectedEvent.price * 1.8);
            c.setAttribute('data-price', premPrice);
            c.querySelector('.tier-price').innerText = `₹${premPrice.toLocaleString('en-IN')}`;
        } else if (idx === 2) { // VIP
            const vipPrice = Math.round(selectedEvent.price * 3.5);
            c.setAttribute('data-price', vipPrice);
            c.querySelector('.tier-price').innerText = `₹${vipPrice.toLocaleString('en-IN')}`;
        }
    });

    // Populate seat selection map
    generateSeatMap(eventId);
    updatePrices();
    
    document.getElementById('bookingModal').classList.remove('hidden');
}

function generateSeatMap(eventId) {
    const seatGrid = document.getElementById('seatGrid');
    seatGrid.innerHTML = '';
    
    const rows = ['A', 'B', 'C', 'D', 'E'];
    const cols = 8;
    
    rows.forEach(row => {
        for (let col = 1; col <= cols; col++) {
            const seatId = `${row}${col}`;
            const seatEl = document.createElement('div');
            
            // Deterministic booked/available status based on eventId
            const seedValue = (row.charCodeAt(0) * col + eventId) % 7;
            const isBooked = (seedValue === 0 || seedValue === 3); 
            
            seatEl.className = `seat ${isBooked ? 'booked' : 'available'}`;
            seatEl.innerText = seatId;
            seatEl.setAttribute('data-seat', seatId);
            
            if (!isBooked) {
                seatEl.addEventListener('click', () => toggleSeatSelection(seatEl, seatId));
            }
            
            seatGrid.appendChild(seatEl);
        }
    });
    
    document.getElementById('selectedSeatsInfo').innerText = "No seats selected.";
    document.getElementById('confirmBookingBtn').disabled = true;
}

function toggleSeatSelection(seatEl, seatId) {
    playSynthSound('select');
    if (seatEl.classList.contains('selected')) {
        seatEl.classList.remove('selected');
        selectedSeats = selectedSeats.filter(s => s !== seatId);
    } else {
        if (selectedSeats.length >= 10) {
            showToast("<i class='fa-solid fa-triangle-exclamation'></i> Selection Limit", "You can only select up to 10 seats at once.", "warn");
            return;
        }
        seatEl.classList.add('selected');
        selectedSeats.push(seatId);
    }
    
    if (selectedSeats.length > 0) {
        document.getElementById('selectedSeatsInfo').innerHTML = `Selected Seats: <strong>${selectedSeats.join(', ')}</strong>`;
        document.getElementById('confirmBookingBtn').disabled = false;
    } else {
        document.getElementById('selectedSeatsInfo').innerText = "No seats selected.";
        document.getElementById('confirmBookingBtn').disabled = true;
    }
    
    updatePrices();
}

function closeModal() {
    playSynthSound('click');
    document.getElementById('bookingModal').classList.add('hidden');
    selectedEvent = null;
    selectedSeats = [];
}

let currentOrderId = null;

async function openRazorpayCheckout() {
    if (selectedSeats.length === 0) return;
    
    const qty = selectedSeats.length;
    const total = Math.round(selectedPrice * qty * 1.18);
    
    // Call server to pre-create Razorpay Order
    let orderId = "order_SIM_" + Math.random().toString(36).substring(2, 10).toUpperCase();
    try {
        const response = await fetch('/api/payments/create-order', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ amount: total })
        });
        if (response.ok) {
            const data = await response.json();
            orderId = data.order_id;
            console.log("Pre-created Razorpay Order: " + orderId);
        }
    } catch(err) {
        console.warn("Fallback to offline simulated order ID", err);
    }
    
    currentOrderId = orderId;
    
    // Close booking modal and open razorpay modal
    document.getElementById('bookingModal').classList.add('hidden');
    document.getElementById('rzpTotalAmount').innerText = `₹${total.toLocaleString('en-IN')}`;
    
    // Reset payment button state
    const payBtn = document.getElementById('rzpPayNowBtn');
    payBtn.innerHTML = `Pay Now <i class="fa-solid fa-arrow-right"></i>`;
    payBtn.disabled = false;
    
    // Reset payment method selection to UPI
    paymentMethod = "upi";
    const rzpMethods = document.querySelectorAll('.rzp-method');
    rzpMethods.forEach(m => {
        m.classList.remove('active');
        if (m.getAttribute('data-method') === 'upi') {
            m.classList.add('active');
        }
    });
    document.getElementById('rzpUpiInput').classList.add('active');
    
    document.getElementById('razorpayModal').classList.remove('hidden');
}

function closeRazorpayModal() {
    document.getElementById('razorpayModal').classList.add('hidden');
    // Re-open booking modal so user doesn't lose selections
    document.getElementById('bookingModal').classList.remove('hidden');
}

async function processPayment() {
    const payBtn = document.getElementById('rzpPayNowBtn');
    payBtn.disabled = true;
    payBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processing Secure Payment...`;
    
    const qty = selectedSeats.length;
    const subtotal = selectedPrice * qty;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;
    
    setTimeout(() => {
        payBtn.innerHTML = `<i class="fa-solid fa-shield-halved"></i> Verifying Signature...`;
        
        setTimeout(async () => {
            const paymentId = 'pay_' + Math.random().toString(36).substring(2, 11).toUpperCase();
            const signature = 'sig_' + Math.random().toString(36).substring(2, 16);
            
            // 1. Verify payment signature on the server-side
            let isVerified = false;
            try {
                const verifyResponse = await fetch('/api/payments/verify-signature', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        razorpay_order_id: currentOrderId,
                        razorpay_payment_id: paymentId,
                        razorpay_signature: signature
                    })
                });
                if (verifyResponse.ok) {
                    isVerified = true;
                }
            } catch (err) {
                console.warn("Signature verification server connection error, fallback to offline verification", err);
                isVerified = true; // fallback
            }

            if (!isVerified) {
                showToast("❌ Payment Failed", "Signature verification failed. Transaction aborted.", "warn");
                payBtn.innerHTML = `Pay Now <i class="fa-solid fa-arrow-right"></i>`;
                payBtn.disabled = false;
                return;
            }

            const bookingPayload = {
                bookingId: Math.floor(Math.random() * 9000) + 1000,
                eventTitle: selectedEvent.title,
                date: selectedEvent.date,
                venue: selectedEvent.venue,
                seats: selectedSeats.join(', '),
                tier: selectedTier,
                quantity: qty,
                totalPaid: total,
                taxAmount: tax,
                paymentMethod: paymentMethod.toUpperCase(),
                paymentId: paymentId,
                signature: signature,
                orderId: currentOrderId,
                status: "CONFIRMED"
            };

            // 2. Broadcast booking update via notification-service WebSockets
            try {
                await fetch('/api/notifications/send', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        topic: "bookings",
                        message: `New ticket booked for ${selectedEvent.title}! Seats: ${bookingPayload.seats}`
                    })
                });
            } catch (wsErr) {
                console.log("WebSocket dispatch failed (offline)", wsErr);
            }

            // 3. Save finalized booking
            try {
                const response = await fetch('/api/bookings', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(bookingPayload)
                });

                if (response.ok) {
                    showToast("<i class='fa-solid fa-circle-check'></i> Payment Successful", `Successfully booked ${qty} tickets via Razorpay!`, "success");
                } else {
                    simulateLocalBooking(bookingPayload);
                }
            } catch(err) {
                simulateLocalBooking(bookingPayload);
            }
            
            document.getElementById('razorpayModal').classList.add('hidden');
            selectedEvent = null;
            selectedSeats = [];
            
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);
            
        }, 1200);
        
    }, 1500);
}

function updatePrices() {
    const qty = selectedSeats.length;
    const subtotal = selectedPrice * qty;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;

    document.getElementById('subtotalPrice').innerText = `₹${subtotal.toLocaleString('en-IN')}`;
    document.getElementById('taxPrice').innerText = `₹${tax.toLocaleString('en-IN')}`;
    document.getElementById('totalPrice').innerText = `₹${total.toLocaleString('en-IN')}`;
}

function simulateLocalBooking(payload) {
    showToast("<i class='fa-solid fa-circle-check'></i> Payment Successful!", `Successfully booked ${payload.quantity} tickets for ${payload.eventTitle}!`, "success");
    
    let localBookings = JSON.parse(localStorage.getItem('user_bookings') || '[]');
    localBookings.push(payload);
    localStorage.setItem('user_bookings', JSON.stringify(localBookings));
}

function showToast(title, message, type) {
    if (type === 'success') {
        playSynthSound('success');
    } else {
        playSynthSound('click');
    }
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
    }, 4000);
}

// ==========================================
// PREMIUM INTERACTIVITY ADDITIONS
// ==========================================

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
        // Prevent duplicate event handlers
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


