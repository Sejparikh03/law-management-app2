// Law Case Management System - Main JavaScript File with Mobile Support

// Global state
let currentUser = {
    id: 'default',
    name: 'User',
    email: 'user@example.com',
    mobile: '+1234567890' // Default mobile number
};
let cases = [];
let callForRequests = [];
let notifications = [];
let isAuthenticated = true; // Always authenticated

// Mobile-specific variables
let isMobile = false;
let touchStartX = 0;
let touchStartY = 0;
let isOffline = false;

// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');
const pageTitle = document.getElementById('page-title');
const userName = document.getElementById('user-name');
const notificationCount = document.getElementById('notification-count');
const notificationCountDesktop = document.getElementById('notification-count-desktop');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    setupMobileFeatures();
    loadInitialData();
    checkOnlineStatus();
});

// Initialize the application
function initializeApp() {
    // User is always logged in - show main app directly
    showMainApp();
    loadUserData();
    
    // Check if running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
        console.log('Running as PWA');
        document.body.classList.add('pwa-mode');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const section = item.dataset.section;
            navigateToSection(section);
            // Close mobile menu after navigation
            if (isMobile) {
                document.getElementById('sidebar').classList.remove('active');
            }
        });
    });

    // Forms
    document.getElementById('case-form').addEventListener('submit', handleCaseSubmit);
    document.getElementById('call-for-form').addEventListener('submit', handleCallForSubmit);

    // Search functionality
    document.getElementById('case-search').addEventListener('input', handleCaseSearch);
    
    // Online/offline status
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Touch gestures for mobile
    setupTouchGestures();
    
    // Keyboard shortcuts
    setupKeyboardShortcuts();
}

// Setup mobile-specific features
function setupMobileFeatures() {
    // Detect mobile device
    isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
               window.innerWidth <= 768;
    
    if (isMobile) {
        document.body.classList.add('mobile-device');
        setupMobileNotifications();
        setupMobileOptimizations();
    }
    
    // Handle orientation change
    window.addEventListener('orientationchange', handleOrientationChange);
    
    // Handle resize
    window.addEventListener('resize', handleResize);
}

// Setup touch gestures
function setupTouchGestures() {
    const contentArea = document.querySelector('.content-area');
    
    contentArea.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    
    contentArea.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        // Swipe left to open sidebar
        if (diffX > 50 && Math.abs(diffY) < 50 && isMobile) {
            document.getElementById('sidebar').classList.add('active');
        }
        
        // Swipe right to close sidebar
        if (diffX < -50 && Math.abs(diffY) < 50 && isMobile) {
            document.getElementById('sidebar').classList.remove('active');
        }
    });
}

// Setup mobile notifications
function setupMobileNotifications() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Mobile notifications enabled');
            }
        });
    }
    
    // Request push notification permission
    if ('PushManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
            registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: 'YOUR_VAPID_PUBLIC_KEY' // Replace with your VAPID key
            });
        });
    }
}

// Setup mobile optimizations
function setupMobileOptimizations() {
    // Optimize for mobile performance
    if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
            // Preload critical resources
            preloadCriticalResources();
        });
    }
    
    // Add mobile-specific event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

// Setup keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('case-search').focus();
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            closeAllModals();
        }
        
        // Number keys for quick navigation
        if (e.key >= '1' && e.key <= '7') {
            const sections = ['dashboard', 'cases', 'call-for', 'pending', 'received', 'notifications', 'mobile-settings'];
            const index = parseInt(e.key) - 1;
            if (sections[index]) {
                navigateToSection(sections[index]);
            }
        }
    });
}

