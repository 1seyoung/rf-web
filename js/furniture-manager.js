// 가구 데이터 관리
class FurnitureManager {
    constructor() {
        this.furniture = [];
        this.nextId = 1;
    }
    
    // 가구 추가
    addFurniture(type, position, rotation = 0, room = null) {
        const furnitureType = CONFIG.FURNITURE_TYPES[type];
        if (!furnitureType) {
            console.error('Unknown furniture type:', type);
            return null;
        }
        
        const furniture = {
            id: `furniture-${this.nextId++}`,
            type: type,
            typeName: furnitureType.name,
            category: furnitureType.category,
            position: { ...position },
            rotation: rotation, // 0, 90, 180, 270
            width: furnitureType.width,
            height: furnitureType.height,
            color: furnitureType.color,
            icon: furnitureType.icon,
            room: room
        };
        
        this.furniture.push(furniture);
        return furniture;
    }
    
    // 가구 삭제
    removeFurniture(id) {
        const index = this.furniture.findIndex(f => f.id === id);
        if (index !== -1) {
            this.furniture.splice(index, 1);
            return true;
        }
        return false;
    }
    
    // 가구 이동
    moveFurniture(id, newPosition) {
        const furniture = this.getFurniture(id);
        if (furniture) {
            furniture.position = { ...newPosition };
            return true;
        }
        return false;
    }
    
    // 가구 회전
    rotateFurniture(id) {
        const furniture = this.getFurniture(id);
        if (furniture) {
            furniture.rotation = (furniture.rotation + 90) % 360;
            // 회전시 width/height 스왑
            if (furniture.rotation === 90 || furniture.rotation === 270) {
                [furniture.width, furniture.height] = [furniture.height, furniture.width];
            }
            return true;
        }
        return false;
    }
    
    // 특정 가구 가져오기
    getFurniture(id) {
        return this.furniture.find(f => f.id === id);
    }
    
    // 모든 가구 가져오기
    getAll() {
        return this.furniture;
    }
    
    // 특정 위치에 가구 있는지 확인
    getFurnitureAt(x, y) {
        return this.furniture.find(f => {
            const fx = f.position.x;
            const fy = f.position.y;
            const fw = f.width;
            const fh = f.height;
            
            return x >= fx && x < fx + fw && y >= fy && y < fy + fh;
        });
    }
    
    // 충돌 감지
    checkCollision(x, y, width, height, excludeId = null) {
        return this.furniture.some(f => {
            if (excludeId && f.id === excludeId) return false;
            
            const fx = f.position.x;
            const fy = f.position.y;
            const fw = f.width;
            const fh = f.height;
            
            return !(x + width <= fx || x >= fx + fw || 
                    y + height <= fy || y >= fy + fh);
        });
    }
    
    // JSON 변환
    toJSON() {
        return {
            furniture: this.furniture.map(f => ({
                id: f.id,
                type: f.type,
                typeName: f.typeName,
                category: f.category,
                position: f.position,
                rotation: f.rotation,
                size: {
                    width: f.width,
                    height: f.height,
                    widthCm: f.width * CONFIG.CELL_SIZE_CM,
                    heightCm: f.height * CONFIG.CELL_SIZE_CM
                },
                room: f.room
            })),
            count: this.furniture.length
        };
    }
    
    // 로컬 스토리지에 저장
    save() {
        const data = this.toJSON();
        localStorage.setItem(CONFIG.FURNITURE_STORAGE_KEY, JSON.stringify(data));
    }
    
    // 로컬 스토리지에서 불러오기
    load() {
        const saved = localStorage.getItem(CONFIG.FURNITURE_STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            this.furniture = [];
            
            data.furniture.forEach(f => {
                this.furniture.push({
                    id: f.id,
                    type: f.type,
                    typeName: f.typeName,
                    category: f.category,
                    position: f.position,
                    rotation: f.rotation,
                    width: f.size.width,
                    height: f.size.height,
                    color: CONFIG.FURNITURE_TYPES[f.type]?.color || '#D3D3D3',
                    icon: CONFIG.FURNITURE_TYPES[f.type]?.icon || '📦',
                    room: f.room
                });
            });
            
            // nextId 업데이트
            const maxId = Math.max(0, ...this.furniture.map(f => 
                parseInt(f.id.split('-')[1])
            ));
            this.nextId = maxId + 1;
            
            return true;
        }
        return false;
    }
    
    // 초기화
    clear() {
        this.furniture = [];
        this.nextId = 1;
    }
}