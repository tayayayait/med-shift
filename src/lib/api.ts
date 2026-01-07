export const API_URL = 'http://localhost:3000/api';

// 임시 메모리 저장소 (새로고침 전까지 유지)
let mockMemoryDB: { schedules: any[], profile: any, mySlots: any[] } = {
    schedules: [],
    profile: null,
    mySlots: []
};

// 지연 효과 주기
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    get: async (endpoint: string, token?: string) => {
        console.log(`[Mock API] GET Request: ${endpoint}`);
        await delay(500); // 0.5초 지연 시뮬레이션

        // 백엔드 서버가 없으므로 Mock 데이터 반환 로직
        try {
            // 실제 연결 시도 (백엔드가 켜져있으면 이거 사용)
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            // 타임아웃 1초 설정으로 빠른 실패 유도
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 1000);

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'GET',
                headers,
                signal: controller.signal
            });
            clearTimeout(id);
            return handleResponse(response);
        } catch (e) {
            // 연결 실패 시 Mock 데이터 반환
            console.warn("[Mock API] Backend not reachable, returning mock data.");

            // 병원용: 내 슬롯 조회
            if (endpoint.includes('/my-slots')) {
                return mockMemoryDB.mySlots;
            }

            // 의사용: 내 스케줄 조회
            if (endpoint.includes('/schedules?doctorId')) {
                return mockMemoryDB.schedules;
            }

            // 의사 후보 추천 (Available Schedules)
            if (endpoint.includes('/schedules?status=AVAILABLE')) {
                // Return random mock doctors for candidates
                return [
                    {
                        id: "d1",
                        startTime: new Date().toISOString(),
                        endTime: new Date().toISOString(),
                        doctor: {
                            doctorProfile: {
                                name: "김의사",
                                specialty: "응급의학과",
                                locations: "서울 강남구"
                            }
                        }
                    }
                ];
            }

            return [];
        }
    },

    post: async (endpoint: string, data: any, token?: string) => {
        console.log(`[Mock API] POST Request: ${endpoint}`, data);
        await delay(500);

        try {
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 1000);

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(data),
                signal: controller.signal
            });
            clearTimeout(id);
            return handleResponse(response);
        } catch (e) {
            console.warn("[Mock API] Backend not reachable, executing mock logic.");

            // 병원용: 슬롯 등록
            if (endpoint === '/slots') {
                const newSlot = {
                    id: Math.random().toString(36).substring(7),
                    ...data,
                    status: 'OPEN'
                };
                mockMemoryDB.mySlots.push(newSlot);
                return newSlot;
            }

            // 의사용: 스케줄 추가
            if (endpoint === '/schedules') {
                const newSchedule = {
                    id: Math.random().toString(36).substring(7),
                    startTime: data.startTime,
                    endTime: data.endTime,
                    status: 'AVAILABLE',
                    hospital: null
                };
                mockMemoryDB.schedules.push(newSchedule);
                return newSchedule;
            }

            return { success: true };
        }
    },

    put: async (endpoint: string, data: any, token?: string) => {
        console.log(`[Mock API] PUT Request: ${endpoint}`, data);
        await delay(500);
        // Mock logic for PUT
        if (endpoint === '/profile') {
            mockMemoryDB.profile = { ...mockMemoryDB.profile, ...data };
            return mockMemoryDB.profile;
        }
        return { success: true };
    }
};

async function handleResponse(response: Response) {
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || data.error || 'API Error');
        }
        return data;
    }
    if (!response.ok) {
        throw new Error(response.statusText);
    }
    return response.text();
}
