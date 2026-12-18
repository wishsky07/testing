<script setup lang="ts">
/**
 * 문제 풀이 · 채점 결과 레이아웃
 * @description
 *  - 문제 풀이 · 채점 결과 화면의 틀이다. 머리 · 본문 · 한 줄 바닥(저작권 표기) 순으로 놓는다
 *  - 머리 대메뉴에서 어느 칸을 파랗게 할지는 화면이 useState('header-active') 에 넣는다(필기 기출 · 실기 연습 · 2027 모의고사 · 오답노트)
 *  - 풀기 방법 선택 창(startmodal.vue)을 둔다. 채점 결과 화면의 다시 풀기 단추가 쓴다
 * @author ky
 */

const active = useState<string | undefined>('header-active', () => undefined);
</script>

<template>
    <div class="testing-user-wrap">
        <UserCommonHeader :active="active" />

        <main class="testing-user-content-box">
            <slot />
        </main>

        <UserCommonFooter simple />

        <UserCommonStartmodal />
    </div>
</template>
