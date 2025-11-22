// 캔버스 렌더링
class CanvasRenderer {
    constructor(canvas, gridManager) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridManager = gridManager;
        this.showGrid = true;
        this.hoveredCell = null;
        
        this.updateCanvasSize();
    }
    
    // 캔버스 크기 업데이트
    updateCanvasSize() {
        const size = this.gridManager.size * CONFIG.CELL_SIZE_PX;
        this.canvas.width = size;
        this.canvas.height = size;
    }
    
    // 전체 렌더링
    render() {
        this.clear();
        this.drawCells();
        if (this.showGrid) {
            this.drawGrid();
        }
        this.drawDirectionIndicators();
        if (this.hoveredCell) {
            this.drawHoverHighlight(this.hoveredCell.x, this.hoveredCell.y);
        }
    }
    
    // 캔버스 초기화
    clear() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // 셀 그리기
    drawCells() {
        for (let y = 0; y < this.gridManager.size; y++) {
            for (let x = 0; x < this.gridManager.size; x++) {
                const cellType = this.gridManager.getCell(x, y);
                this.drawCell(x, y, cellType);
            }
        }
    }
    
    // 개별 셀 그리기
    drawCell(x, y, cellType) {
        const cellConfig = CONFIG.CELL_TYPES[cellType];
        const px = x * CONFIG.CELL_SIZE_PX;
        const py = y * CONFIG.CELL_SIZE_PX;
        
        // 배경색
        this.ctx.fillStyle = cellConfig.color;
        this.ctx.fillRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
        
        // 벽은 특별 처리 (더 두껍게)
        if (cellType === 'wall') {
            this.ctx.fillStyle = cellConfig.color;
            this.ctx.fillRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
            
            // 벽 패턴 (사선)
            this.ctx.strokeStyle = '#616161';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(px, py);
            this.ctx.lineTo(px + CONFIG.CELL_SIZE_PX, py + CONFIG.CELL_SIZE_PX);
            this.ctx.stroke();
        }
        // 테두리
        else if (cellType !== 'empty') {
            this.ctx.strokeStyle = cellConfig.strokeColor;
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
        }
        
        // 아이콘 (문, 창문만)
        if (cellType === 'door' || cellType === 'window') {
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                cellConfig.icon,
                px + CONFIG.CELL_SIZE_PX / 2,
                py + CONFIG.CELL_SIZE_PX / 2
            );
        }
    }
    
    // 그리드 선 그리기
    drawGrid() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 0.5;
        
        // 세로선
        for (let x = 0; x <= this.gridManager.size; x++) {
            const px = x * CONFIG.CELL_SIZE_PX;
            this.ctx.beginPath();
            this.ctx.moveTo(px, 0);
            this.ctx.lineTo(px, this.canvas.height);
            this.ctx.stroke();
        }
        
        // 가로선
        for (let y = 0; y <= this.gridManager.size; y++) {
            const py = y * CONFIG.CELL_SIZE_PX;
            this.ctx.beginPath();
            this.ctx.moveTo(0, py);
            this.ctx.lineTo(this.canvas.width, py);
            this.ctx.stroke();
        }
    }
    
    // 호버 하이라이트
    drawHoverHighlight(x, y) {
        const px = x * CONFIG.CELL_SIZE_PX;
        const py = y * CONFIG.CELL_SIZE_PX;
        
        this.ctx.strokeStyle = '#2196F3';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
    }
    
    // 마우스 좌표를 그리드 좌표로 변환
    getGridPosition(mouseX, mouseY) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((mouseX - rect.left) / CONFIG.CELL_SIZE_PX);
        const y = Math.floor((mouseY - rect.top) / CONFIG.CELL_SIZE_PX);
        
        if (this.gridManager.isValidPosition(x, y)) {
            return { x, y };
        }
        return null;
    }
    
    // 호버 셀 설정
    setHoveredCell(x, y) {
        this.hoveredCell = { x, y };
    }
    
    // 호버 셀 초기화
    clearHoveredCell() {
        this.hoveredCell = null;
    }
    
    // 그리드 표시 토글
    toggleGrid(show) {
        this.showGrid = show;
        this.render();
    }
    
    // 방향 표시
    drawDirectionIndicators() {
        const size = this.canvas.width;
        const offset = 10;
        
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#DC143C';
        
        // 북 (위)
        this.ctx.fillText('북', size / 2, offset);
        
        // 남 (아래) - 현관 방향
        this.ctx.fillStyle = '#DC143C';
        this.ctx.font = 'bold 18px Arial';
        this.ctx.fillText('⬇️ 현관 (남)', size / 2, size - offset);
        
        // 서 (왼쪽)
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillStyle = '#666';
        this.ctx.save();
        this.ctx.translate(offset, size / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('서', 0, 0);
        this.ctx.restore();
        
        // 동 (오른쪽)
        this.ctx.save();
        this.ctx.translate(size - offset, size / 2);
        this.ctx.rotate(Math.PI / 2);
        this.ctx.fillText('동', 0, 0);
        this.ctx.restore();
    }
}