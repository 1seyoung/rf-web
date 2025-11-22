// 채팅 메시지 관리
class ChatManager {
    constructor() {
        this.messages = [];
        this.ws = null;
        this.isConnected = false;
    }
    
    // WebSocket 연결 (나중에 구현)
    connect() {
        // TODO: WebSocket 연결
        console.log('WebSocket connection will be implemented');
    }
    
    // 메시지 추가
    addMessage(sender, text, type = 'text') {
        const message = {
            id: `msg-${Date.now()}`,
            sender: sender, // 'ai' or 'user'
            text: text,
            type: type,
            timestamp: Date.now()
        };
        
        this.messages.push(message);
        this.renderMessage(message);
        this.scrollToBottom();
        this.save();
        
        return message;
    }
    
    // 메시지 렌더링
    renderMessage(message) {
        const container = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender}-message`;
        messageDiv.dataset.id = message.id;
        
        const time = this.formatTime(message.timestamp);
        
        if (message.sender === 'ai') {
            messageDiv.innerHTML = `
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <div class="message-text">${this.formatText(message.text)}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-avatar">👤</div>
                <div class="message-content">
                    <div class="message-text">${this.formatText(message.text)}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
        }
        
        container.appendChild(messageDiv);
    }
    
    // 텍스트 포맷팅 (줄바꿈 처리)
    formatText(text) {
        return text.replace(/\n/g, '<br>');
    }
    
    // 시간 포맷팅
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        
        const diffMinutes = Math.floor((now - date) / 60000);
        
        if (diffMinutes < 1) return '방금 전';
        if (diffMinutes < 60) return `${diffMinutes}분 전`;
        if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}시간 전`;
        
        return date.toLocaleDateString('ko-KR');
    }
    
    // 타이핑 인디케이터 표시
    showTyping() {
        const container = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message ai-message';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        container.appendChild(typingDiv);
        this.scrollToBottom();
    }
    
    // 타이핑 인디케이터 제거
    hideTyping() {
        const typing = document.getElementById('typing-indicator');
        if (typing) {
            typing.remove();
        }
    }
    
    // 스크롤 맨 아래로
    scrollToBottom() {
        const container = document.getElementById('chatMessages');
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 100);
    }
    
    // AI 상태 업데이트
    updateStatus(status) {
        const statusEl = document.getElementById('aiStatus');
        if (statusEl) {
            statusEl.textContent = status;
            statusEl.classList.toggle('active', status !== '대기 중');
        }
    }
    
    // 메시지 전송 (AI에게)
    async sendMessage(text) {
        // 사용자 메시지 추가
        this.addMessage('user', text);
        
        // AI 응답 시뮬레이션 (나중에 WebSocket으로 교체)
        this.showTyping();
        this.updateStatus('생각 중...');
        
        // TODO: 실제 AI 응답 받기
        setTimeout(() => {
            this.hideTyping();
            this.addMessage('ai', this.generateMockResponse(text));
            this.updateStatus('대기 중');
        }, 2000);
    }
    
    // Mock AI 응답 (임시)
    generateMockResponse(userMessage) {
        const lower = userMessage.toLowerCase();
        
        if (lower.includes('침대')) {
            return '침대를 배치하시는군요! 🛏️\n방1의 북쪽 창가에 배치하는 것을 추천드립니다.\n침대 크기는 어떻게 할까요?\n• 싱글 (1m x 2m)\n• 더블 (1.5m x 2m)\n• 퀸 (2m x 2m)';
        }
        
        if (lower.includes('소파')) {
            return '소파를 배치하시는군요! 🛋️\n거실 중앙이나 벽 쪽에 배치하면 좋습니다.\n소파 크기는?\n• 1인용 (1m x 1m)\n• 2인용 (1.5m x 1m)\n• 3인용 (2m x 1m)';
        }
        
        if (lower.includes('미니멀') || lower.includes('북유럽')) {
            return '미니멀 북유럽 스타일 좋네요! 🌿\n화이트, 베이지, 우드 톤으로 구성하겠습니다.\n\n어떤 가구를 배치할까요?\n예: "침대, 책상, 소파 넣어줘"';
        }
        
        if (lower.includes('모던')) {
            return '모던 스타일이군요! ⚫\n블랙, 화이트, 그레이 톤으로 깔끔하게 구성하겠습니다.\n\n필요한 가구를 말씀해주세요!';
        }
        
        return '알겠습니다! 더 구체적으로 말씀해주시면 도와드리겠습니다.\n\n예를 들어:\n• "침대랑 책상 넣어줘"\n• "소파 배치해줘"\n• "미니멀한 느낌으로"';
    }
    
    // 초기화
    clear() {
        this.messages = [];
        const container = document.getElementById('chatMessages');
        // 첫 메시지만 남기고 모두 삭제
        while (container.children.length > 1) {
            container.removeChild(container.lastChild);
        }
        this.save();
    }
    
    // 저장
    save() {
        localStorage.setItem(CONFIG.CHAT_STORAGE_KEY, JSON.stringify(this.messages));
    }
    
    // 불러오기
    load() {
        const saved = localStorage.getItem(CONFIG.CHAT_STORAGE_KEY);
        if (saved) {
            this.messages = JSON.parse(saved);
            // 첫 메시지 제외하고 렌더링
            const container = document.getElementById('chatMessages');
            while (container.children.length > 1) {
                container.removeChild(container.lastChild);
            }
            this.messages.forEach(msg => this.renderMessage(msg));
            return true;
        }
        return false;
    }
}