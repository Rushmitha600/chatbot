// ============================================
// COMPLETE FAQ CHATBOT JAVASCRIPT
// Internship Project - Production Ready
// ============================================

// State Management
let state = {
    activeCategory: 'all',
    faqs: [],
    categories: [],
    messages: [],
    isDarkMode: false,
    isTyping: false
};

// DOM Elements
const elements = {
    // Input & Buttons
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    clearBtn: document.getElementById('clearBtn'),
    
    // Containers
    messagesContainer: document.getElementById('messagesContainer'),
    faqList: document.getElementById('faqList'),
    categoriesList: document.getElementById('categoriesList'),
    
    // Status & Info
    statusText: document.getElementById('statusText'),
    timeGreeting: document.getElementById('timeGreeting'),
    welcomeMessage: document.getElementById('welcomeMessage'),
    faqCount: document.getElementById('faqCount'),
    totalFaqs: document.getElementById('totalFaqs'),
    categoryCount: document.getElementById('categoryCount'),
    
    // Search
    faqSearch: document.getElementById('faqSearch'),
    
    // Buttons
    themeToggle: document.getElementById('themeToggle'),
    helpBtn: document.getElementById('helpBtn'),
    statsBtn: document.getElementById('statsBtn'),
    reportBtn: document.getElementById('reportBtn'),
    
    // Typing Indicator
    typingIndicator: document.getElementById('typingIndicator')
};

// ============================================
// INITIALIZATION
// ============================================

async function initializeApp() {
    console.log('🚀 Initializing FAQ Chatbot...');
    
    // Set time-based greeting
    setTimeBasedGreeting();
    
    // Load FAQs and categories
    await loadFAQs();
    
    // Setup event listeners
    setupEventListeners();
    
    // Check server status
    await checkServerStatus();
    
    // Load saved theme
    loadSavedTheme();
    
    console.log('✅ FAQ Chatbot initialized successfully!');
}

// ============================================
// TIME-BASED FEATURES
// ============================================

function setTimeBasedGreeting() {
    const hour = new Date().getHours();
    let greeting;
    
    if (hour >= 5 && hour < 12) {
        greeting = "Good morning! ☀️";
    } else if (hour >= 12 && hour < 17) {
        greeting = "Good afternoon! 🌤️";
    } else if (hour >= 17 && hour < 21) {
        greeting = "Good evening! 🌆";
    } else {
        greeting = "Hello! 🌙";
    }
    
    if (elements.timeGreeting) {
        elements.timeGreeting.textContent = `${greeting} How can I help?`;
    }
    
    if (elements.welcomeMessage) {
        elements.welcomeMessage.textContent = 
            `${greeting} I'm your AI FAQ assistant powered by NLP technology. I can answer questions about our services, policies, products, and more. Try asking me anything!`;
    }
}

// ============================================
// FAQ MANAGEMENT
// ============================================

async function loadFAQs() {
    try {
        const response = await fetch('/api/faqs');
        if (!response.ok) throw new Error('Failed to load FAQs');
        
        const data = await response.json();
        
        if (data.success) {
            state.faqs = data.faqs;
            state.categories = data.categories;
            
            // Update counts
            updateCounts(data.total, data.categories.length);
            
            // Render categories
            renderCategories(data.categories);
            
            // Render FAQs
            renderFAQs(data.faqs);
            
            return true;
        }
    } catch (error) {
        console.error('❌ Error loading FAQs:', error);
        showErrorMessage('Failed to load FAQs. Please refresh the page.');
        return false;
    }
}

function updateCounts(totalFAQs, totalCategories) {
    if (elements.faqCount) elements.faqCount.textContent = totalFAQs;
    if (elements.totalFaqs) elements.totalFaqs.textContent = totalFAQs;
    if (elements.categoryCount) elements.categoryCount.textContent = totalCategories;
}

function renderCategories(categories) {
    if (!elements.categoriesList) return;
    
    let html = `
        <div class="category-item active" data-category="all">
            <i class="fas fa-th-large"></i>
            <span>All Questions</span>
        </div>
    `;
    
    categories.forEach(category => {
        html += `
            <div class="category-item" data-category="${category}">
                <i class="fas fa-folder"></i>
                <span>${category}</span>
            </div>
        `;
    });
    
    elements.categoriesList.innerHTML = html;
    
    // Add click handlers
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            // Update active state
            document.querySelectorAll('.category-item').forEach(el => 
                el.classList.remove('active'));
            item.classList.add('active');
            
            // Filter FAQs
            const category = item.dataset.category;
            state.activeCategory = category;
            filterFAQs(category);
        });
    });
}