// Navigation functions
function navigateToSection(section) {
    // Update active nav item
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === section) {
            item.classList.add('active');
        }
    });

    // Update active content section
    contentSections.forEach(sectionEl => {
        sectionEl.classList.remove('active');
    });
    document.getElementById(section).classList.add('active');

    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'cases': 'Case Management',
        'call-for': 'CALL FOR Requests',
        'pending': 'Pending Requests',
        'received': 'Received Requests',
        'notifications': 'Notifications',
        'mobile-settings': 'Mobile Settings'
    };
    pageTitle.textContent = titles[section] || 'Dashboard';

    // Load section-specific data
    loadSectionData(section);
    
    // Update URL for PWA navigation
    if (history.pushState) {
        history.pushState(null, null, `?section=${section}`);
    }
    
    // Send analytics event
    if (typeof gtag !== 'undefined') {
        gtag('event', 'navigation', {
            'event_category': 'engagement',
            'event_label': section
        });
    }
}

// Load section-specific data
function loadSectionData(section) {
    switch(section) {
        case 'dashboard':
            updateDashboardStats();
            loadRecentActivity();
            break;
        case 'cases':
            renderCases();
            break;
        case 'pending':
            renderPendingRequests();
            break;
        case 'received':
            renderReceivedRequests();
            break;
        case 'notifications':
            renderNotifications();
            break;
        case 'mobile-settings':
            renderMobileSettings();
            break;
    }
}

// Show/hide main app
function showMainApp() {
    // Hide any login modals if they exist
    const loginModals = document.querySelectorAll('.modal.active');
    loginModals.forEach(modal => modal.classList.remove('active'));
    
    userName.textContent = `Welcome, ${currentUser.name}`;
    navigateToSection('dashboard');
}

// Load initial data
function loadInitialData() {
    // Load sample data for demonstration
    loadSampleData();
    
    // Check for URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    if (section) {
        navigateToSection(section);
    }
}

function loadUserData() {
    updateDashboardStats();
    loadRecentActivity();
    renderCases();
    renderPendingRequests();
    renderReceivedRequests();
    renderNotifications();
}

// Sample data loading
function loadSampleData() {
    // Sample cases
    cases = [
        {
            id: '1',
            caseId: 'CASE-001',
            title: 'Smith vs. Johnson',
            description: 'Contract dispute regarding software development services',
            parties: 'Smith Corp vs. Johnson Tech',
            status: 'open',
            createdAt: new Date('2024-01-15'),
            userId: '1'
        },
        {
            id: '2',
            caseId: 'CASE-002',
            title: 'Williams Estate',
            description: 'Probate and estate administration',
            parties: 'Williams Family vs. State',
            status: 'open',
            createdAt: new Date('2024-01-20'),
            userId: '1'
        },
        {
            id: '3',
            caseId: 'CASE-003',
            title: 'Davis Patent Infringement',
            description: 'Patent infringement case regarding mobile technology',
            parties: 'Davis Innovations vs. TechCorp',
            status: 'closed',
            createdAt: new Date('2023-12-10'),
            userId: '1'
        }
    ];

    // Sample call for requests
    callForRequests = [
        {
            id: '1',
            caseId: '1',
            caseTitle: 'Smith vs. Johnson',
            numericValue: 15,
            date: '2024-02-15',
            status: 'pending',
            createdAt: new Date('2024-01-25'),
            userId: '1'
        },
        {
            id: '2',
            caseId: '2',
            caseTitle: 'Williams Estate',
            numericValue: 8,
            date: '2024-02-10',
            status: 'received',
            createdAt: new Date('2024-01-28'),
            userId: '1'
        }
    ];

    // Sample notifications
    notifications = [
        {
            id: '1',
            type: 'call',
            message: 'CALL FOR request #15 for Smith vs. Johnson is due tomorrow',
            status: 'unread',
            createdAt: new Date('2024-02-14'),
            userId: '1',
            mobileSent: false
        },
        {
            id: '2',
            type: 'case',
            message: 'New case Williams Estate has been assigned to you',
            status: 'read',
            createdAt: new Date('2024-01-20'),
            userId: '1',
            mobileSent: false
        }
    ];
}

