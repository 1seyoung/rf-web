// 설정 파일
const CONFIG = {
    // 그리드 설정
    CELL_SIZE_CM: 50, // 1칸 = 50cm
    CELL_SIZE_PX: 30, // 화면상 픽셀 크기
    DEFAULT_GRID_SIZE: 15,
    
    // 현관 고정 설정
    ENTRANCE_FIXED: true,
    ENTRANCE_POSITION: 'bottom', // bottom (아래쪽 = 남쪽 = 현관 방향)
    
    // 셀 타입 정의
    CELL_TYPES: {
        empty: {
            id: 'empty',
            name: '빈칸',
            icon: '🗑️',
            color: '#ffffff',
            strokeColor: '#e0e0e0'
        },
        room1: {
            id: 'room1',
            name: '방1',
            icon: '1️⃣',
            color: '#e3f2fd',
            strokeColor: '#2196F3'
        },
        room2: {
            id: 'room2',
            name: '방2',
            icon: '2️⃣',
            color: '#f3e5f5',
            strokeColor: '#9c27b0'
        },
        room3: {
            id: 'room3',
            name: '방3',
            icon: '3️⃣',
            color: '#fff9c4',
            strokeColor: '#fbc02d'
        },
        kitchen: {
            id: 'kitchen',
            name: '부엌',
            icon: '🍳',
            color: '#fff3e0',
            strokeColor: '#ff9800'
        },
        bathroom: {
            id: 'bathroom',
            name: '화장실',
            icon: '🚿',
            color: '#e0f2f1',
            strokeColor: '#009688'
        },
        entrance: {
            id: 'entrance',
            name: '현관',
            icon: '🚪',
            color: '#fce4ec',
            strokeColor: '#e91e63'
        },
        corridor: {
            id: 'corridor',
            name: '복도',
            icon: '🚶',
            color: '#f5f5f5',
            strokeColor: '#9e9e9e'
        },
        door: {
            id: 'door',
            name: '문',
            icon: '🚪',
            color: '#8d6e63',
            strokeColor: '#5d4037'
        },
        window: {
            id: 'window',
            name: '창문',
            icon: '🪟',
            color: '#b3e5fc',
            strokeColor: '#0277bd'
        },
        wall: {
            id: 'wall',
            name: '벽',
            icon: '🧱',
            color: '#424242',
            strokeColor: '#212121'
        }
    },
    
    // 가구 타입 정의 (1칸 = 50cm)
    FURNITURE_TYPES: {
        // 침대
        bed_single: {
            id: 'bed_single',
            name: '싱글 침대',
            icon: '🛏️',
            width: 2,  // 1m
            height: 4, // 2m
            color: '#FFB6C1',
            category: 'bed'
        },
        bed_double: {
            id: 'bed_double',
            name: '더블 침대',
            icon: '🛏️',
            width: 3,  // 1.5m
            height: 4, // 2m
            color: '#FFB6C1',
            category: 'bed'
        },
        bed_queen: {
            id: 'bed_queen',
            name: '퀸 침대',
            icon: '🛏️',
            width: 4,  // 2m
            height: 4, // 2m
            color: '#FFB6C1',
            category: 'bed'
        },
        
        // 소파
        sofa_1: {
            id: 'sofa_1',
            name: '1인 소파',
            icon: '🛋️',
            width: 2,  // 1m
            height: 2, // 1m
            color: '#87CEEB',
            category: 'sofa'
        },
        sofa_2: {
            id: 'sofa_2',
            name: '2인 소파',
            icon: '🛋️',
            width: 3,  // 1.5m
            height: 2, // 1m
            color: '#87CEEB',
            category: 'sofa'
        },
        sofa_3: {
            id: 'sofa_3',
            name: '3인 소파',
            icon: '🛋️',
            width: 4,  // 2m
            height: 2, // 1m
            color: '#87CEEB',
            category: 'sofa'
        },
        
        // 테이블
        desk: {
            id: 'desk',
            name: '책상',
            icon: '📚',
            width: 3,  // 1.5m
            height: 2, // 1m
            color: '#DDA0DD',
            category: 'desk'
        },
        dining_table_2: {
            id: 'dining_table_2',
            name: '2인 식탁',
            icon: '🍽️',
            width: 2,  // 1m
            height: 2, // 1m
            color: '#F0E68C',
            category: 'table'
        },
        dining_table_4: {
            id: 'dining_table_4',
            name: '4인 식탁',
            icon: '🍽️',
            width: 4,  // 2m
            height: 3, // 1.5m
            color: '#F0E68C',
            category: 'table'
        },
        
        // 수납
        wardrobe: {
            id: 'wardrobe',
            name: '옷장',
            icon: '👔',
            width: 3,  // 1.5m
            height: 2, // 1m
            color: '#D3D3D3',
            category: 'storage'
        },
        dresser: {
            id: 'dresser',
            name: '서랍장',
            icon: '🗄️',
            width: 2,  // 1m
            height: 1, // 0.5m
            color: '#D3D3D3',
            category: 'storage'
        },
        
        // TV/가전
        tv_stand: {
            id: 'tv_stand',
            name: 'TV장',
            icon: '📺',
            width: 3,  // 1.5m
            height: 1, // 0.5m
            color: '#D3D3D3',
            category: 'electronics'
        },
        fridge: {
            id: 'fridge',
            name: '냉장고',
            icon: '❄️',
            width: 2,  // 1m
            height: 2, // 1m
            color: '#D3D3D3',
            category: 'appliance'
        },
        
        // 기타
        chair: {
            id: 'chair',
            name: '의자',
            icon: '🪑',
            width: 1,  // 0.5m
            height: 1, // 0.5m
            color: '#D3D3D3',
            category: 'seating'
        }
    },
    
    // 로컬 스토리지 키
    STORAGE_KEY: 'roomflow_layout_data',
    FURNITURE_STORAGE_KEY: 'roomflow_furniture_data',
    CHAT_STORAGE_KEY: 'roomflow_chat_data'
};