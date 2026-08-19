import os
import textwrap

base_dir = "d:/smart event management system"

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(textwrap.dedent(content).strip() + "\n")

# 1. Booking Service - Seat Reservation Logic
booking_dir = os.path.join(base_dir, "booking-service/src/main/java/com/smarteventhub/bookingservice")

create_file(os.path.join(booking_dir, "service/BookingService.java"), """
package com.smarteventhub.bookingservice.service;

import com.smarteventhub.bookingservice.entity.Booking;
import com.smarteventhub.bookingservice.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {
    
    @Autowired
    private BookingRepository bookingRepository;
    
    @Transactional
    public Booking reserveSeatsAndCreateBooking(Booking booking) {
        // Logic to lock seats using REST call to event-service or shared DB
        // For microservices, it's better to call event-service via Feign or RestTemplate
        // to atomically lock seats. 
        
        booking.setStatus("PENDING_PAYMENT");
        return bookingRepository.save(booking);
    }
    
    @Transactional
    public void confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElseThrow();
        booking.setStatus("CONFIRMED");
        bookingRepository.save(booking);
        // Call event-service to mark seats as BOOKED
        // Call notification-service to send WebSocket alert
    }
}
""")

# 2. Payment Service - Razorpay Logic
payment_dir = os.path.join(base_dir, "payment-service/src/main/java/com/smarteventhub/paymentservice")

create_file(os.path.join(payment_dir, "service/PaymentService.java"), """
package com.smarteventhub.paymentservice.service;

import org.springframework.stereotype.Service;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.Formatter;

@Service
public class PaymentService {

    private final String razorpaySecret = "YOUR_RAZORPAY_SECRET"; // In production, load from config server

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(razorpaySecret.getBytes("UTF-8"), "HmacSHA256");
            sha256_HMAC.init(secret_key);

            byte[] hash = sha256_HMAC.doFinal(payload.getBytes());
            String expectedSignature = toHexString(hash);

            return expectedSignature.equals(signature);
        } catch (Exception e) {
            return false;
        }
    }

    private String toHexString(byte[] bytes) {
        Formatter formatter = new Formatter();
        for (byte b : bytes) {
            formatter.format("%02x", b);
        }
        return formatter.toString();
    }
}
""")

# 3. Notification Service - WebSocket Logic
notify_dir = os.path.join(base_dir, "notification-service/src/main/java/com/smarteventhub/notificationservice")

create_file(os.path.join(notify_dir, "config/WebSocketConfig.java"), """
package com.smarteventhub.notificationservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws-notifications").setAllowedOrigins("*").withSockJS();
    }
}
""")

# 4. Frontend - Enhanced UI
frontend_dir = os.path.join(base_dir, "frontend")

create_file(os.path.join(frontend_dir, "dashboard.html"), """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Smart EventHub</title>
    <link rel="stylesheet" href="css/styles.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/sockjs-client/1.5.1/sockjs.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/stomp.js/2.3.3/stomp.min.js"></script>
</head>
<body class="dashboard-body">
    <nav class="sidebar">
        <h2 class="logo-text">EventHub</h2>
        <ul>
            <li><a href="#" class="active">Overview</a></li>
            <li><a href="#">My Bookings</a></li>
            <li><a href="#">Manage Events</a></li>
            <li><a href="#">Analytics</a></li>
            <li><a href="index.html">Logout</a></li>
        </ul>
    </nav>
    <main class="dashboard-content">
        <header>
            <h1>Welcome, <span id="userName">User</span></h1>
            <div class="notification-bell" id="notif-icon">🔔 <span id="notif-badge" class="badge">0</span></div>
        </header>

        <section class="stats-grid">
            <div class="stat-card"><h3>Total Bookings</h3><p>124</p></div>
            <div class="stat-card"><h3>Upcoming Events</h3><p>3</p></div>
            <div class="stat-card"><h3>Wallet Balance</h3><p>₹2,500</p></div>
        </section>

        <section class="charts-section">
            <div class="chart-container">
                <canvas id="revenueChart"></canvas>
            </div>
        </section>
        
        <!-- Notification Center Modal -->
        <div id="notif-modal" class="modal hidden">
            <div class="modal-content">
                <h3>Notifications</h3>
                <ul id="notif-list"></ul>
                <button id="close-notif">Close</button>
            </div>
        </div>
    </main>

    <script src="js/dashboard.js"></script>
</body>
</html>
""")