// Case management functions
function handleCaseSubmit(e) {
    e.preventDefault();
    
    const caseData = {
        id: Date.now().toString(),
        caseId: document.getElementById('case-id').value,
        title: document.getElementById('case-title').value,
        description: document.getElementById('case-description').value,
        parties: document.getElementById('case-parties').value,
        status: document.getElementById('case-status').value,
        createdAt: new Date(),
        userId: currentUser.id
    };

    cases.push(caseData);
    localStorage.setItem('lca_cases', JSON.stringify(cases));
    
    closeCaseModal();
    renderCases();
    updateDashboardStats();
    loadRecentActivity();
    
    // Create notification and send to mobile
    createNotification('case', `New case ${caseData.title} has been created successfully!`);
    
    showMessage('Case created successfully!', 'success');
    
    // Send mobile push notification
    sendMobilePushNotification('New Case Created', `Case ${caseData.title} has been added to your system.`);
}

function renderCases() {
    const casesGrid = document.getElementById('cases-grid');
    
    if (cases.length === 0) {
        casesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <h4>No cases yet</h4>
                <p>Create your first case to get started</p>
            </div>
        `;
        return;
    }

    casesGrid.innerHTML = cases.map(caseItem => `
        <div class="case-card" data-case-id="${caseItem.id}">
            <div class="case-card-header">
                <h4>${caseItem.title}</h4>
                <div class="case-id">${caseItem.caseId}</div>
            </div>
            <div class="case-card-body">
                <p><strong>Description:</strong> ${caseItem.description || 'No description'}</p>
                <p><strong>Parties:</strong> ${caseItem.parties || 'Not specified'}</p>
                <p><strong>Created:</strong> ${formatDate(caseItem.createdAt)}</p>
            </div>
            <div class="case-card-footer">
                <span class="case-status ${caseItem.status}">${caseItem.status}</span>
                <div class="list-item-actions">
                    <button class="btn btn-secondary" onclick="editCase('${caseItem.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-secondary" onclick="deleteCase('${caseItem.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function handleCaseSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredCases = cases.filter(caseItem => 
        caseItem.title.toLowerCase().includes(searchTerm) ||
        caseItem.caseId.toLowerCase().includes(searchTerm) ||
        caseItem.parties.toLowerCase().includes(searchTerm)
    );
    
    renderFilteredCases(filteredCases);
}

