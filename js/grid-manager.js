// 그리드 데이터 관리
class GridManager {
    constructor(size = CONFIG.DEFAULT_GRID_SIZE) {
        this.size = size;
        this.grid = this.createEmptyGrid();
        this.history = [];
        this.maxHistory = 20;
    }
    
    // 빈 그리드 생성
    createEmptyGrid() {
        const grid = [];
        for (let y = 0; y < this.size; y++) {
            const row = [];
            for (let x = 0; x < this.size; x++) {
                row.push('empty');
            }
            grid.push(row);
        }
        return grid;
    }
    
    // 그리드 크기 변경
    resize(newSize) {
        const oldGrid = this.grid;
        this.size = newSize;
        this.grid = this.createEmptyGrid();
        
        // 기존 데이터 복사
        for (let y = 0; y < Math.min(oldGrid.length, newSize); y++) {
            for (let x = 0; x < Math.min(oldGrid[y].length, newSize); x++) {
                this.grid[y][x] = oldGrid[y][x];
            }
        }
    }
    
    // 셀 값 설정
    setCell(x, y, type) {
        if (this.isValidPosition(x, y)) {
            this.grid[y][x] = type;
        }
    }
    
    // 셀 값 가져오기
    getCell(x, y) {
        if (this.isValidPosition(x, y)) {
            return this.grid[y][x];
        }
        return null;
    }
    
    // 유효한 위치인지 확인
    isValidPosition(x, y) {
        return x >= 0 && x < this.size && y >= 0 && y < this.size;
    }
    
    // 사각형 영역 채우기
    fillRect(x1, y1, x2, y2, type) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                this.setCell(x, y, type);
            }
        }
    }
    
    // 히스토리에 저장
    saveToHistory() {
        const state = JSON.stringify(this.grid);
        this.history.push(state);
        
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }
    
    // 되돌리기
    undo() {
        if (this.history.length > 0) {
            const state = this.history.pop();
            this.grid = JSON.parse(state);
            return true;
        }
        return false;
    }
    
    // 자동 벽 생성
    autoGenerateWalls() {
        this.saveToHistory();
        
        // 각 공간의 경계에 벽 생성
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const cellType = this.grid[y][x];
                
                // 공간(빈칸, 문, 창문, 벽 제외)인 경우
                if (cellType !== 'empty' && cellType !== 'door' && cellType !== 'window' && cellType !== 'wall') {
                    // 4방향 체크
                    this.checkAndPlaceWall(x, y, x + 1, y); // 우
                    this.checkAndPlaceWall(x, y, x - 1, y); // 좌
                    this.checkAndPlaceWall(x, y, x, y + 1); // 하
                    this.checkAndPlaceWall(x, y, x, y - 1); // 상
                }
            }
        }
    }
    
    // 벽 배치 체크
    checkAndPlaceWall(fromX, fromY, toX, toY) {
        // 범위 밖이면 벽 필요 (외벽)
        if (!this.isValidPosition(toX, toY)) {
            return;
        }
        
        const fromType = this.grid[fromY][fromX];
        const toType = this.grid[toY][toX];
        
        // 대상이 빈칸이고, 현재가 공간이면 벽 생성
        if (toType === 'empty' && fromType !== 'empty' && fromType !== 'door' && fromType !== 'window' && fromType !== 'wall') {
            this.grid[toY][toX] = 'wall';
        }
        
        // 서로 다른 공간 타입이면 벽 생성 (단, 문/창문/벽은 제외)
        if (fromType !== toType && 
            fromType !== 'empty' && fromType !== 'door' && fromType !== 'window' && fromType !== 'wall' &&
            toType !== 'empty' && toType !== 'door' && toType !== 'window' && toType !== 'wall') {
            // 중간 지점은 이미 결정된 상태이므로 건너뜀
            // 사용자가 수동으로 문/창문 배치할 것으로 예상
        }
    }
    
    // 초기화
    clear() {
        this.saveToHistory();
        this.grid = this.createEmptyGrid();
    }
    
    // 통계 계산
    getStats() {
        const stats = {};
        
        for (const typeId in CONFIG.CELL_TYPES) {
            stats[typeId] = 0;
        }
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const cellType = this.grid[y][x];
                stats[cellType]++;
            }
        }
        
        return stats;
    }
    
    // JSON으로 변환
    toJSON() {
        const stats = this.getStats();
        
        return {
            meta: {
                gridSize: this.size,
                cellSizeCm: CONFIG.CELL_SIZE_CM,
                totalSizeCm: this.size * CONFIG.CELL_SIZE_CM,
                totalSizeM: (this.size * CONFIG.CELL_SIZE_CM) / 100,
                entranceDirection: CONFIG.ENTRANCE_POSITION, // 현관 방향 (bottom = 남쪽)
                orientation: {
                    north: 'top',
                    south: 'bottom (entrance)',
                    west: 'left',
                    east: 'right'
                }
            },
            grid: this.grid,
            stats: stats,
            spaces: this.extractSpaces()
        };
    }
    
    // 공간 영역 추출
    extractSpaces() {
        const spaces = [];
        const visited = Array(this.size).fill(null).map(() => Array(this.size).fill(false));
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const cellType = this.grid[y][x];
                
                // 빈칸, 문, 창문, 벽은 공간으로 취급 안 함
                if (!visited[y][x] && cellType !== 'empty' && cellType !== 'door' && cellType !== 'window' && cellType !== 'wall') {
                    const space = this.floodFillSpace(x, y, cellType, visited);
                    if (space.cells.length > 0) {
                        spaces.push(space);
                    }
                }
            }
        }
        
        return spaces;
    }
    
    // 연결된 공간 찾기 (Flood Fill)
    floodFillSpace(startX, startY, targetType, visited) {
        const cells = [];
        const stack = [[startX, startY]];
        
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            
            if (!this.isValidPosition(x, y) || visited[y][x]) continue;
            if (this.grid[y][x] !== targetType) continue;
            
            visited[y][x] = true;
            cells.push({ x, y });
            
            // 4방향 탐색
            stack.push([x + 1, y]);
            stack.push([x - 1, y]);
            stack.push([x, y + 1]);
            stack.push([x, y - 1]);
        }
        
        return {
            type: targetType,
            typeName: CONFIG.CELL_TYPES[targetType].name,
            cellCount: cells.length,
            areaSqM: (cells.length * CONFIG.CELL_SIZE_CM * CONFIG.CELL_SIZE_CM) / 10000,
            cells: cells
        };
    }
    
    // 로컬 스토리지에 저장
    save() {
        const data = this.toJSON();
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
    }
    
    // 로컬 스토리지에서 불러오기
    load() {
        const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            this.size = data.meta.gridSize;
            this.grid = data.grid;
            return true;
        }
        return false;
    }
}