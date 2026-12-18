import { useUserStore } from '~/stores/auth/user';

/**
 * 화면 출입 확인
 * @description
 *  - 모든 화면에서 로그인했는지 확인한다. 정해 둔 계정만 쓰는 사이트라 로그인 화면(/login)을 빼고 모두 막는다
 *  - 로그인하지 않았으면 로그인 화면으로 보내고, 가려던 주소를 함께 넘겨 로그인한 뒤 그 화면으로 돌아가게 한다
 *  - 이미 로그인한 사람이 로그인 화면으로 가면 첫 화면으로 돌려보낸다
 *  - 문제 관리(/admin…)는 관리자 계정만 들어간다. 아니면 첫 화면으로 돌려보낸다
 *  - 서버에 물어본 결과는 한 번만 받아 두고 화면을 옮길 때마다 다시 묻지 않는다
 *  - **화면만 막는다.** 주소를 직접 불러 서버 창구를 쓰는 것은 서버(requireUser · requireAdmin)에서 막는다
 * @author ky
 */

const LOGIN = [ '/login', '/user/login' ];

export default defineNuxtRouteMiddleware(async to => {
    const auth = useUserStore();

    await auth.ensure();

    if (LOGIN.includes(to.path)) return auth.user ? navigateTo('/') : undefined;

    if (!auth.user) return navigateTo({ path : '/login', query : to.fullPath === '/' ? {} : { redirect : to.fullPath } });

    if ((to.path === '/admin' || to.path.startsWith('/admin/')) && !auth.isAdmin) return navigateTo('/');
});
