<script setup lang="ts">
import { message } from 'ant-design-vue';
import hero from '~/assets/image/user/pc/main/hero.webp';
import { SITE_NAME } from '~/constants/exam';
import { useUserStore } from '~/stores/auth/user';

/**
 * 로그인 화면
 * @description
 *  - 주소 /login. 머리 · 바닥 없는 빈 레이아웃(blank)이다. 정해 둔 계정만 들어올 수 있고 가입은 없다
 *  - 옅은 하늘색 바탕에 흰 물결선, 가운데 흰 카드 하나. 카드 왼쪽은 3D 장면 그림판(남색 계열 바탕 · 소개 글), 오른쪽은 로그인 입력
 *  - 오른쪽 — 로고 · 사이트 이름, 제목 「로그인」 · 안내, 아이디 · 비밀번호 입력란(ant), 「로그인」 단추
 *  - 아이디 · 비밀번호가 비면 저장하지 않고 알린다. 틀리면 서버가 보낸 문구를 띄운다(통신 공용 처리)
 *  - 로그인하면 가려던 주소(redirect)로, 없으면 첫 화면으로 간다. 이미 로그인했으면 문지기가 첫 화면으로 보낸다
 *  - 휴대폰 화면에서는 그림판을 숨기고 입력 카드만 남긴다
 * @author ky
 */

definePageMeta({ layout : 'blank' });
useHead({ title : `로그인 — ${SITE_NAME}` });

const route = useRoute();
const auth = useUserStore();

const form = reactive({ username : '', password : '' });
const loading = ref<boolean>(false);

const onSubmit = async () => {
    if (!form.username.trim() || !form.password) return message.warning('아이디와 비밀번호를 입력해 주세요.');

    loading.value = true;

    try {
        await auth.login(form.username.trim(), form.password);
        const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/';
        await navigateTo(redirect);
    } catch {
        return;
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <div class="testing-user-login-wrap">
        <svg class="testing-user-login-wave" viewBox="0 0 1920 760" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 250 C 420 170, 760 330, 1180 250 S 1700 140, 1920 210" fill="none" stroke="#fff" stroke-width="2" opacity=".9" />
            <path d="M0 300 C 480 220, 820 380, 1240 300 S 1760 190, 1920 260" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7" />
        </svg>

        <div class="testing-user-login-box">
            <div class="testing-user-login-art-box">
                <p class="testing-user-common-eyebrow-text testing-user-login-art-eyebrow">Information Processing Engineer</p>
                <p class="testing-user-login-art-title">기출로 풀고, 채점하고,<br>틀린 문제까지 기록합니다</p>
                <img :src="hero" alt="" class="testing-user-login-art-image">
            </div>

            <div class="testing-user-login-form-box">
                <div class="testing-user-login-logo-box">
                    <UserCommonLogo :size="40" />
                    <b class="testing-user-login-logo-text">{{ SITE_NAME }}</b>
                </div>
                <h1 class="testing-user-login-title">로그인</h1>
                <p class="testing-user-login-desc">정해 둔 계정으로만 들어올 수 있는 개인 학습 사이트입니다.</p>

                <a-form layout="vertical" class="testing-user-login-form" @submit.prevent="onSubmit">
                    <a-form-item label="아이디">
                        <a-input v-model:value="form.username" size="large" autocomplete="username" placeholder="아이디를 입력해 주세요." />
                    </a-form-item>
                    <a-form-item label="비밀번호">
                        <a-input-password v-model:value="form.password" size="large" autocomplete="current-password" placeholder="비밀번호를 입력해 주세요." @press-enter="onSubmit" />
                    </a-form-item>
                    <button type="submit" class="testing-user-common-pill-button testing-user-common-pill-button-main testing-user-login-button" :disabled="loading">
                        로그인
                        <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                    </button>
                </a-form>
            </div>
        </div>
    </div>
</template>
