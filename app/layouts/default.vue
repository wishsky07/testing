<script setup lang="ts">
/**
 * 사용자 레이아웃
 * @description
 *  - 사용자 화면의 틀이다. 위에서 아래로 머리 · 본문 · 바닥 순으로 놓는다
 *  - 본문은 각 화면이 채운다. 이 파일은 자리만 잡는다
 *  - 풀기 방법 선택 창(startmodal.vue)을 여기 한 번만 둔다. 어느 화면에서든 useStartExam().open 으로 연다
 * @author ky
 */
</script>

<template>
    <div class="testing-user-wrap">
        <UserCommonHeader />

        <main class="testing-user-content-box">
            <slot />
        </main>

        <UserCommonFooter />

        <UserCommonStartmodal />
    </div>
</template>