function renderFAQs(faqs) {
    if (!elements.faqList) return;
    
    if (faqs.length === 0) {
        elements.faqList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <span>No FAQs available</span>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    faqs.forEach(faq => {
        html += `
            <div class="faq-item" data-category="${faq.category}" data-id="${faq.id}">
                <div class="faq-question">
                    <i class="fas fa-question"></i>
                    <span>${faq.question}</span>
                </div>
                <span class="faq-category">${faq.category}</span>
            </div>
        `;
    });
    
    elements.faqList.innerHTML = html;
    
    // Add click handlers
    document.querySelectorAll('.faq-item').forEach(item => {
        item.addEventListener('click', () => {
            const question = item.querySelector('.faq-question span').textContent;
            elements.messageInput.value = question;
            sendMessage();
        });
    });
}

function filterFAQs(category) {
    const items = elements.faqList.querySelectorAll('.faq-item');
    let visibleCount = 0;
    
    items.forEach(item => {
        const itemCategory = item.dataset.category;
        
        if (category === 'all' || itemCategory === category) {
            item.style.display = 'block';
            visibleCount++;
        } else {
            item.style.display = 'none';
        }
    });
    
    // Update count
    if (elements.faqCount) {
        elements.faqCount.textContent = visibleCount;
    }
}

// ============================================
// CHAT FUNCTIONS
// ============================================

async function sendMessage() {
    const message = elements.messageInput.value.trim();
    if (!message) return;
    
    // Clear input
    elements.messageInput.value = '';
    
    // Add user message
    addMessage(message, 'user');
    
    // Show typing indicator
    showTyping();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();
        
        // Hide typing
        hideTyping();
        
        if (data.success) {
            // Add bot response
            addBotMessage(data);
        } else {
            addMessage(data.answer || 'Sorry, something went wrong.', 'bot');
        }
        
    } catch (error) {
        console.error('❌ Chat error:', error);
        hideTyping();
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const time = new Date().toLocaleTimeString([], { 
        hour: '2-digit', minute: '2-digit' 
    });
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-text">
                <p>${text}</p>
            </div>
            <div class="message-footer">
                <span class="time">${time}</span>
            </div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Store message
    state.messages.push({ text, sender, time });
    
    return messageDiv;
}

function addBotMessage(data) {
    const messageDiv = addMessage(data.answer, 'bot');
    
    // Add confidence score
    const confidence = Math.round(data.confidence * 100);
    const confidenceEl = messageDiv.querySelector('.message-footer');
    confidenceEl.innerHTML += `<span class="confidence">${confidence}%</span>`;
    
    // Add feedback buttons for good matches
    if (data.matched && confidence > 30) {
        addFeedbackButtons(messageDiv, data.answer);
    }
}

function addFeedbackButtons(messageDiv, answer) {
    const feedbackHtml = `
        <div class="feedback-section">
            <div class="feedback-question">
                <i class="fas fa-thumbs-up"></i>
                <span>Was this answer helpful?</span>
            </div>
            <div class="feedback-buttons">
                <button class="feedback-btn like" data-feedback="like">
                    <i class="fas fa-thumbs-up"></i>
                    <span>Yes</span>
                </button>
                <button class="feedback-btn dislike" data-feedback="dislike">
                    <i class="fas fa-thumbs-down"></i>
                    <span>No</span>
                </button>
            </div>
        </div>
    `;
    
    const messageContent = messageDiv.querySelector('.message-content');
    messageContent.innerHTML += feedbackHtml;
    
    // Add feedback handlers
    messageDiv.querySelector('.feedback-btn.like')?.addEventListener('click', (e) => {
        handleFeedback(e, 'like', answer);
    });
    
    messageDiv.querySelector('.feedback-btn.dislike')?.addEventListener('click', (e) => {
        handleFeedback(e, 'dislike', answer);
    });
}

async function handleFeedback(event, type, answer) {
    const button = event.currentTarget;
    const otherButton = button.parentElement.querySelector(
        `.feedback-btn.${type === 'like' ? 'dislike' : 'like'}`
    );
    
    // Update UI
    button.classList.add('active');
    button.disabled = true;
    if (otherButton) {
        otherButton.disabled = true;
        otherButton.classList.remove('active');
    }
    
    // Send feedback to server
    try {
        await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'feedback',
                message: answer,
                helpful: type === 'like'
            })
        });
    } catch (error) {
        console.warn('Failed to save feedback:', error);
    }
    
    // Show thank you message
    const feedbackSection = button.closest('.feedback-section');
    if (feedbackSection) {
        const thankYou = document.createElement('div');
        thankYou.className = 'thank-you';
        thankYou.innerHTML = `
            <span style="color: #4CAF50;">
                <i class="fas fa-check-circle"></i>
                Thank you for your feedback!
            </span>
        `;
        feedbackSection.appendChild(thankYou);
    }
}

function showTyping() {
    state.isTyping = true;
    if (elements.typingIndicator) {
        elements.typingIndicator.style.display = 'flex';
    }
    scrollToBottom();
}

