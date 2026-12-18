<script setup lang="ts">
/**
 * 로고 그림
 * @description
 *  - 남색 둥근 네모 안에 흰 체크 표시와 하늘색 점이 있는 로고 그림이다. 머리 · 바닥 · 로그인 화면이 함께 쓴다
 *  - size — 그릴 크기(px, 기본 38). 꾸밈용이라 화면 읽기 프로그램은 읽지 않는다(이름은 옆 글자가 알려 준다)
 * @author ky
 */

withDefaults(defineProps<{ size? : number }>(), { size : 38 });

const id = useId();
</script>

<template>
    <svg class="testing-user-common-logo-mark" :width="size" :height="size" viewBox="0 0 38 38" aria-hidden="true">
        <defs>
            <linearGradient :id="`logo-${id}`" x1="0" y1="0" x2="1" y2="1">
                <stop stop-color="#2E62BE" />
                <stop offset="1" stop-color="#0B2C66" />
            </linearGradient>
        </defs>
        <rect width="38" height="38" rx="11" :fill="`url(#logo-${id})`" />
        <path d="M11 19.5l5.2 5.2L27.5 13" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="30" cy="30" r="3" fill="#8DBBFF" />
    </svg>
</template>
