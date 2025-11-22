// 가구 + 도면 렌더링
class FurnitureRenderer {
    constructor(canvas, gridManager, furnitureManager) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridManager = gridManager;
        this.furnitureManager = furnitureManager;
        this.selectedFurnitureId = null;
        this.hoveredFurnitureId = null;
        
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
        this.drawLayout();
        this.drawFurniture();
        this.drawDirectionIndicators();
    }
    
    // 캔버스 초기화
    clear() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // 도면 그리기
    drawLayout() {
        for (let y = 0; y < this.gridManager.size; y++) {
            for (let x = 0; x < this.gridManager.size; x++) {
                const cellType = this.gridManager.getCell(x, y);
                this.drawCell(x, y, cellType);
            }
        }
    }
    
    // 셀 그리기
    drawCell(x, y, cellType) {
        const cellConfig = CONFIG.CELL_TYPES[cellType];
        const px = x * CONFIG.CELL_SIZE_PX;
        const py = y * CONFIG.CELL_SIZE_PX;
        
        // 배경색
        this.ctx.fillStyle = cellConfig.color;
        this.ctx.fillRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
        
        // 벽은 특별 처리
        if (cellType === 'wall') {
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
            this.ctx.lineWidth = 0.5;
            this.ctx.strokeRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
        }
        
        // 그리드 선
        this.ctx.strokeStyle = '#f0f0f0';
        this.ctx.lineWidth = 0.5;
        this.ctx.strokeRect(px, py, CONFIG.CELL_SIZE_PX, CONFIG.CELL_SIZE_PX);
    }
    
    // 가구 그리기
    drawFurniture() {
        const allFurniture = this.furnitureManager.getAll();
        
        allFurniture.forEach(furniture => {
            this.drawSingleFurniture(furniture);
        });
    }
    
    // 개별 가구 그리기
    drawSingleFurniture(furniture) {
        const px = furniture.position.x * CONFIG.CELL_SIZE_PX;
        const py = furniture.position.y * CONFIG.CELL_SIZE_PX;
        const pw = furniture.width * CONFIG.CELL_SIZE_PX;
        const ph = furniture.height * CONFIG.CELL_SIZE_PX;
        
        // 선택/호버 상태
        const isSelected = furniture.id === this.selectedFurnitureId;
        const isHovered = furniture.id === this.hoveredFurnitureId;
        
        // 배경
        this.ctx.fillStyle = furniture.color;
        this.ctx.fillRect(px, py, pw, ph);
        
        // 테두리
        this.ctx.strokeStyle = isSelected ? '#DC143C' : (isHovered ? '#000' : '#333');
        this.ctx.lineWidth = isSelected ? 3 : (isHovered ? 2 : 1);
        this.ctx.strokeRect(px, py, pw, ph);
        
        // 가구 이름 + 아이콘
        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        const centerX = px + pw / 2;
        const centerY = py + ph / 2;
        
        // 아이콘
        this.ctx.font = '18px Arial';
        this.ctx.fillText(furniture.icon, centerX, centerY - 8);
        
        // 이름
        this.ctx.font = 'bold 10px Arial';
        this.ctx.fillText(furniture.typeName, centerX, centerY + 10);
    }
    
    // 방향 표시
    drawDirectionIndicators() {
        const size = this.canvas.width;
        const offset = 10;
        
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#999';
        
        // 북
        this.ctx.fillText('북', size / 2, offset + 5);
        
        // 남 (현관)
        this.ctx.fillStyle = '#DC143C';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillText('⬇️ 현관', size / 2, size - offset);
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
    
    // 선택 상태 설정
    setSelected(furnitureId) {
        this.selectedFurnitureId = furnitureId;
        this.render();
    }
    
    // 호버 상태 설정
    setHovered(furnitureId) {
        this.hoveredFurnitureId = furnitureId;
        this.render();
    }
}