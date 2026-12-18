<script setup lang="ts">
import { SITE_NAME, USER_MENUS } from '~/constants/exam';
import { useUserStore } from '~/stores/auth/user';

/**
 * 메뉴 서랍
 * @description
 *  - 머리의 세 줄 메뉴 단추를 누르면 오른쪽에서 열리는 ant 서랍(a-drawer)이다. 폭 320px(휴대폰은 화면의 86%)
 *  - 위에서부터 계정 이름 · 대메뉴 다섯(지금 화면은 남색 바탕) · 비밀번호 변경 · 문제 관리(관리자 계정만) · 로그아웃 단추
 *  - 메뉴를 누르면 그 화면으로 가면서 서랍이 닫힌다. 다른 화면으로 옮겨도 닫힌다
 *  - 비밀번호 변경을 누르면 서랍을 닫고 비밀번호 변경 창(passwordmodal.vue)을 연다
 * @author ky
 */

defineProps<{ active : string }>();

const open = defineModel<boolean>('open', { required : true });

const route = useRoute();
const auth = useUserStore();

const passwordOpen = ref<boolean>(false);

const onPassword = () => {
    open.value = false;
    passwordOpen.value = true;
};

watch(() => route.fullPath, () => {
    open.value = false;
});
</script>

<template>
    <a-drawer
        v-model:open="open"
        placement="right"
        :width="320"
        :title="SITE_NAME"
        root-class-name="testing-user-drawer-root"
    >
        <div class="testing-user-drawer-box">
            <p v-if="auth.user" class="testing-user-drawer-name">
                <UserCommonIcon name="user" />
                {{ auth.user.username }} 님
            </p>

            <nav class="testing-user-drawer-nav-box" aria-label="전체 메뉴">
                <NuxtLink
                    v-for="menu in USER_MENUS"
                    :key="menu.key"
                    :to="menu.to"
                    class="testing-user-drawer-nav-link"
                    :class="{ 'testing-user-drawer-nav-link-active' : active === menu.key }"
                >
                    {{ menu.label }}
                    <UserCommonIcon name="right" :size="18" :stroke="2.2" />
                </NuxtLink>
            </nav>

            <div class="testing-user-drawer-button-box">
                <button type="button" class="testing-user-drawer-button" @click="onPassword">
                    <UserCommonIcon name="lock" :size="18" />
                    비밀번호 변경
                </button>
                <NuxtLink v-if="auth.isAdmin" to="/admin" class="testing-user-drawer-button">
                    <UserCommonIcon name="gear" :size="18" />
                    문제 관리
                </NuxtLink>
                <button type="button" class="testing-user-drawer-button" @click="auth.logout()">
                    <UserCommonIcon name="logout" :size="18" />
                    로그아웃
                </button>
            </div>
        </div>
    </a-drawer>

    <UserCommonPasswordmodal v-model:open="passwordOpen" />
</template>
