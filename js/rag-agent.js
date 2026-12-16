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
                    getAssistantBubble().innerHTML = formatMarkdown(streamedAnswer, { cleanAssistant: true });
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


    // Render a small, HTML-safe Markdown subset for user and assistant messages.
    function formatMarkdown(text, options = {}) {
        if (typeof text !== 'string' || !text) return '';

        let source = text.replace(/\r\n?/g, '\n');
        if (options.cleanAssistant) {
            // Hide retrieval citation IDs that are implementation details in chat prose.
            source = source
                .replace(/\[(?:S|source)\s*\d+\]/gi, '')
                .replace(/\bS\d+\b/gi, '')
                .split('\n')
                .filter(line => line.trim()
                    && !/^\s*(?:sources?|references?)\s*:?\s*$/i.test(line)
                    && !/^\s*[-*\s()[\].,:;]+\s*$/.test(line))
                .join('\n')
                .replace(/[ \t]{2,}/g, ' ')
                .replace(/\s+([,.;!?])/g, '$1');
        }

        const escapeHtml = value => value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const renderInline = value => {
            const codeSpans = [];
            let html = escapeHtml(value).replace(/`([^`\n]+)`/g, (_, code) => {
                const token = `\u0000CODE${codeSpans.length}\u0000`;
                codeSpans.push(`<code>${code}</code>`);
                return token;
            });

            html = html
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/__(.+?)__/g, '<strong>$1</strong>')
                .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
                .replace(/(^|[^_])_([^_\n]+)_(?!_)/g, '$1<em>$2</em>')
                .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*|#[^\s)]*)\)/gi, (match, label, url) => {
                    const safeUrl = /^(https?:\/\/|mailto:|\/|#)/i.test(url) ? url : null;
                    return safeUrl
                        ? `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`
                        : match;
                });

            return html.replace(/\u0000CODE(\d+)\u0000/g, (_, index) => codeSpans[Number(index)]);
        };

        const lines = source.split('\n');
        const blocks = [];
        let index = 0;
        while (index < lines.length) {
            const line = lines[index];
            const trimmed = line.trim();
            if (!trimmed) {
                index++;
                continue;
            }

            const fence = trimmed.match(/^```([\w-]*)\s*$/);
            if (fence) {
                index++;
                const codeLines = [];
                while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
                    codeLines.push(lines[index++]);
                }
                if (index < lines.length) index++;
                const languageClass = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : '';
                blocks.push(`<pre><code${languageClass}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
                continue;
            }

            const heading = trimmed.match(/^(#{1,6})\s+(.+?)\s*#*$/);
            if (heading) {
                const level = Math.min(heading[1].length, 4);
                blocks.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
                index++;
                continue;
            }

            if (/^(---+|___+|\*\*\*+)\s*$/.test(trimmed)) {
                blocks.push('<hr>');
                index++;
                continue;
            }

            if (/^>\s?/.test(trimmed)) {
                const quoteLines = [];
                while (index < lines.length && /^\s*>/.test(lines[index])) {
                    quoteLines.push(lines[index++].replace(/^\s*>\s?/, ''));
                }
                blocks.push(`<blockquote><p>${quoteLines.map(renderInline).join('<br>')}</p></blockquote>`);
                continue;
            }

            const listMatch = trimmed.match(/^([-*+]\s+|\d+[.)]\s+)(.+)$/);
            if (listMatch) {
                const ordered = /^\d/.test(listMatch[1]);
                const tag = ordered ? 'ol' : 'ul';
                const items = [];
                while (index < lines.length) {
                    const itemMatch = lines[index].trim().match(/^([-*+]\s+|\d+[.)]\s+)(.+)$/);
                    if (!itemMatch || /^\d/.test(itemMatch[1]) !== ordered) break;
                    items.push(`<li>${renderInline(itemMatch[2])}</li>`);
                    index++;
                }
                blocks.push(`<${tag}>${items.join('')}</${tag}>`);
                continue;
            }

            const paragraphLines = [];
            while (index < lines.length && lines[index].trim()) {
                const current = lines[index].trim();
                if (/^```/.test(current) || /^(#{1,6})\s+/.test(current) || /^>\s?/.test(current)
                    || /^([-*+]\s+|\d+[.)]\s+)/.test(current) || /^(---+|___+|\*\*\*+)\s*$/.test(current)) break;
                paragraphLines.push(current);
                index++;
            }
            if (paragraphLines.length) {
                blocks.push(`<p>${paragraphLines.map(renderInline).join(' ')}</p>`);
            } else {
                // Avoid an infinite loop for an unsupported standalone Markdown marker.
                blocks.push(`<p>${renderInline(lines[index])}</p>`);
                index++;
            }
        }

        return blocks.join('');
    }

    // Wire up after DOM load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
