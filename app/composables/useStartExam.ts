import type { ExamModeType, StartTargetType } from '~/types/exam';

/**
 * 풀기 시작
 * @description
 *  - 어느 화면에서든 「풀기」 단추를 누르면 open 으로 풀기 방법 선택 창(startmodal.vue)을 연다. 창은 레이아웃에 한 번만 있고 이 상태를 함께 본다
 *  - target — 창에 보일 시험(이름 · 설명 · 문항 수 · 제한 시간 · 풀던 응시 · 고를 수 있는 모드)과 시작 창구에 보낼 값(request)
 *  - start — 고른 모드로 응시를 만들고 문제 풀이 화면(/solve/번호)으로 간다. fresh 면 풀던 응시를 지우고 처음부터 시작한다
 *  - resume — 풀던 응시로 바로 간다
 *  - starting — 응시를 만드는 동안 true(단추를 잠근다)
 * @author ky
 */

export const useStartExam = () => {
    const target = useState<StartTargetType | null>('start-target', () => null);
    const starting = useState<boolean>('start-busy', () => false);

    const open = (value : StartTargetType) => {
        target.value = value;
    };

    const close = () => {
        target.value = null;
    };

    const start = async (mode : ExamModeType, fresh = false) => {
        if (!target.value || starting.value) return;

        starting.value = true;

        try {
            const res = await useApi().post<{ id : string }>('/attempt/start', { ...target.value.request, mode, fresh });
            target.value = null;
            await navigateTo(`/solve/${res.id}`);
        } catch {
            return;
        } finally {
            starting.value = false;
        }
    };

    const resume = async (id : string) => {
        target.value = null;
        await navigateTo(`/solve/${id}`);
    };

    return { target, starting, open, close, start, resume };
};