function renderFilteredCases(filteredCases) {
    const casesGrid = document.getElementById('cases-grid');
    
    if (filteredCases.length === 0) {
        casesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h4>No cases found</h4>
                <p>Try adjusting your search terms</p>
            </div>
        `;
        return;
    }

    casesGrid.innerHTML = filteredCases.map(caseItem => `
        <div class="case-card" data-case-id="${caseItem.id}">
            <div class="case-card-header">
                <h4>${caseItem.title}</h4>
                <div class="case-id">${caseItem.caseId}</div>
            </div>
            <div class="case-card-body">
                <p><strong>Description:</strong> ${caseItem.description || 'No description'}</p>
                <p><strong>Parties:</strong> ${caseItem.parties || 'Not specified'}</p>
                <p><strong>Created:</strong> ${formatDate(caseItem.createdAt)}</p>
            </div>
            <div class="case-card-footer">
                <span class="case-status ${caseItem.status}">${caseItem.status}</span>
                <div class="list-item-actions">
                    <button class="btn btn-secondary" onclick="editCase('${caseItem.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-secondary" onclick="deleteCase('${caseItem.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// CALL FOR functions
function handleCallForSubmit(e) {
    e.preventDefault();
    
    const callForData = {
        id: Date.now().toString(),
        caseId: document.getElementById('modal-call-for-case').value,
        caseTitle: getCaseTitle(document.getElementById('modal-call-for-case').value),
        numericValue: parseInt(document.getElementById('modal-call-for-number').value),
        date: document.getElementById('modal-call-for-date').value,
        time: document.getElementById('modal-call-for-time').value,
        status: 'pending',
        createdAt: new Date(),
        userId: currentUser.id
    };

    callForRequests.push(callForData);
    localStorage.setItem('lca_call_for', JSON.stringify(callForRequests));
    
    closeCallForModal();
    renderPendingRequests();
    renderReceivedRequests();
    updateDashboardStats();
    loadRecentActivity();
    
    // Create notification and send to mobile
    createNotification('call', `New CALL FOR request #${callForData.numericValue} created for ${callForData.caseTitle}`);
    
    showMessage('CALL FOR request created successfully!', 'success');
    
    // Send mobile push notification
    sendMobilePushNotification('New CALL FOR Request', `Request #${callForData.numericValue} created for ${callForData.caseTitle}`);
}

function renderPendingRequests() {
    const pendingList = document.getElementById('pending-list');
    const pendingRequests = callForRequests.filter(req => req.status === 'pending');
    
    if (pendingRequests.length === 0) {
        pendingList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clock"></i>
                <h4>No pending requests</h4>
                <p>All CALL FOR requests have been received</p>
            </div>
        `;
        return;
    }

    pendingList.innerHTML = pendingRequests.map(req => `
        <div class="list-item">
            <div class="list-item-content">
                <h4>Request #${req.numericValue} - ${req.caseTitle}</h4>
                <p>Due Date: ${formatDate(new Date(req.date))} | Created: ${formatDate(req.createdAt)}</p>
            </div>
            <div class="list-item-actions">
                <button class="btn btn-primary" onclick="markAsReceived('${req.id}')">
                    <i class="fas fa-check"></i> Mark as Received
                </button>
            </div>
        </div>
    `).join('');
}

function renderReceivedRequests() {
    const receivedList = document.getElementById('received-list');
    const receivedRequests = callForRequests.filter(req => req.status === 'received');
    
    if (receivedRequests.length === 0) {
        receivedList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h4>No received requests</h4>
                <p>Complete CALL FOR requests will appear here</p>
            </div>
        `;
        return;
    }

    receivedList.innerHTML = receivedRequests.map(req => `
        <div class="list-item">
            <div class="list-item-content">
                <h4>Request #${req.numericValue} - ${req.caseTitle}</h4>
                <p>Due Date: ${formatDate(new Date(req.date))} | Completed: ${formatDate(req.createdAt)}</p>
            </div>
        </div>
    `).join('');
}

function markAsReceived(requestId) {
    const request = callForRequests.find(req => req.id === requestId);
    if (request) {
        request.status = 'received';
        request.completedAt = new Date();
        
        localStorage.setItem('lca_call_for', JSON.stringify(callForRequests));
        
        renderPendingRequests();
        renderReceivedRequests();
        updateDashboardStats();
        loadRecentActivity();
        
        // Create notification and send to mobile
        createNotification('call', `CALL FOR request #${request.numericValue} for ${request.caseTitle} has been marked as received`);
        
        showMessage('Request marked as received!', 'success');
        
        // Send mobile push notification
        sendMobilePushNotification('CALL FOR Completed', `Request #${request.numericValue} for ${request.caseTitle} marked as received.`);
    }
}

// Notification functions
function createNotification(type, message) {
    const notification = {
        id: Date.now().toString(),
        type: type,
        message: message,
        status: 'unread',
        createdAt: new Date(),
        userId: currentUser.id,
        mobileSent: false
    };

    notifications.push(notification);
    localStorage.setItem('lca_notifications', JSON.stringify(notifications));
    
    updateNotificationCount();
    renderNotifications();
    
    // Send mobile notification
    sendMobileNotification(notification);
}

function sendMobileNotification(notification) {
    // Check if mobile notifications are enabled
    if (!currentUser.mobile || currentUser.mobile === '+1234567890') {
        console.log('Mobile notifications not configured');
        return;
    }

    // Simulate sending SMS/mobile notification
    // In a real implementation, you would integrate with SMS services like:
    // - Twilio
    // - AWS SNS
    // - Nexmo
    // - Your own SMS gateway
    
    try {
        // Simulate API call to SMS service
        console.log(`📱 Sending SMS to ${currentUser.mobile}: ${notification.message}`);
        
        // Mark notification as sent to mobile
        notification.mobileSent = true;
        localStorage.setItem('lca_notifications', JSON.stringify(notifications));
        
        // Show success message
        showMessage(`📱 Notification sent to ${currentUser.mobile}`, 'success');
        
        // Send push notification if available
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Law Case Manager', {
                body: notification.message,
                icon: '/icons/icon-192x192.png',
                badge: '/icons/icon-72x72.png',
                tag: notification.id
            });
        }
        
    } catch (error) {
        console.error('Error sending mobile notification:', error);
        showMessage('Failed to send mobile notification', 'error');
    }
}

