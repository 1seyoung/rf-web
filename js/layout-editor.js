// 도면 편집기 메인 로직
class LayoutEditor {
    constructor() {
        this.gridManager = new GridManager();
        this.canvas = document.getElementById('gridCanvas');
        this.renderer = new CanvasRenderer(this.canvas, this.gridManager);
        
        this.currentBrush = 'room1';
        this.isDrawing = false;
        this.rectMode = false;
        this.rectStart = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadSavedData();
        this.renderer.render();
        this.updateUI();
    }
    
    setupEventListeners() {
        // 툴 버튼
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.selectBrush(type);
            });
        });
        
        // 캔버스 이벤트
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
        this.canvas.addEventListener('mouseleave', this.onMouseLeave.bind(this));
        
        // 그리드 크기 변경
        document.getElementById('gridSize').addEventListener('change', (e) => {
            this.changeGridSize(parseInt(e.target.value));
        });
        
        // 사각형 모드
        document.getElementById('rectMode').addEventListener('change', (e) => {
            this.rectMode = e.target.checked;
        });
        
        // 그리드 선 표시
        document.getElementById('gridLines').addEventListener('change', (e) => {
            this.renderer.toggleGrid(e.target.checked);
        });
        
        // 초기화 버튼
        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('모든 내용을 지우시겠습니까?')) {
                this.gridManager.clear();
                this.renderer.render();
                this.updateUI();
            }
        });
        
        // 되돌리기 버튼
        document.getElementById('undoBtn').addEventListener('click', () => {
            if (this.gridManager.undo()) {
                this.renderer.render();
                this.updateUI();
            }
        });
        
        // 자동 벽 생성 버튼
        document.getElementById('autoWallBtn').addEventListener('click', () => {
            this.gridManager.autoGenerateWalls();
            this.renderer.render();
            this.updateUI();
        });
        
        // 저장 버튼
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.save();
        });
    }
    
    selectBrush(type) {
        this.currentBrush = type;
        
        // UI 업데이트
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === type) {
                btn.classList.add('active');
            }
        });
        
        const config = CONFIG.CELL_TYPES[type];
        document.getElementById('currentBrush').textContent = `${config.name} ${config.icon}`;
    }
    
    onMouseDown(e) {
        this.isDrawing = true;
        const pos = this.renderer.getGridPosition(e.clientX, e.clientY);
        
        if (pos) {
            if (this.rectMode) {
                this.rectStart = pos;
            } else {
                this.gridManager.saveToHistory();
                this.paintCell(pos.x, pos.y);
            }
        }
    }
    
    onMouseMove(e) {
        const pos = this.renderer.getGridPosition(e.clientX, e.clientY);
        
        if (pos) {
            // 마우스 위치 표시
            document.getElementById('mousePos').textContent = `(${pos.x}, ${pos.y})`;
            
            // 호버 효과
            this.renderer.setHoveredCell(pos.x, pos.y);
            
            // 드래그 중일 때
            if (this.isDrawing && !this.rectMode) {
                this.paintCell(pos.x, pos.y);
            }
        } else {
            document.getElementById('mousePos').textContent = '-';
            this.renderer.clearHoveredCell();
        }
        
        this.renderer.render();
    }
    
    onMouseUp(e) {
        if (this.isDrawing && this.rectMode && this.rectStart) {
            const pos = this.renderer.getGridPosition(e.clientX, e.clientY);
            
            if (pos) {
                this.gridManager.saveToHistory();
                this.gridManager.fillRect(
                    this.rectStart.x,
                    this.rectStart.y,
                    pos.x,
                    pos.y,
                    this.currentBrush
                );
                this.renderer.render();
                this.updateUI();
            }
            
            this.rectStart = null;
        }
        
        this.isDrawing = false;
    }
    
    onMouseLeave() {
        this.isDrawing = false;
        this.rectStart = null;
        this.renderer.clearHoveredCell();
        this.renderer.render();
        document.getElementById('mousePos').textContent = '-';
    }
    
    paintCell(x, y) {
        this.gridManager.setCell(x, y, this.currentBrush);
        this.renderer.render();
        this.updateUI();
    }
    
    changeGridSize(newSize) {
        this.gridManager.resize(newSize);
        this.renderer.updateCanvasSize();
        this.renderer.render();
        this.updateUI();
        
        // 실제 크기 업데이트
        const sizeM = (newSize * CONFIG.CELL_SIZE_CM) / 100;
        document.getElementById('actualSize').textContent = `${sizeM}m x ${sizeM}m`;
    }
    
    updateUI() {
        // 통계 업데이트
        const stats = this.gridManager.getStats();
        
        for (const typeId in stats) {
            const elem = document.getElementById(`stat-${typeId}`);
            if (elem) {
                elem.textContent = `${stats[typeId]}칸`;
            }
        }
        
        // JSON 미리보기
        const jsonData = this.gridManager.toJSON();
        document.getElementById('jsonPreview').textContent = JSON.stringify(jsonData, null, 2);
    }
    
    save() {
        this.gridManager.save();
        alert('저장되었습니다! 다음 단계로 이동합니다.');
        console.log('Saved data:', this.gridManager.toJSON());
        
        // 채팅 페이지로 이동
        window.location.href = 'furniture-chat.html';
    }
    
    loadSavedData() {
        if (this.gridManager.load()) {
            this.renderer.updateCanvasSize();
            this.renderer.render();
            this.updateUI();
            
            // 그리드 크기 셀렉트 박스 업데이트
            document.getElementById('gridSize').value = this.gridManager.size;
            const sizeM = (this.gridManager.size * CONFIG.CELL_SIZE_CM) / 100;
            document.getElementById('actualSize').textContent = `${sizeM}m x ${sizeM}m`;
        }
    }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    new LayoutEditor();
});