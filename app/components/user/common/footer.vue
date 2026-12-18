<script setup lang="ts">
import { SITE_NAME } from '~/constants/exam';

/**
 * 사용자 화면 바닥
 * @description
 *  - 모든 사용자 화면 맨 아래 남색(#0B2347) 바닥이다
 *  - 위 줄에 로고 · 사이트 이름과 바로가기(필기 기출 · 실기 연습 · 오답노트), 아래에 사이트 안내 · 출처(기출 문제 저작권은 한국산업인력공단, 정답 대조 IT위키 CC BY-NC-SA) · 저작권 표기
 *  - simple 이면 저작권 표기 한 줄만 남긴다(문제 풀이 화면)
 * @author ky
 */

defineProps<{ simple? : boolean }>();
</script>

<template>
    <footer v-if="simple" class="testing-user-footer-simple-box">
        COPYRIGHT © {{ SITE_NAME }}. ALL RIGHTS RESERVED.
    </footer>

    <footer v-else class="testing-user-footer-wrap">
        <div class="testing-user-footer-box">
            <div class="testing-user-footer-top-box">
                <NuxtLink to="/" class="testing-user-footer-logo-link">
                    <UserCommonLogo :size="34" />
                    <b class="testing-user-footer-logo-text">{{ SITE_NAME }}</b>
                </NuxtLink>
                <nav class="testing-user-footer-link-box" aria-label="바로가기">
                    <NuxtLink to="/written" class="testing-user-footer-link">필기 기출</NuxtLink>
                    <NuxtLink to="/practical" class="testing-user-footer-link">실기 연습</NuxtLink>
                    <NuxtLink to="/wrong" class="testing-user-footer-link">오답노트</NuxtLink>
                </nav>
            </div>
            <p class="testing-user-footer-info-text">
                {{ SITE_NAME }}는 정보처리기사 시험 준비를 위한 개인 학습 사이트입니다.<br>
                기출 문제의 저작권은 한국산업인력공단에 있습니다. 2020 ~ 2022년 기출 정답은 IT위키(CC BY-NC-SA)와 대조했습니다.
            </p>
            <p class="testing-user-footer-copy-text">COPYRIGHT © {{ SITE_NAME }}. ALL RIGHTS RESERVED.</p>
        </div>
    </footer>
</template>
