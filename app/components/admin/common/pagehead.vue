<script setup lang="ts">
/**
 * 문제 관리 화면 제목 줄
 * @description
 *  - 문제 관리 화면 맨 위 한 줄이다. 왼쪽에 작은 영문 머리글 · 제목 · 한 줄 설명, 오른쪽에 화면이 넣는 단추들(기본 슬롯)
 *  - back 을 주면 제목 위에 「← 목록으로」 같은 돌아가기 링크를 둔다
 * @author ky
 */

defineProps<{ eyebrow? : string; title : string; desc? : string; back? : { to : string; label : string } }>();
</script>

<template>
    <div class="testing-admin-pagehead-box">
        <div class="testing-admin-pagehead-text-box">
            <NuxtLink v-if="back" :to="back.to" class="testing-admin-pagehead-back-link">
                <UserCommonIcon name="left" :size="16" :stroke="2.4" />
                {{ back.label }}
            </NuxtLink>
            <p v-if="eyebrow" class="testing-user-common-eyebrow-text">{{ eyebrow }}</p>
            <h1 class="testing-admin-pagehead-title">{{ title }}</h1>
            <p v-if="desc" class="testing-admin-pagehead-desc">{{ desc }}</p>
        </div>
        <div v-if="$slots.default" class="testing-admin-pagehead-button-box">
            <slot />
        </div>
    </div>
</template>
