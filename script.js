// State Management
const state = {
    currentChatId: null,
    chats: {},
    theme: 'dark',
    fontSize: 'normal',
    isTyping: false,
};

// DOM Elements
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const messagesContainer = document.getElementById('messagesContainer');
const welcomeScreen = document.getElementById('welcomeScreen');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.querySelector('.sidebar');
const newChatBtn = document.getElementById('newChatBtn');
const settingsBtn = document.getElementById('settingsBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const historyList = document.getElementById('historyList');
const navbarTitle = document.getElementById('navbarTitle');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const themeSelect = document.getElementById('themeSelect');
const fontSizeSelect = document.getElementById('fontSizeSelect');
const exportChatsBtn = document.getElementById('exportChatsBtn');
const deleteAllChatsBtn = document.getElementById('deleteAllChatsBtn');
const toast = document.getElementById('toast');
const menuToggle = document.getElementById('menuToggle');

// Initialize App
function initApp() {
    loadSettingsFromStorage();
    loadChatsFromStorage();
    setupEventListeners();
    applyTheme();
    createNewChat();
    updateChatHistory();
}

// Event Listeners
function setupEventListeners() {
    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keydown', handleInputKeydown);
    messageInput.addEventListener('input', adjustTextareaHeight);
    sidebarToggle.addEventListener('click', toggleSidebar);
    menuToggle.addEventListener('click', closeSidebar);
    newChatBtn.addEventListener('click', createNewChat);
    settingsBtn.addEventListener('click', openSettings);
    closeSettingsBtn.addEventListener('click', closeSettings);
    clearChatBtn.addEventListener('click', clearCurrentChat);
    themeSelect.addEventListener('change', changeTheme);
    fontSizeSelect.addEventListener('change', changeFontSize);
    exportChatsBtn.addEventListener('click', exportChats);
    deleteAllChatsBtn.addEventListener('click', deleteAllChats);

    // Suggestion chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            messageInput.value = chip.dataset.prompt;
            messageInput.focus();
            adjustTextareaHeight();
        });
    });

    // Close sidebar when clicking outside
    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target) && sidebar.classList.contains('active')) {
            closeSidebar();
        }
    });
}

// Message Functions
function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || state.isTyping) return;

    // Hide welcome screen
    welcomeScreen.style.display = 'none';

    // Add user message
    addMessage(message, 'user');

    // Clear input
    messageInput.value = '';
    adjustTextareaHeight();
    closeSidebar();

    // Save to current chat
    if (!state.currentChatId) createNewChat();
    state.chats[state.currentChatId].messages.push({
        id: Date.now(),
        text: message,
        sender: 'user',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    // Simulate AI response
    simulateAIResponse(message);

    // Save chats
    saveChatsToStorage();
}

function handleInputKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

function adjustTextareaHeight() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
}

function addMessage(text, sender) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = text;

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const actions = document.createElement('div');
    actions.className = 'message-actions';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'message-action-btn';
    copyBtn.innerHTML = '📋 Copy';
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!', 'success');
    });

    actions.appendChild(copyBtn);
    bubble.appendChild(content);
    bubble.appendChild(time);
    bubble.appendChild(actions);

    if (sender === 'user') {
        messageEl.appendChild(bubble);
        messageEl.appendChild(avatar);
    } else {
        messageEl.appendChild(avatar);
        messageEl.appendChild(bubble);
    }

    messagesContainer.appendChild(messageEl);
    scrollToBottom();
}

function simulateAIResponse(userMessage) {
    state.isTyping = true;
    sendBtn.disabled = true;

    // Add typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'message ai';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';

    const typing = document.createElement('div');
    typing.className = 'typing-indicator';
    typing.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    typingEl.appendChild(avatar);
    typingEl.appendChild(typing);
    messagesContainer.appendChild(typingEl);
    scrollToBottom();

    // Simulate delay and generate response
    setTimeout(() => {
        messagesContainer.removeChild(typingEl);

        const response = generateAIResponse(userMessage);

        const messageEl = document.createElement('div');
        messageEl.className = 'message ai';

        const responseAvatar = document.createElement('div');
        responseAvatar.className = 'message-avatar';
        responseAvatar.textContent = '🤖';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';

        const content = document.createElement('div');
        content.className = 'message-content';
        content.textContent = response;

        const time = document.createElement('div');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const actions = document.createElement('div');
        actions.className = 'message-actions';

        const copyBtn = document.createElement('button');
        copyBtn.className = 'message-action-btn';
        copyBtn.innerHTML = '📋 Copy';
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(response);
            showToast('Copied to clipboard!', 'success');
        });

        actions.appendChild(copyBtn);
        bubble.appendChild(content);
        bubble.appendChild(time);
        bubble.appendChild(actions);

        messageEl.appendChild(responseAvatar);
        messageEl.appendChild(bubble);
        messagesContainer.appendChild(messageEl);

        // Save AI response
        state.chats[state.currentChatId].messages.push({
            id: Date.now(),
            text: response,
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        saveChatsToStorage();
        updateChatHistory();
        scrollToBottom();
        state.isTyping = false;
        sendBtn.disabled = false;
    }, 1000 + Math.random() * 1000);
}

function generateAIResponse(userMessage) {
    const responses = {
        'quantum': 'Quantum computing uses quantum bits (qubits) that can exist in superposition, allowing computers to process multiple possibilities simultaneously. This enables quantum computers to solve certain complex problems much faster than classical computers.',
        'python': 'Here\'s a simple Python function:\n\ndef greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("World"))',
        'joke': 'Why did the developer go broke? Because he lost his cache! 😄',
        'hello': 'Hey! I\'m Soham AI, your friendly assistant. How can I help you today?',
        'hi': 'Hello! I\'m here to help. What can I do for you?',
        'default': 'That\'s an interesting question! I\'m still learning, but I\'m here to help. Feel free to ask me anything else.'
    };

    const lowerMessage = userMessage.toLowerCase();
    for (const key in responses) {
        if (lowerMessage.includes(key)) {
            return responses[key];
        }
    }

    return responses['default'];
}

