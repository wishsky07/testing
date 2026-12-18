import { defineStore } from 'pinia';
import type { AuthUserType } from '~/types/exam';

/**
 * 로그인 상태
 * @description
 *  - 지금 로그인한 계정(아이디 · 권한)을 화면 전체가 함께 본다
 *  - ensure — 서버에 한 번만 물어보고 담아 둔다. 화면을 옮길 때마다 다시 묻지 않는다. 조용히 묻는다(로그인 화면에서 안내가 뜨지 않게)
 *  - login — 아이디 · 비밀번호로 로그인하고 계정을 담는다
 *  - logout — 로그아웃하고 담아 둔 값을 비운 뒤 로그인 화면으로 보낸다
 *  - forget — 로그인이 풀린 것을 알았을 때(서버가 401) 담아 둔 값만 비운다
 *  - isAdmin — 관리자 계정인지
 * @author ky
 */

export const useUserStore = defineStore('authUser', {
    state : () => ({
        user : null as AuthUserType | null,
        checked : false,
    }),

    getters : {
        isAdmin : state => state.user?.role === 'admin',
    },

    actions : {
        async ensure() {
            if (this.checked) return;

            try {
                const res = await useApi().get<{ user : AuthUserType | null }>('/auth/me', undefined, true);
                this.user = res.user;
            } catch {
                this.user = null;
            } finally {
                this.checked = true;
            }
        },

        async login(username : string, password : string) {
            const res = await useApi().post<{ user : AuthUserType }>('/auth/login', { username, password });

            this.user = res.user;
            this.checked = true;
        },

        async logout() {
            await useApi().post('/auth/logout');

            this.user = null;
            this.checked = true;

            await navigateTo('/login');
        },

        forget() {
            this.user = null;
            this.checked = true;
        },
    },
});