create_file(os.path.join(frontend_dir, "css/styles.css"), """
:root {
    --primary: #4F46E5;
    --primary-dark: #4338CA;
    --bg: #F9FAFB;
    --text: #111827;
    --sidebar-bg: #1F2937;
    --sidebar-text: #F3F4F6;
}
* { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; }
body { background: var(--bg); color: var(--text); }
.navbar { display: flex; justify-content: space-between; padding: 1rem 2rem; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.logo { font-size: 1.5rem; font-weight: bold; color: var(--primary); }
.nav-links a { margin-left: 1rem; text-decoration: none; color: var(--text); }
.btn { background: var(--primary); color: white !important; padding: 0.5rem 1rem; border-radius: 4px; text-decoration: none; }
.hero { text-align: center; padding: 4rem 2rem; background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); color: white;}
.hero h1 { font-size: 3rem; margin-bottom: 1rem; }
.events-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; padding: 2rem; }

/* Dashboard Styles */
.dashboard-body { display: flex; height: 100vh; overflow: hidden; }
.sidebar { width: 250px; background: var(--sidebar-bg); color: var(--sidebar-text); padding: 2rem 0; }
.logo-text { text-align: center; margin-bottom: 2rem; color: white; }
.sidebar ul { list-style: none; }
.sidebar ul li a { display: block; padding: 1rem 2rem; color: #9CA3AF; text-decoration: none; transition: 0.3s; }
.sidebar ul li a:hover, .sidebar ul li a.active { background: #374151; color: white; border-left: 4px solid var(--primary); }

.dashboard-content { flex: 1; padding: 2rem; overflow-y: auto; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.notification-bell { cursor: pointer; position: relative; font-size: 1.5rem; }
.badge { position: absolute; top: -5px; right: -10px; background: red; color: white; font-size: 0.75rem; padding: 2px 6px; border-radius: 50%; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
.stat-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.stat-card h3 { color: #6B7280; font-size: 0.875rem; margin-bottom: 0.5rem; }
.stat-card p { font-size: 1.5rem; font-weight: bold; }

.charts-section { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.chart-container { position: relative; height: 300px; width: 100%; }

.modal { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; }
.modal.hidden { display: none; }
.modal-content { background: white; padding: 2rem; border-radius: 8px; width: 400px; max-width: 90%; }
.modal-content ul { list-style: none; margin: 1rem 0; max-height: 300px; overflow-y: auto;}
.modal-content li { padding: 0.5rem 0; border-bottom: 1px solid #E5E7EB; }
""")

create_file(os.path.join(frontend_dir, "js/dashboard.js"), """
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    initWebSocket();
    
    const notifIcon = document.getElementById('notif-icon');
    const notifModal = document.getElementById('notif-modal');
    const closeNotif = document.getElementById('close-notif');
    
    notifIcon.addEventListener('click', () => notifModal.classList.remove('hidden'));
    closeNotif.addEventListener('click', () => notifModal.classList.add('hidden'));
});

function initChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Monthly Revenue (₹)',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: '#4F46E5',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(79, 70, 229, 0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function initWebSocket() {
    // Connect to notification-service via API Gateway
    // const socket = new SockJS('http://localhost:8080/api/notifications/ws-notifications');
    // const stompClient = Stomp.over(socket);
    
    console.log("WebSocket initializing... (Mocked for UI demo)");
    
    // Mock incoming notification after 3 seconds
    setTimeout(() => {
        addNotification("New ticket booked for Tech Conference!");
    }, 3000);
}

function addNotification(message) {
    const badge = document.getElementById('notif-badge');
    const list = document.getElementById('notif-list');
    
    let count = parseInt(badge.innerText);
    badge.innerText = count + 1;
    
    const li = document.createElement('li');
    li.innerText = message;
    list.prepend(li);
}
""")

print("Logic generation complete!")