// Send mobile push notification
function sendMobilePushNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            requireInteraction: false,
            silent: false
        });
    }
}

function renderNotifications() {
    const notificationsList = document.getElementById('notifications-list');
    
    if (notifications.length === 0) {
        notificationsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell"></i>
                <h4>No notifications</h4>
                <p>You're all caught up!</p>
            </div>
        `;
        return;
    }

    notificationsList.innerHTML = notifications.map(notification => `
        <div class="list-item">
            <div class="list-item-content">
                <h4>${notification.message}</h4>
                <p>${formatDate(notification.createdAt)}</p>
                ${notification.mobileSent ? '<span class="mobile-sent-badge">📱 Sent to Mobile</span>' : ''}
            </div>
            <div class="list-item-actions">
                ${notification.status === 'unread' ? 
                    `<button class="btn btn-secondary" onclick="markNotificationAsRead('${notification.id}')">
                        <i class="fas fa-check"></i> Mark as Read
                    </button>` : 
                    `<span class="case-status received">Read</span>`
                }
                ${!notification.mobileSent ? 
                    `<button class="btn btn-primary" onclick="resendMobileNotification('${notification.id}')">
                        <i class="fas fa-mobile-alt"></i> Send to Mobile
                    </button>` : ''
                }
            </div>
        </div>
    `).join('');
}

function resendMobileNotification(notificationId) {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        sendMobileNotification(notification);
    }
}

function markNotificationAsRead(notificationId) {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.status = 'read';
        localStorage.setItem('lca_notifications', JSON.stringify(notifications));
        
        updateNotificationCount();
        renderNotifications();
    }
}

function markAllAsRead() {
    notifications.forEach(notification => {
        notification.status = 'read';
    });
    
    localStorage.setItem('lca_notifications', JSON.stringify(notifications));
    
    updateNotificationCount();
    renderNotifications();
    
    showMessage('All notifications marked as read!', 'success');
}

function updateNotificationCount() {
    const unreadCount = notifications.filter(n => n.status === 'unread').length;
    
    // Update both mobile and desktop notification counts
    if (notificationCount) notificationCount.textContent = unreadCount;
    if (notificationCountDesktop) notificationCountDesktop.textContent = unreadCount;
    
    // Show/hide notification badges
    const notificationBadges = document.querySelectorAll('.notification-badge');
    notificationBadges.forEach(badge => {
        if (unreadCount > 0) {
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
    
    // Update document title with notification count
    if (unreadCount > 0) {
        document.title = `(${unreadCount}) Law Case Management System`;
    } else {
        document.title = 'Law Case Management System';
    }
}

// Mobile Settings functions
function renderMobileSettings() {
    const mobileSettingsSection = document.getElementById('mobile-settings');
    if (!mobileSettingsSection) return;
    
    mobileSettingsSection.innerHTML = `
        <div class="mobile-settings-container">
            <div class="settings-card">
                <h3><i class="fas fa-mobile-alt"></i> Mobile Notification Settings</h3>
                
                <div class="form-group">
                    <label for="mobile-number">Mobile Number:</label>
                    <input type="tel" id="mobile-number" value="${currentUser.mobile}" placeholder="+1234567890">
                    <small>Include country code (e.g., +1 for US)</small>
                </div>
                
                <div class="form-group">
                    <label for="notification-preference">Notification Preference:</label>
                    <select id="notification-preference">
                        <option value="all">All Notifications</option>
                        <option value="urgent">Urgent Only</option>
                        <option value="deadlines">Deadlines Only</option>
                        <option value="none">No Mobile Notifications</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="sms-frequency">SMS Frequency:</label>
                    <select id="sms-frequency">
                        <option value="immediate">Immediate</option>
                        <option value="hourly">Hourly Digest</option>
                        <option value="daily">Daily Digest</option>
                    </select>
                </div>
                
                <button class="btn btn-primary" onclick="saveMobileSettings()">
                    <i class="fas fa-save"></i> Save Settings
                </button>
                
                <button class="btn btn-secondary" onclick="testMobileNotification()">
                    <i class="fas fa-paper-plane"></i> Test Mobile Notification
                </button>
            </div>
            
            <div class="settings-card">
                <h3><i class="fas fa-info-circle"></i> Mobile Notification Info</h3>
                <div class="info-content">
                    <p><strong>Current Status:</strong> ${currentUser.mobile && currentUser.mobile !== '+1234567890' ? '✅ Configured' : '❌ Not Configured'}</p>
                    <p><strong>Last Sent:</strong> ${getLastNotificationSent()}</p>
                    <p><strong>Total Sent:</strong> ${getTotalNotificationsSent()}</p>
                    <p><strong>Device Type:</strong> ${isMobile ? '📱 Mobile' : '💻 Desktop'}</p>
                    <p><strong>PWA Mode:</strong> ${document.body.classList.contains('pwa-mode') ? '✅ Active' : '❌ Inactive'}</p>
                </div>
                
                <div class="mobile-notification-types">
                    <h4>Notification Types:</h4>
                    <ul>
                        <li>📞 CALL FOR deadline reminders</li>
                        <li>📋 New case assignments</li>
                        <li>✅ Case status updates</li>
                        <li>⚠️ Urgent deadline alerts</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
}

function saveMobileSettings() {
    const mobileNumber = document.getElementById('mobile-number').value;
    const notificationPreference = document.getElementById('notification-preference').value;
    const smsFrequency = document.getElementById('sms-frequency').value;
    
    // Validate mobile number
    if (mobileNumber && !isValidMobileNumber(mobileNumber)) {
        showMessage('Please enter a valid mobile number with country code', 'error');
        return;
    }
    
    // Update user settings
    currentUser.mobile = mobileNumber;
    currentUser.notificationPreference = notificationPreference;
    currentUser.smsFrequency = smsFrequency;
    
    // Save to localStorage
    localStorage.setItem('lca_user', JSON.stringify(currentUser));
    
    showMessage('Mobile notification settings saved successfully!', 'success');
    
    // Update display
    renderMobileSettings();
}

function testMobileNotification() {
    if (!currentUser.mobile || currentUser.mobile === '+1234567890') {
        showMessage('Please configure a mobile number first', 'error');
        return;
    }
    
    const testMessage = `🧪 Test notification from Law Case Management System - ${new Date().toLocaleString()}`;
    
    // Create test notification
    const testNotification = {
        id: Date.now().toString(),
        type: 'test',
        message: testMessage,
        status: 'unread',
        createdAt: new Date(),
        userId: currentUser.id,
        mobileSent: false
    };
    
    // Send to mobile
    sendMobileNotification(testNotification);
}

function isValidMobileNumber(number) {
    // Basic validation for international mobile numbers
    const mobileRegex = /^\+[1-9]\d{1,14}$/;
    return mobileRegex.test(number);
}

function getLastNotificationSent() {
    const sentNotifications = notifications.filter(n => n.mobileSent);
    if (sentNotifications.length === 0) return 'Never';
    
    const lastSent = sentNotifications.sort((a, b) => b.createdAt - a.createdAt)[0];
    return formatDate(lastSent.createdAt);
}

function getTotalNotificationsSent() {
    return notifications.filter(n => n.mobileSent).length;
}

// Dashboard functions
function updateDashboardStats() {
    document.getElementById('total-cases').textContent = cases.length;
    document.getElementById('pending-calls').textContent = callForRequests.filter(req => req.status === 'pending').length;
    document.getElementById('received-calls').textContent = callForRequests.filter(req => req.status === 'received').length;
    document.getElementById('active-notifications').textContent = notifications.filter(n => n.status === 'unread').length;
}

function loadRecentActivity() {
    const activityList = document.getElementById('recent-activity-list');
    
    // Combine recent activities from different sources
    const activities = [];
    
    // Recent cases
    cases.slice(0, 3).forEach(caseItem => {
        activities.push({
            type: 'case',
            title: `New case created: ${caseItem.title}`,
            description: caseItem.caseId,
            time: caseItem.createdAt
        });
    });
    
    // Recent call for requests
    callForRequests.slice(0, 3).forEach(req => {
        activities.push({
            type: 'call',
            title: `CALL FOR request #${req.numericValue}`,
            description: req.caseTitle,
            time: req.createdAt
        });
    });
    
    // Recent notifications
    notifications.slice(0, 2).forEach(notification => {
        activities.push({
            type: 'notification',
            title: notification.message,
            description: 'System notification',
            time: notification.createdAt
        });
    });
    
    // Sort by time and take top 5
    activities.sort((a, b) => b.time - a.time);
    activities.splice(5);
    
    if (activities.length === 0) {
        activityList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-info-circle"></i>
                <h4>No recent activity</h4>
                <p>Start using the system to see activity here</p>
            </div>
        `;
        return;
    }

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <h5>${activity.title}</h5>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">
                ${formatTimeAgo(activity.time)}
            </div>
        </div>
    `).join('');
}

// Utility functions
function populateCaseSelects() {
    const caseSelects = ['call-for-case', 'modal-call-for-case'];
    
    caseSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Choose a case...</option>';
            cases.forEach(caseItem => {
                const option = document.createElement('option');
                option.value = caseItem.id;
                option.textContent = `${caseItem.caseId} - ${caseItem.title}`;
                select.appendChild(option);
            });
        }
    });
}

