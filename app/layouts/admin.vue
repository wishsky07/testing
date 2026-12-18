<script setup lang="ts">
import koKR from 'ant-design-vue/es/locale/ko_KR';
import { SITE_NAME } from '~/constants/exam';
import { useUserStore } from '~/stores/auth/user';
import { adminTheme } from '~/theme/ant-theme';

/**
 * 문제 관리 레이아웃
 * @description
 *  - 문제 관리(/admin…) 화면의 틀이다. 관리자 테마(큰 입력란 · 둥근 모서리)를 덧씌운 ant 설정으로 감싼다
 *  - 머리(남색 한 줄) — 왼쪽 로고와 「문제 관리」, 가운데 메뉴(시험지 관리 · 문항 일괄 등록, 지금 화면은 밝게), 오른쪽 「사용자 화면」 · 로그아웃
 *  - 휴대폰 화면에서는 메뉴가 머리 아래 한 줄로 내려가 옆으로 밀어 본다
 *  - 본문은 각 화면이 채운다. 확인 창은 각 화면이 Modal.useModal 로 띄워 이 테마를 따르게 한다
 * @author ky
 */

const route = useRoute();
const auth = useUserStore();

const menus = [
    { to : '/admin', label : '시험지 관리', match : (path : string) => path === '/admin' || path.startsWith('/admin/set') },
    { to : '/admin/bulk', label : '문항 일괄 등록', match : (path : string) => path.startsWith('/admin/bulk') },
];

useHead({ title : `문제 관리 — ${SITE_NAME}` });
</script>

<template>
    <a-config-provider :locale="koKR" :theme="adminTheme" component-size="middle">
        <div class="testing-admin-wrap">
            <header class="testing-admin-header-wrap">
                <div class="testing-admin-header-box">
                    <NuxtLink to="/admin" class="testing-admin-header-logo-link">
                        <UserCommonLogo :size="34" />
                        <b class="testing-admin-header-logo-text">문제 관리</b>
                        <small class="testing-admin-header-logo-sub">{{ SITE_NAME }}</small>
                    </NuxtLink>
                    <nav class="testing-admin-header-nav-box" aria-label="문제 관리 메뉴">
                        <NuxtLink
                            v-for="menu in menus"
                            :key="menu.to"
                            :to="menu.to"
                            class="testing-admin-header-nav-link"
                            :class="{ 'testing-admin-header-nav-link-active' : menu.match(route.path) }"
                        >
                            {{ menu.label }}
                        </NuxtLink>
                    </nav>
                    <div class="testing-admin-header-util-box">
                        <NuxtLink to="/" class="testing-admin-header-util-link">
                            <UserCommonIcon name="home" :size="17" />
                            <span class="testing-admin-header-util-text">사용자 화면</span>
                        </NuxtLink>
                        <button type="button" class="testing-admin-header-util-link" @click="auth.logout()">
                            <UserCommonIcon name="logout" :size="17" />
                            <span class="testing-admin-header-util-text">로그아웃</span>
                        </button>
                    </div>
                </div>
            </header>

            <main class="testing-admin-content-box">
                <slot />
            </main>
        </div>
    </a-config-provider>
</template>
