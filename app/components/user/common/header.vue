<script setup lang="ts">
import { SITE_NAME, USER_MENUS } from '~/constants/exam';
import { useUserStore } from '~/stores/auth/user';

/**
 * 사용자 화면 머리
 * @description
 *  - 모든 사용자 화면 맨 위에 놓인다. 흰 바탕 80px 한 줄, 아래에 옅은 선이 있다
 *  - 왼쪽 로고(누르면 첫 화면)와 사이트 이름 · 「정보처리기사 필기 · 실기」, 가운데 대메뉴 다섯(USER_MENUS), 오른쪽 계정 이름 · 관리자 단추(관리자 계정만) · 로그아웃 · 세 줄 메뉴 단추
 *  - 지금 보고 있는 화면의 대메뉴는 파란 글씨가 된다(주소의 첫 마디로 가른다. 문제 풀이 · 채점 결과 화면은 그 응시가 넘긴 active 로 정한다)
 *  - 세 줄 메뉴 단추를 누르면 메뉴 서랍(drawer.vue)이 오른쪽에서 열린다. 서랍에는 대메뉴 · 비밀번호 변경 · 관리자 · 로그아웃이 있다. 서랍이 닫히면 세 줄 단추로 초점을 돌려준다
 *  - 1199px 이하에서는 대메뉴를 숨긴다. 휴대폰 화면(768px 이하)에서는 62px 한 줄에 로고와 세 줄 단추만 남긴다
 * @author ky
 */

const props = defineProps<{ active? : string }>();

const route = useRoute();
const auth = useUserStore();

const drawerOpen = ref<boolean>(false);
const drawerButtonRef = ref<HTMLButtonElement | null>(null);

const activeKey = computed<string>(() => props.active ?? route.path.split('/').filter(Boolean)[0] ?? '');

watch(drawerOpen, open => {
    if (!open) drawerButtonRef.value?.focus();
});
</script>

<template>
    <header class="testing-user-header-wrap">
        <div class="testing-user-header-box">
            <NuxtLink to="/" class="testing-user-header-logo-link" :aria-label="`${SITE_NAME} 첫 화면`">
                <UserCommonLogo />
                <b class="testing-user-header-logo-text">{{ SITE_NAME }}</b>
                <small class="testing-user-header-logo-sub">정보처리기사 필기 · 실기</small>
            </NuxtLink>

            <nav class="testing-user-header-nav-box" aria-label="대메뉴">
                <NuxtLink
                    v-for="menu in USER_MENUS"
                    :key="menu.key"
                    :to="menu.to"
                    class="testing-user-header-nav-link"
                    :class="{ 'testing-user-header-nav-link-active' : activeKey === menu.key }"
                >
                    {{ menu.label }}
                </NuxtLink>
            </nav>

            <div class="testing-user-header-util-box">
                <span v-if="auth.user" class="testing-user-header-util-name">
                    <UserCommonIcon name="user" />
                    {{ auth.user.username }} 님
                </span>
                <NuxtLink v-if="auth.isAdmin" to="/admin" class="testing-user-header-util-admin">문제 관리</NuxtLink>
                <button type="button" class="testing-user-header-util-button" @click="auth.logout()">로그아웃</button>
                <button
                    ref="drawerButtonRef"
                    type="button"
                    class="testing-user-header-menu-button"
                    aria-label="전체 메뉴 열기"
                    :aria-expanded="drawerOpen"
                    @click="drawerOpen = true"
                >
                    <UserCommonIcon name="menu" />
                </button>
            </div>
        </div>

        <UserCommonDrawer v-model:open="drawerOpen" :active="activeKey" />
    </header>
</template>