function getCaseTitle(caseId) {
    const caseItem = cases.find(c => c.id === caseId);
    return caseItem ? caseItem.title : 'Unknown Case';
}

function getActivityIcon(type) {
    const icons = {
        'case': 'folder-open',
        'call': 'phone',
        'notification': 'bell'
    };
    return icons[type] || 'info-circle';
}

function formatDate(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTimeAgo(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return formatDate(date);
}

function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert at the top of content area
    const contentArea = document.querySelector('.content-area');
    contentArea.insertBefore(messageDiv, contentArea.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Modal functions
function openCaseModal() {
    document.getElementById('case-modal').classList.add('active');
    populateCaseSelects();
}

function closeCaseModal() {
    document.getElementById('case-modal').classList.remove('active');
    document.getElementById('case-form').reset();
}

function openCallForModal() {
    document.getElementById('call-for-modal').classList.add('active');
    populateCaseSelects();
}

function closeCallForModal() {
    document.getElementById('call-for-modal').classList.remove('active');
    document.getElementById('call-for-form').reset();
}

function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => modal.classList.remove('active'));
}

// Additional utility functions
function editCase(caseId) {
    const caseItem = cases.find(c => c.id === caseId);
    if (caseItem) {
        // Populate form with case data
        document.getElementById('case-title').value = caseItem.title;
        document.getElementById('case-id').value = caseItem.caseId;
        document.getElementById('case-description').value = caseItem.description || '';
        document.getElementById('case-parties').value = caseItem.parties || '';
        document.getElementById('case-status').value = caseItem.status;
        
        // Change form to edit mode
        const form = document.getElementById('case-form');
        form.dataset.editMode = caseId;
        document.querySelector('#case-modal h3').textContent = 'Edit Case';
        document.querySelector('#case-modal .btn-primary').textContent = 'Update Case';
        
        openCaseModal();
    }
}

