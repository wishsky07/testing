<script setup lang="ts">
import { ICONS } from '~/constants/icons';

/**
 * 선 아이콘
 * @description
 *  - 이름(name)으로 constants/icons.ts 의 모양을 골라 24 × 24 칸 선 아이콘을 그린다. 색은 글자색(currentColor)을 따른다
 *  - size — 그릴 크기(px, 기본 20), stroke — 선 굵기(기본 1.8)
 *  - 꾸밈용이라 화면 읽기 프로그램은 읽지 않는다(aria-hidden)
 * @author ky
 */

const props = withDefaults(defineProps<{ name : string; size? : number; stroke? : number }>(), { size : 20, stroke : 1.8 });

const shape = computed<string>(() => ICONS[props.name] ?? '');
</script>

<template>
    <svg
        class="testing-user-common-icon"
        :width="size"
        :height="size"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        :stroke-width="stroke"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        v-html="shape"
    />
</template>
