/**
 * RAG Chat Agent UI Controller
 * Dedicated script for managing the AI chatbot popup and backend API connection.
 */

(function () {
    'use strict';

    // API Endpoint: Azure Container App Production API
    const RAG_API_BASE_URL = 'https://ragpipeline.grayground-1f565d06.centralindia.azurecontainerapps.io/api/v1';

    let currentSessionId = sessionStorage.getItem('rag_session_id') || null;

    // DOM Elements
    let chatTriggerBtn = null;
    let chatCloseBtn = null;
    let chatContainer = null;
    let chatMessages = null;
    let chatInput = null;
    let sendBtn = null;
    let statusIndicator = null;
    let statusCheckInProgress = false;
    let statusRetryTimer = null;
    let queryInProgress = false;

    // Make the chat widget draggable/floating
    function makeDraggable(elmnt, handle) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        handle.style.cursor = 'move';
        handle.addEventListener('mousedown', dragMouseDown);

        function dragMouseDown(e) {
            // Don't drag if clicking buttons, status indicators or scrollbars
            if (e.target.closest('#rag-chat-close-btn') || e.target.closest('.rag-status-indicator')) {
                return;
            }
            if (window.innerWidth <= 576) {
                return; // Do not drag on mobile fullscreen
            }

            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;

            // Retrieve current coordinates
            const rect = elmnt.getBoundingClientRect();
            elmnt.style.bottom = 'auto';
            elmnt.style.right = 'auto';
            elmnt.style.left = rect.left + 'px';
            elmnt.style.top = rect.top + 'px';

            document.addEventListener('mouseup', closeDragElement);
            document.addEventListener('mousemove', elementDrag);
        }

        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;

            let newTop = elmnt.offsetTop - pos2;
            let newLeft = elmnt.offsetLeft - pos1;

            // Constrain within viewport
            const rect = elmnt.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            newLeft = Math.max(0, Math.min(newLeft, viewportWidth - rect.width));
            newTop = Math.max(0, Math.min(newTop, viewportHeight - rect.height));

            elmnt.style.top = newTop + 'px';
            elmnt.style.left = newLeft + 'px';
        }

        function closeDragElement() {
            document.removeEventListener('mouseup', closeDragElement);
            document.removeEventListener('mousemove', elementDrag);
        }
    }

    // Initialize Widget
    function init() {
        chatTriggerBtn = document.getElementById('agent-nav-btn');
        chatCloseBtn = document.getElementById('rag-chat-close-btn');
        chatContainer = document.getElementById('rag-chat-container');
        chatMessages = document.getElementById('rag-chat-messages');
        chatInput = document.getElementById('rag-chat-input');
        sendBtn = document.getElementById('rag-chat-send-btn');
        statusIndicator = document.getElementById('rag-status-indicator');

        if (!chatTriggerBtn || !chatCloseBtn || !chatContainer || !chatMessages || !chatInput || !sendBtn) {
            console.error('RAG Chat Widget: Required HTML elements not found.');
            return;
        }

        // Make chat window draggable
        const chatWidget = document.getElementById('rag-chat-widget');
        const chatHeader = chatContainer.querySelector('.rag-chat-header');
        if (chatWidget && chatHeader) {
            makeDraggable(chatWidget, chatHeader);
        }

        // Click Event: Open Chat from Navigation Tab
        chatTriggerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleChat();
        });

        // Click Event: Close Button
        chatCloseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeChat();
        });

        // Click Event: Click outside container to close it (except on navigation button)
        document.addEventListener('click', (e) => {
            if (chatContainer.classList.contains('is-open')) {
                if (!chatContainer.contains(e.target) && e.target !== chatTriggerBtn) {
                    closeChat();
                }
            }
        });

        // Click Event: Send button
        sendBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sendMessage();
        });

        // Keydown Event: Press Enter to send
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
            }
        });

        window.addEventListener('online', () => {
            if (chatContainer.classList.contains('is-open')) checkBackendStatus();
        });

    }

    // Toggle open state
    function toggleChat() {
        const isOpen = chatContainer.classList.toggle('is-open');
        if (isOpen) {
            chatInput.focus();
            checkBackendStatus();
        } else if (statusRetryTimer) {
            clearTimeout(statusRetryTimer);
            statusRetryTimer = null;
        }
    }

    // Explicit close
    function closeChat() {
        chatContainer.classList.remove('is-open');
        if (statusRetryTimer) {
            clearTimeout(statusRetryTimer);
            statusRetryTimer = null;
        }
    }

    function scheduleStatusCheck(delayMs) {
        if (statusRetryTimer) clearTimeout(statusRetryTimer);
        if (!chatContainer || !chatContainer.classList.contains('is-open')) return;

        statusRetryTimer = setTimeout(() => {
            statusRetryTimer = null;
            checkBackendStatus();
        }, delayMs);
    }

    // Check Backend Connection Status (Azure Production Endpoint)
    async function checkBackendStatus() {
        if (!statusIndicator || statusCheckInProgress || queryInProgress) return;

        statusCheckInProgress = true;
        if (statusRetryTimer) {
            clearTimeout(statusRetryTimer);
            statusRetryTimer = null;
        }

        setStatus('connecting', 'Connecting...');
        const timeoutMs = 15000;
        const maxAttempts = 2;
        let failureLabel = 'Offline';
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

            try {
                const response = await fetch(`${RAG_API_BASE_URL}/status`, {
                    method: 'GET',
                    headers: { 'Accept': 'application/json' },
                    cache: 'no-store',
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error(`Status check returned HTTP ${response.status}`);
                }

                const data = await response.json();
                if (data.status !== 'running') {
                    throw new Error(`Unexpected backend status: ${data.status}`);
                }

                const documentCount = Number.isFinite(data.document_count) ? data.document_count : 0;
                if (queryInProgress) {
                    statusCheckInProgress = false;
                    return;
                }
                setStatus('online', `Online • ${documentCount} docs`);
                statusCheckInProgress = false;
                scheduleStatusCheck(30000);
                return;
            } catch (error) {
                if (!(error instanceof TypeError) && error.name !== 'AbortError' && error.name !== 'TimeoutError') {
                    failureLabel = 'Unavailable';
                }
                console.warn(`Production RAG API status check ${attempt}/${maxAttempts}:`, error);
            } finally {
                clearTimeout(timeoutId);
            }

            if (attempt < maxAttempts) {
                setStatus('connecting', 'Reconnecting...');
                await new Promise(resolve => setTimeout(resolve, 800));
            }
        }

        statusCheckInProgress = false;
        if (queryInProgress) return;
        setStatus('error', failureLabel);
        scheduleStatusCheck(10000);
    }

    // Update Status Indicator CSS & Text
    function setStatus(state, text) {
        if (!statusIndicator) return;
        statusIndicator.className = `rag-status-indicator ${state}`;
        const textSpan = statusIndicator.querySelector('.status-text');
        if (textSpan) textSpan.textContent = text;
    }

    // Append Message Bubble to Log
    function appendMessage(role, htmlContent) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `rag-message ${role}`;

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'rag-message-bubble';
        bubbleDiv.innerHTML = htmlContent;
        messageDiv.appendChild(bubbleDiv);

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
        return bubbleDiv;
    }

    // Append Loading/Thinking Bouncing Dots Indicator
    function showThinkingIndicator() {
        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = 'rag-message assistant thinking-container';
        thinkingDiv.id = 'rag-thinking-placeholder';

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'rag-message-bubble';
        bubbleDiv.innerHTML = `
            <div class="rag-thinking-indicator">
                <span class="rag-thinking-dot"></span>
                <span class="rag-thinking-dot"></span>
                <span class="rag-thinking-dot"></span>
            </div>
        `;

        thinkingDiv.appendChild(bubbleDiv);
        chatMessages.appendChild(thinkingDiv);
        scrollToBottom();
    }

    // Remove Bouncing Dots Indicator
    function removeThinkingIndicator() {
        const indicator = document.getElementById('rag-thinking-placeholder');
        if (indicator) {
            indicator.remove();
        }
    }

    // Scroll chat area to bottom
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Process & Send User Query
    async function sendMessage() {
        const queryText = chatInput.value.trim();
        if (!queryText || queryInProgress) return;

        queryInProgress = true;
        sendBtn.disabled = true;
        chatInput.disabled = true;
        if (statusRetryTimer) {
            clearTimeout(statusRetryTimer);
            statusRetryTimer = null;
        }

        // Clear user input
        chatInput.value = '';

        // Add user message to UI
        appendMessage('user', formatMarkdown(queryText));

        // Add loading state
        showThinkingIndicator();
        setStatus('thinking', 'Thinking...');

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 240000);
        let reader = null;
        let assistantBubble = null;
        let streamedAnswer = '';
        let streamCompleted = false;

        const rememberSession = (sessionId) => {
            if (typeof sessionId !== 'string' || !sessionId) return;
            currentSessionId = sessionId;
            sessionStorage.setItem('rag_session_id', sessionId);
        };

        const getAssistantBubble = () => {
            if (!assistantBubble) {
                removeThinkingIndicator();
                assistantBubble = appendMessage('assistant', '');
            }
            return assistantBubble;
        };

        try {
            const requestBody = {
                query: queryText,
                session_id: currentSessionId,
                progress: true
            };
            const startStream = () => fetch(`${RAG_API_BASE_URL}/query/stream`, {
                method: 'POST',
                headers: {
                    'Accept': 'text/event-stream',
                    'Content-Type': 'application/json'
                },
                cache: 'no-store',
                body: JSON.stringify(requestBody),
                signal: controller.signal
            });

            let response = await startStream();
            if (response.status === 404 && currentSessionId) {
                currentSessionId = null;
                sessionStorage.removeItem('rag_session_id');
                requestBody.session_id = null;
                response = await startStream();
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const detail = typeof errorData.detail === 'string'
                    ? errorData.detail
                    : `RAG stream request returned HTTP ${response.status}`;
                const error = new Error(detail);
                error.status = response.status;
                throw error;
            }

            const contentType = response.headers.get('content-type') || '';
            if (!contentType.toLowerCase().startsWith('text/event-stream')) {
                const error = new Error(`Expected an event stream but received ${contentType || 'an unknown content type'}`);
                error.status = response.status;
                throw error;
            }
            if (!response.body) throw new Error('The RAG API returned no readable response stream.');

            reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            const handleFrame = (frame) => {
                const data = frame.split('\n')
                    .filter(line => line.startsWith('data:'))
                    .map(line => line.slice(5).replace(/^ /, ''))
                    .join('\n')
                    .trim();
                if (!data) return;
                if (data === '[DONE]') {
                    streamCompleted = true;
                    return;
                }

                const event = JSON.parse(data);
                rememberSession(event.session_id);
                if (event.type === 'error') {
                    const error = new Error(event.content || 'The RAG service reported a stream error.');
                    error.serverReported = true;
                    throw error;
                }
                if (event.type === 'token' && typeof event.content === 'string') {
                    streamedAnswer += event.content;
                    getAssistantBubble().innerHTML = formatMarkdown(streamedAnswer);
                    scrollToBottom();
                }
            };

            while (!streamCompleted) {
                const { value, done } = await reader.read();
                if (done) {
                    buffer += decoder.decode();
                    buffer = buffer.replace(/\r\n/g, '\n');
                    for (const frame of buffer.split('\n\n')) {
                        handleFrame(frame);
                        if (streamCompleted) break;
                    }
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                buffer = buffer.replace(/\r\n/g, '\n');
                const frames = buffer.split('\n\n');
                buffer = frames.pop();
                for (const frame of frames) {
                    handleFrame(frame);
                    if (streamCompleted) break;
                }
            }

            if (!streamCompleted) throw new Error('The RAG response stream ended before its completion event.');
            removeThinkingIndicator();
            if (!assistantBubble) getAssistantBubble();
            setStatus('online', 'Online');
        } catch (error) {
            console.error('RAG query stream failed:', error);
            removeThinkingIndicator();
            const errorBubble = getAssistantBubble();
            const errorLine = document.createElement('div');
            errorLine.className = 'rag-error-message';
            errorLine.textContent = error.message;
            errorBubble.appendChild(errorLine);

            const backendResponded = error.status || error.serverReported || !(error instanceof TypeError || error.name === 'AbortError' || error.name === 'TimeoutError');
            setStatus('error', backendResponded ? `Unavailable${error.status ? ` (${error.status})` : ''}` : 'Offline');
        } finally {
            clearTimeout(timeoutId);
            if (reader) await reader.cancel().catch(() => {});
            queryInProgress = false;
            sendBtn.disabled = false;
            chatInput.disabled = false;
            if (chatContainer.classList.contains('is-open')) chatInput.focus();
            scheduleStatusCheck(statusIndicator.classList.contains('online') ? 30000 : 10000);
        }
    }


    // Safe Markdown Formatter (Bold, Italic, Code, Lists, Line Breaks)
    function formatMarkdown(text) {
        if (!text) return '';

        // Escape HTML tags to protect against XSS
        let html = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Bold: **text**
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Italic: *text*
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Inline code: `code`
        html = html.replace(/`(.*?)`/g, '<code>$1</code>');

        // Simple Lists (lines beginning with "- " or "* ")
        const lines = html.split('\n');
        let inList = false;
        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                const liText = trimmed.substring(2);
                if (!inList) {
                    lines[i] = `<ul style="margin-left: 16px; margin-top: 4px; margin-bottom: 4px; padding-left: 0; list-style-type: disc;"><li>${liText}</li>`;
                    inList = true;
                } else {
                    lines[i] = `<li>${liText}</li>`;
                }
            } else {
                if (inList) {
                    lines[i] = `</ul>${lines[i]}`;
                    inList = false;
                }
            }
        }
        if (inList) {
            lines.push('</ul>');
        }

        html = lines.join('\n');

        // Newlines to breaklines (outside lists)
        html = html.replace(/\n/g, '<br>');

        // Clean up empty lines from list conversions
        html = html.replace(/<\/ul><br>/g, '</ul>');
        html = html.replace(/<\/li><br>/g, '</li>');

        return html;
    }

    // Wire up after DOM load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