function hideTyping() {
    state.isTyping = false;
    if (elements.typingIndicator) {
        elements.typingIndicator.style.display = 'none';
    }
}

function scrollToBottom() {
    if (elements.messagesContainer) {
        elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
    }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function setupSearch() {
    if (!elements.faqSearch) return;
    
    elements.faqSearch.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase().trim();
        
        if (!searchTerm) {
            filterFAQs(state.activeCategory);
            return;
        }
        
        const items = elements.faqList.querySelectorAll('.faq-item');
        let visibleCount = 0;
        
        items.forEach(item => {
            const question = item.querySelector('.faq-question span').textContent.toLowerCase();
            const category = item.querySelector('.faq-category').textContent.toLowerCase();
            
            if (question.includes(searchTerm) || category.includes(searchTerm)) {
                item.style.display = 'block';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });
        
        // Update count
        if (elements.faqCount) {
            elements.faqCount.textContent = visibleCount;
        }
    });
}

// ============================================
// THEME MANAGEMENT
// ============================================

function toggleTheme() {
    state.isDarkMode = !state.isDarkMode;
    document.body.classList.toggle('dark-theme', state.isDarkMode);
    
    // Update button icon
    if (elements.themeToggle) {
        const icon = elements.themeToggle.querySelector('i');
        if (icon) {
            icon.className = state.isDarkMode ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    // Save preference
    localStorage.setItem('faqChatbotTheme', state.isDarkMode ? 'dark' : 'light');
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('faqChatbotTheme');
    if (savedTheme === 'dark') {
        state.isDarkMode = true;
        document.body.classList.add('dark-theme');
        
        if (elements.themeToggle) {
            const icon = elements.themeToggle.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Send message
    if (elements.sendBtn) {
        elements.sendBtn.addEventListener('click', sendMessage);
    }
    
    // Enter key to send
    if (elements.messageInput) {
        elements.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
    
    // Clear chat
    if (elements.clearBtn) {
        elements.clearBtn.addEventListener('click', () => {
            if (confirm('Clear all chat messages?')) {
                const welcomeMsg = elements.messagesContainer.querySelector('.message.bot');
                elements.messagesContainer.innerHTML = '';
                if (welcomeMsg) {
                    elements.messagesContainer.appendChild(welcomeMsg);
                }
                state.messages = [];
            }
        });
    }
    
    // Theme toggle
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Quick question buttons
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.dataset.question;
            if (question) {
                elements.messageInput.value = question;
                sendMessage();
            }
        });
    });
    
    // Search
    setupSearch();
    
    // Footer buttons
    if (elements.helpBtn) {
        elements.helpBtn.addEventListener('click', () => {
            alert('FAQ Chatbot Help:\n\n1. Type your question in the input box\n2. Click on FAQ items to ask them\n3. Use categories to filter questions\n4. Click 👍/👎 to provide feedback\n\nPowered by NLP & Cosine Similarity');
        });
    }
    
    if (elements.statsBtn) {
        elements.statsBtn.addEventListener('click', () => {
            alert(`System Statistics:\n\n• Total FAQs: ${state.faqs.length}\n• Categories: ${state.categories.length}\n• Messages: ${state.messages.length}\n• Active Category: ${state.activeCategory}\n• Dark Mode: ${state.isDarkMode ? 'On' : 'Off'}`);
        });
    }
    
    if (elements.reportBtn) {
        elements.reportBtn.addEventListener('click', () => {
            alert('To report an issue:\n1. Check browser console (F12)\n2. Restart the Flask server\n3. Contact supervisor with error details\n\nThank you for helping improve the system!');
        });
    }
}

// ============================================
// SERVER STATUS
// ============================================

async function checkServerStatus() {
    try {
        const response = await fetch('/api/status');
        if (response.ok) {
            const data = await response.json();
            if (elements.statusText) {
                elements.statusText.textContent = 'Online';
                elements.statusText.style.color = '#4CAF50';
            }
            return true;
        }
    } catch (error) {
        console.warn('Server status check failed');
    }
    
    if (elements.statusText) {
        elements.statusText.textContent = 'Offline';
        elements.statusText.style.color = '#F44336';
    }
    return false;
}

// ============================================
// ERROR HANDLING
// ============================================

function showErrorMessage(message) {
    if (elements.messagesContainer) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message bot';
        errorDiv.innerHTML = `
            <div class="message-content">
                <div class="message-text">
                    <p style="color: #F44336;"><i class="fas fa-exclamation-triangle"></i> ${message}</p>
                </div>
            </div>
        `;
        elements.messagesContainer.appendChild(errorDiv);
        scrollToBottom();
    }
}

// ============================================
// START APPLICATION
// ============================================

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);

// Focus on input
if (elements.messageInput) {
    elements.messageInput.focus();
}