// Chat Management
function createNewChat() {
    const chatId = Date.now().toString();
    state.currentChatId = chatId;
    state.chats[chatId] = {
        id: chatId,
        title: `Chat ${Object.keys(state.chats).length + 1}`,
        messages: [],
        createdAt: new Date().toLocaleString()
    };

    messagesContainer.innerHTML = '';
    welcomeScreen.style.display = 'flex';
    messageInput.value = '';
    adjustTextareaHeight();

    saveChatsToStorage();
    updateChatHistory();
    navbarTitle.textContent = 'Soham AI';
}

function switchChat(chatId) {
    state.currentChatId = chatId;
    messagesContainer.innerHTML = '';

    const chat = state.chats[chatId];
    if (chat.messages.length === 0) {
        welcomeScreen.style.display = 'flex';
    } else {
        welcomeScreen.style.display = 'none';
        chat.messages.forEach(msg => {
            addMessage(msg.text, msg.sender);
        });
    }

    navbarTitle.textContent = chat.title || 'Chat';
    updateChatHistory();
    closeSidebar();
}

function deleteChat(chatId, e) {
    e.stopPropagation();
    delete state.chats[chatId];
    saveChatsToStorage();

    if (state.currentChatId === chatId) {
        const remainingChats = Object.keys(state.chats);
        if (remainingChats.length > 0) {
            switchChat(remainingChats[remainingChats.length - 1]);
        } else {
            createNewChat();
        }
    }

    updateChatHistory();
    showToast('Chat deleted', 'success');
}

function clearCurrentChat() {
    if (!state.currentChatId) return;

    if (confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
        state.chats[state.currentChatId].messages = [];
        messagesContainer.innerHTML = '';
        welcomeScreen.style.display = 'flex';
        saveChatsToStorage();
        showToast('Chat cleared', 'success');
    }
}

function updateChatHistory() {
    historyList.innerHTML = '';

    Object.keys(state.chats)
        .sort((a, b) => b - a)
        .forEach(chatId => {
            const chat = state.chats[chatId];
            const item = document.createElement('div');
            item.className = `history-item ${state.currentChatId === chatId ? 'active' : ''}`;

            const titleEl = document.createElement('span');
            titleEl.textContent = chat.title || 'New Chat';
            titleEl.style.flex = '1';
            titleEl.style.overflow = 'hidden';
            titleEl.style.textOverflow = 'ellipsis';
            titleEl.style.whiteSpace = 'nowrap';

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'history-item-delete';
            deleteBtn.innerHTML = '×';
            deleteBtn.addEventListener('click', (e) => deleteChat(chatId, e));

            item.appendChild(titleEl);
            item.appendChild(deleteBtn);
            item.addEventListener('click', () => switchChat(chatId));

            historyList.appendChild(item);
        });
}

// Chat Title Suggestions
function generateChatTitle(messages) {
    if (messages.length === 0) return 'New Chat';
    const firstUserMsg = messages.find(m => m.sender === 'user');
    if (!firstUserMsg) return 'New Chat';
    return firstUserMsg.text.substring(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
}

// Settings
function openSettings() {
    settingsModal.classList.add('active');
}

function closeSettings() {
    settingsModal.classList.remove('active');
}

function changeTheme(e) {
    state.theme = e.target.value;
    applyTheme();
    localStorage.setItem('theme', state.theme);
}

function changeFontSize(e) {
    state.fontSize = e.target.value;
    document.body.className = `font-${state.fontSize}`;
    localStorage.setItem('fontSize', state.fontSize);
}

function applyTheme() {
    if (state.theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
    themeSelect.value = state.theme;
}

function exportChats() {
    const dataStr = JSON.stringify(state.chats, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `soham-ai-chats-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Chats exported successfully!', 'success');
}

function deleteAllChats() {
    if (confirm('Are you sure you want to delete all chats? This action cannot be undone.')) {
        state.chats = {};
        state.currentChatId = null;
        createNewChat();
        showToast('All chats deleted', 'success');
    }
}

// UI Functions
function toggleSidebar() {
    sidebar.classList.toggle('active');
}

function closeSidebar() {
    sidebar.classList.remove('active');
}

function scrollToBottom() {
    setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 0);
}

function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Storage Functions
function saveChatsToStorage() {
    localStorage.setItem('soham-ai-chats', JSON.stringify(state.chats));
}

function loadChatsFromStorage() {
    const saved = localStorage.getItem('soham-ai-chats');
    if (saved) {
        try {
            state.chats = JSON.parse(saved);
        } catch (e) {
            console.error('Error loading chats:', e);
            state.chats = {};
        }
    }
}

function loadSettingsFromStorage() {
    const theme = localStorage.getItem('theme') || 'dark';
    const fontSize = localStorage.getItem('fontSize') || 'normal';
    state.theme = theme;
    state.fontSize = fontSize;
    fontSizeSelect.value = fontSize;
    document.body.className = `font-${fontSize}`;
}

// Close modal when clicking outside
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        closeSettings();
    }
});

// Initialize
initApp();

// Add welcome screen back when no messages
window.addEventListener('beforeunload', () => {
    if (state.currentChatId && state.chats[state.currentChatId].messages.length === 0) {
        welcomeScreen.style.display = 'flex';
    }
});