function deleteCase(caseId) {
    if (confirm('Are you sure you want to delete this case? This action cannot be undone.')) {
        cases = cases.filter(c => c.id !== caseId);
        localStorage.setItem('lca_cases', JSON.stringify(cases));
        
        renderCases();
        updateDashboardStats();
        loadRecentActivity();
        
        showMessage('Case deleted successfully!', 'success');
    }
}

// Check for upcoming CALL FOR deadlines
function checkUpcomingDeadlines() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const upcomingRequests = callForRequests.filter(req => {
        if (req.status === 'pending') {
            const dueDate = new Date(req.date);
            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 2 && diffDays >= 0;
        }
        return false;
    });
    
    upcomingRequests.forEach(req => {
        const dueDate = new Date(req.date);
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            createNotification('call', `URGENT: CALL FOR request #${req.numericValue} for ${req.caseTitle} is due today!`);
        } else if (diffDays === 1) {
            createNotification('call', `CALL FOR request #${req.numericValue} for ${req.caseTitle} is due tomorrow`);
        }
    });
}

// Mobile-specific functions
function handleOrientationChange() {
    // Handle orientation change for mobile devices
    setTimeout(() => {
        // Adjust layout if needed
        if (isMobile) {
            // Close sidebar on orientation change
            document.getElementById('sidebar').classList.remove('active');
        }
    }, 100);
}

