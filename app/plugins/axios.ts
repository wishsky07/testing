import axios from 'axios';
import { message } from 'ant-design-vue';
import { useUserStore } from '~/stores/auth/user';

/**
 * 데이터 통신 플러그인
 * @description
 *  - 서버로 나가는 모든 요청이 지나는 자리다. 주소 앞부분 · 대기 시간 · 공통 머리값을 여기서 한 번만 정한다
 *  - 요청 주소는 /api/v1 뒤에 붙는 부분만 적으면 된다
 *  - 실패했을 때 안내 문구도 여기서 한 번만 띄운다. 화면마다 따로 처리하지 않는다
 *  - 파일을 담아 보내는 요청은 머리값을 브라우저에 맡긴다
 *  - 서버가 message 로 이유를 한글로 내려주면 그 문구를 그대로 보여주고,
 *    그 밖(예상하지 못한 서버 오류의 「Server Error」 · 영어 기본 오류 · 응답 없음)은 공통 안내 문구를 보여준다
 *  - 서버는 이유를 statusMessage 가 아니라 message 에 담는다. statusMessage 는 응답 상태 줄에 들어가 한글을 담지 못하고,
 *    한글을 넣으면 h3 가 터미널에 경고를 띄운다. 서버가 statusMessage 를 비우면 Nitro 가 「Server Error」로 채운다
 *  - **조용히 부르는 요청은 문구를 띄우지 않는다**(quiet). 몇 초마다 되풀이하는 요청은
 *    한 번 실패할 때마다 안내가 쌓여 화면을 덮어 버리므로 quiet 로 부른다
 *  - 서버가 401(로그인이 풀림)을 돌려주면 담아 둔 로그인 상태를 비우고 로그인 화면으로 보낸다. 로그인 화면에서 비밀번호가 틀린 경우는 그대로 둔다
 * @author ky
 */
export default defineNuxtPlugin(() => {
    const instance = axios.create({
        baseURL : '/api/v1',
        timeout : 15000,
        headers : { 'Content-Type' : 'application/json' },
    });

    // 사진처럼 파일을 담아 보낼 때는 브라우저가 알아서 머리값을 정하도록 비워 둔다.
    // json 머리값을 그대로 두면 파일 경계 표시가 빠져 서버가 파일을 읽지 못한다
    instance.interceptors.request.use(config => {
        if (config.data instanceof FormData) delete config.headers['Content-Type'];

        return config;
    });

    instance.interceptors.response.use(
        response => response,
        error => {
            const data = error?.response?.data;
            const reason = typeof data?.message === 'string' ? data.message : '';
            const text = /[가-힣]/.test(reason)
                ? reason
                : '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';

            if (error?.config?.quiet !== true) message.error(text);

            if (error?.response?.status === 401 && !String(error?.config?.url ?? '').startsWith('/auth/')) {
                useUserStore().forget();
                const route = useRouter().currentRoute.value;
                navigateTo({ path : '/login', query : { redirect : route.fullPath } });
            }

            return Promise.reject(error);
        },
    );

    return { provide : { axios : instance } };
});
