// DOM Elements
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const chatMessages = document.getElementById('chatMessages');
const typingIndicator = document.getElementById('typingIndicator');
const clearChatButton = document.querySelector('.clear-chat');
const faqList = document.getElementById('faqList');
const quickQuestions = document.querySelectorAll('.quick-question');
const suggestionButtons = document.querySelectorAll('.suggestion-btn');
const categoryButtons = document.querySelectorAll('.category-btn');
const confidenceModal = document.getElementById('confidenceModal');
const confidenceFill = document.getElementById('confidenceFill');
const confidenceText = document.getElementById('confidenceText');
const closeModal = document.getElementById('closeModal');

// Load FAQs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadFAQs();
    setupEventListeners();
    initializeVoiceRecognition();
});

// Load all FAQs
async function loadFAQs() {
    try {
        const response = await fetch('/faqs');
        const data = await response.json();
        displayFAQs(data.faqs);
    } catch (error) {
        console.error('Error loading FAQs:', error);
    }
}

// Display FAQs in sidebar
function displayFAQs(faqs) {
    faqList.innerHTML = '';
    faqs.forEach(faq => {
        const faqItem = document.createElement('div');
        faqItem.className = 'faq-item';
        faqItem.innerHTML = `
            <div class="faq-question">${faq.question}</div>
            <span class="faq-category">${faq.category}</span>
        `;
        faqItem.addEventListener('click', () => askQuestion(faq.question));
        faqList.appendChild(faqItem);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Send message on button click
    sendButton.addEventListener('click', sendMessage);
    
    // Send message on Enter key (with Shift for new line)
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Quick questions
    quickQuestions.forEach(button => {
        button.addEventListener('click', () => askQuestion(button.textContent));
    });
    
    // Suggestion buttons
    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => askQuestion(button.textContent));
    });
    
    // Category filtering
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => filterByCategory(button.dataset.category));
    });
    
    // Clear chat
    clearChatButton.addEventListener('click', clearChat);
    
    // Close modal
    closeModal.addEventListener('click', () => {
        confidenceModal.style.display = 'none';
    });
    
    // Auto-resize textarea (if using textarea)
    messageInput.addEventListener('input', autoResize);
    
    // Theme toggle
    document.getElementById('toggleTheme')?.addEventListener('click', toggleTheme);
}

// Send message function
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Add user message to chat
    addMessage(message, 'user');
    messageInput.value = '';
    autoResize();
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Send message to server
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        
        // Hide typing indicator
        hideTypingIndicator();
        
        // Add bot response
        addMessage(data.bot_response, 'bot', data.confidence, data.matched_question);
        
        // Show confidence modal if confidence is low
        if (data.confidence < 0.5 && data.confidence > 0.2) {
            showConfidenceModal(data.confidence);
        }
        
        // Auto-scroll to bottom
        scrollToBottom();
        
    } catch (error) {
        console.error('Error:', error);
        hideTypingIndicator();
        addMessage('Sorry, I encountered an error. Please try again.', 'bot', 0);
    }
}

// Ask question from quick links
function askQuestion(question) {
    messageInput.value = question;
    sendMessage();
}

// Filter FAQs by category
function filterByCategory(category) {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        if (category === 'All' || item.querySelector('.faq-category').textContent === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Add message to chat
function addMessage(text, sender, confidence = 1, matchedQuestion = '') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    let confidenceBadge = '';
    if (sender === 'bot' && confidence < 1) {
        const confidencePercent = Math.round(confidence * 100);
        confidenceBadge = `
            <div class="confidence-badge" style="
                background: ${confidencePercent > 70 ? '#4CAF50' : confidencePercent > 40 ? '#FF9800' : '#f44336'};
                color: white;
                padding: 2px 8px;
                border-radius: 10px;
                font-size: 0.8rem;
                display: inline-block;
                margin-top: 8px;
            ">
                ${confidencePercent}% match
            </div>
        `;
    }
    
    let matchedInfo = '';
    if (matchedQuestion && confidence < 0.9) {
        matchedInfo = `
            <div class="matched-question" style="
                font-size: 0.85rem;
                color: #666;
                margin-top: 8px;
                padding: 8px;
                background: rgba(0,0,0,0.05);
                border-radius: 8px;
                border-left: 3px solid #4776E6;
            ">
                <strong>Matched with:</strong> ${matchedQuestion}
            </div>
        `;
    }
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${text}</p>
            ${confidenceBadge}
            ${matchedInfo}
        </div>
        <div class="message-time">${time}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = 'flex';
    scrollToBottom();
}

// Hide typing indicator
function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
}

// Clear chat history
function clearChat() {
    if (confirm('Are you sure you want to clear the chat?')) {
        // Keep only the welcome messages
        const welcomeMessages = Array.from(chatMessages.children).slice(0, 2);
        chatMessages.innerHTML = '';
        welcomeMessages.forEach(msg => chatMessages.appendChild(msg));
        scrollToBottom();
    }
}

// Auto-resize textarea
function autoResize() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 100) + 'px';
}

// Scroll to bottom of chat
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show confidence modal
function showConfidenceModal(confidence) {
    const confidencePercent = Math.round(confidence * 100);
    confidenceFill.style.width = `${confidencePercent}%`;
    confidenceText.textContent = `Your question was matched with ${confidencePercent}% confidence`;
    confidenceModal.style.display = 'flex';
}

// Voice recognition
function initializeVoiceRecognition() {
    const voiceButton = document.getElementById('voiceButton');
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        voiceButton.style.display = 'none';
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    voiceButton.addEventListener('click', () => {
        if (voiceButton.classList.contains('listening')) {
            recognition.stop();
            voiceButton.classList.remove('listening');
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
        } else {
            recognition.start();
            voiceButton.classList.add('listening');
            voiceButton.innerHTML = '<i class="fas fa-stop"></i>';
        }
    });
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        messageInput.value = transcript;
        voiceButton.classList.remove('listening');
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
        sendMessage();
    };
    
    recognition.onerror = () => {
        voiceButton.classList.remove('listening');
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
    };
}

// Theme toggle
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
}

// Check for saved theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
}

// Add dark theme CSS
const darkThemeCSS = `
    .dark-theme .container {
        background: #1a1a1a;
        color: #ffffff;
    }
    
    .dark-theme .sidebar,
    .dark-theme .faq-sidebar {
        background: #2d2d2d;
        border-color: #404040;
    }
    
    .dark-theme .category-btn,
    .dark-theme .quick-question,
    .dark-theme .faq-item {
        background: #333;
        color: #fff;
        border-color: #404040;
    }
    
    .dark-theme .bot-message .message-content {
        background: #333;
        color: #fff;
    }
    
    .dark-theme .footer {
        background: #2d2d2d;
    }
`;

const style = document.createElement('style');
style.textContent = darkThemeCSS;
document.head.appendChild(style);