function handleResize() {
    // Update mobile detection on resize
    const wasMobile = isMobile;
    isMobile = window.innerWidth <= 768;
    
    if (wasMobile !== isMobile) {
        if (isMobile) {
            document.body.classList.add('mobile-device');
        } else {
            document.body.classList.remove('mobile-device');
            // Close mobile sidebar on desktop
            document.getElementById('sidebar').classList.remove('active');
        }
    }
}

function handleVisibilityChange() {
    if (document.hidden) {
        // App is in background
        console.log('App went to background');
    } else {
        // App is in foreground
        console.log('App came to foreground');
        // Refresh data if needed
        updateDashboardStats();
    }
}

// Online/Offline handling
function checkOnlineStatus() {
    isOffline = !navigator.onLine;
    updateOfflineStatus();
}

function handleOnline() {
    isOffline = false;
    updateOfflineStatus();
    showMessage('You are back online!', 'success');
    
    // Sync any offline data
    syncOfflineData();
}

function handleOffline() {
    isOffline = true;
    updateOfflineStatus();
    showMessage('You are offline. Some features may be limited.', 'warning');
}

function updateOfflineStatus() {
    if (isOffline) {
        document.body.classList.add('offline');
        showMessage('Working offline - data will sync when connection is restored', 'info');
    } else {
        document.body.classList.remove('offline');
    }
}

function syncOfflineData() {
    // Sync any data that was created while offline
    console.log('Syncing offline data...');
    // Implementation would depend on your backend
}

// Preload critical resources
function preloadCriticalResources() {
    // Preload important icons and assets
    const criticalResources = [
        '/icons/icon-192x192.png',
        '/icons/icon-512x512.png'
    ];
    
    criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = resource;
        document.head.appendChild(link);
    });
}

// Initialize deadline checking
setInterval(checkUpcomingDeadlines, 60000); // Check every minute

// Load data from localStorage on startup
function loadFromLocalStorage() {
    const savedCases = localStorage.getItem('lca_cases');
    const savedCallFor = localStorage.getItem('lca_call_for');
    const savedNotifications = localStorage.getItem('lca_notifications');
    const savedUser = localStorage.getItem('lca_user');
    
    if (savedCases) cases = JSON.parse(savedCases);
    if (savedCallFor) callForRequests = JSON.parse(savedCallFor);
    if (savedNotifications) notifications = JSON.parse(savedNotifications);
    if (savedUser) {
        const userData = JSON.parse(savedUser);
        currentUser = { ...currentUser, ...userData };
    }
}

// Load data when page loads
loadFromLocalStorage();
