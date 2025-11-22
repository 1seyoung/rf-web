// 가구 배치 + 채팅 메인 로직
class FurnitureChatApp {
    constructor() {
        // 매니저들 초기화
        this.gridManager = new GridManager();
        this.furnitureManager = new FurnitureManager();
        this.chatManager = new ChatManager();
        
        // 캔버스 설정
        this.canvas = document.getElementById('furnitureCanvas');
        this.renderer = new FurnitureRenderer(
            this.canvas, 
            this.gridManager, 
            this.furnitureManager
        );
        
        this.init();
    }
    
    init() {
        // 도면 불러오기
        if (!this.gridManager.load()) {
            alert('도면을 먼저 작성해주세요!');
            window.location.href = 'layout-editor.html';
            return;
        }
        
        // 가구 불러오기 (있으면)
        this.furnitureManager.load();
        
        // 채팅 불러오기 (있으면)
        this.chatManager.load();
        
        // 렌더링
        this.renderer.updateCanvasSize();
        this.renderer.render();
        this.updateUI();
        
        // 이벤트 리스너 설정
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // 채팅 입력
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('sendBtn');
        
        sendBtn.addEventListener('click', () => {
            this.sendMessage();
        });
        
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // 빠른 응답 버튼
        document.querySelectorAll('.quick-reply-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const message = e.currentTarget.dataset.message;
                chatInput.value = message;
                this.sendMessage();
            });
        });
        
        // 캔버스 이벤트
        this.canvas.addEventListener('click', (e) => {
            this.onCanvasClick(e);
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            this.onCanvasHover(e);
        });
        
        // 버튼들
        document.getElementById('resetChat').addEventListener('click', () => {
            if (confirm('대화를 초기화하시겠습니까?')) {
                this.chatManager.clear();
            }
        });
        
        document.getElementById('completeBtn').addEventListener('click', () => {
            this.complete();
        });
        
        // 줌 버튼 (나중에 구현)
        document.getElementById('zoomIn').addEventListener('click', () => {
            console.log('Zoom in');
        });
        
        document.getElementById('zoomOut').addEventListener('click', () => {
            console.log('Zoom out');
        });
        
        document.getElementById('resetView').addEventListener('click', () => {
            this.renderer.render();
        });
    }
    
    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (message) {
            this.chatManager.sendMessage(message);
            input.value = '';
            input.focus();
            
            // 메시지 파싱 및 가구 배치 (간단한 예시)
            this.parseAndPlaceFurniture(message);
        }
    }
    
    // 메시지에서 가구 배치 명령 파싱 (임시)
    parseAndPlaceFurniture(message) {
        const lower = message.toLowerCase();
        
        // 간단한 키워드 매칭
        if (lower.includes('침대')) {
            const type = lower.includes('싱글') ? 'bed_single' : 
                        lower.includes('퀸') ? 'bed_queen' : 'bed_double';
            this.autoPlaceFurniture(type, 'room1');
        }
        
        if (lower.includes('소파')) {
            const type = lower.includes('1인') ? 'sofa_1' :
                        lower.includes('3인') ? 'sofa_3' : 'sofa_2';
            this.autoPlaceFurniture(type, 'room1');
        }
        
        if (lower.includes('책상')) {
            this.autoPlaceFurniture('desk', 'room1');
        }
        
        if (lower.includes('식탁')) {
            const type = lower.includes('4인') ? 'dining_table_4' : 'dining_table_2';
            this.autoPlaceFurniture(type, 'kitchen');
        }
    }
    
    // 자동 가구 배치 (간단한 알고리즘)
    autoPlaceFurniture(furnitureType, preferredRoom) {
        const config = CONFIG.FURNITURE_TYPES[furnitureType];
        if (!config) return;
        
        // 배치 가능한 위치 찾기
        const position = this.findAvailablePosition(
            config.width, 
            config.height, 
            preferredRoom
        );
        
        if (position) {
            this.furnitureManager.addFurniture(
                furnitureType,
                position,
                0,
                preferredRoom
            );
            this.renderer.render();
            this.updateUI();
            this.furnitureManager.save();
        }
    }
    
    // 배치 가능한 위치 찾기
    findAvailablePosition(width, height, preferredRoom) {
        const grid = this.gridManager.grid;
        
        // 선호하는 방에서 먼저 찾기
        for (let y = 0; y < grid.length - height; y++) {
            for (let x = 0; x < grid[0].length - width; x++) {
                // 해당 영역이 preferredRoom이고 비어있는지 확인
                let isValid = true;
                let isInRoom = false;
                
                for (let dy = 0; dy < height; dy++) {
                    for (let dx = 0; dx < width; dx++) {
                        const cellType = grid[y + dy][x + dx];
                        
                        if (cellType === preferredRoom) {
                            isInRoom = true;
                        }
                        
                        if (cellType !== preferredRoom && 
                            cellType !== 'empty') {
                            isValid = false;
                            break;
                        }
                    }
                    if (!isValid) break;
                }
                
                // 가구 충돌 체크
                if (isValid && isInRoom && 
                    !this.furnitureManager.checkCollision(x, y, width, height)) {
                    return { x, y };
                }
            }
        }
        
        return null;
    }
    
    // 캔버스 클릭
    onCanvasClick(e) {
        const pos = this.renderer.getGridPosition(e.clientX, e.clientY);
        if (!pos) return;
        
        const furniture = this.furnitureManager.getFurnitureAt(pos.x, pos.y);
        
        if (furniture) {
            this.renderer.setSelected(furniture.id);
            this.updateSelectedInfo(furniture);
        } else {
            this.renderer.setSelected(null);
            this.updateSelectedInfo(null);
        }
    }
    
    // 캔버스 호버
    onCanvasHover(e) {
        const pos = this.renderer.getGridPosition(e.clientX, e.clientY);
        if (!pos) return;
        
        const furniture = this.furnitureManager.getFurnitureAt(pos.x, pos.y);
        
        if (furniture) {
            this.renderer.setHovered(furniture.id);
            this.canvas.style.cursor = 'pointer';
        } else {
            this.renderer.setHovered(null);
            this.canvas.style.cursor = 'grab';
        }
    }
    
    // 선택된 가구 정보 업데이트
    updateSelectedInfo(furniture) {
        const selectedEl = document.getElementById('selectedFurniture');
        if (furniture) {
            selectedEl.textContent = `${furniture.typeName} (${furniture.width}x${furniture.height}칸)`;
        } else {
            selectedEl.textContent = '없음';
        }
    }
    
    // UI 업데이트
    updateUI() {
        const count = this.furnitureManager.getAll().length;
        document.getElementById('furnitureCount').textContent = `${count}개`;
    }
    
    // 완료
    complete() {
        const furnitureData = this.furnitureManager.toJSON();
        const layoutData = this.gridManager.toJSON();
        
        if (furnitureData.count === 0) {
            alert('가구를 먼저 배치해주세요!');
            return;
        }
        
        // 저장
        this.furnitureManager.save();
        
        console.log('Layout:', layoutData);
        console.log('Furniture:', furnitureData);
        
        alert('가구 배치가 완료되었습니다!\n이제 AI가 실제 제품을 추천해드립니다.');
        
        // TODO: 다음 페이지로 이동
        // window.location.href = 'product-recommendation.html';
    }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    new FurnitureChatApp();
});