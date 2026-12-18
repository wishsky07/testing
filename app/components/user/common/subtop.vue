<script setup lang="ts">
import hero from '~/assets/image/user/pc/main/hero.webp';

/**
 * 서브페이지 제목 영역
 * @description
 *  - 서브 화면 맨 위의 옅은 하늘색(#F2F6FC) 영역이다. 왼쪽에 3D 아이콘, 그 옆에 제목 · 작은 설명(sub) · 한 줄 설명(desc)
 *  - 오른쪽에는 첫 화면과 같은 3D 장면(책 · 답안지 · 초시계)을 흐리게 깔아 꾸민다(휴대폰에서는 숨김)
 *  - 아래쪽 슬롯(bottom)에 넣은 것(문제 풀이 화면의 과목 단계 막대)은 영역 아래 경계에 반쯤 걸쳐 놓인다
 *  - icon — 3D 아이콘 그림 주소
 * @author ky
 */

defineProps<{ title : string; sub? : string; desc? : string; icon : string }>();
</script>

<template>
    <section class="testing-user-subtop-wrap">
        <div class="testing-user-subtop-deco-box">
            <img :src="hero" alt="" class="testing-user-subtop-deco-image">
        </div>
        <div class="testing-user-subtop-box">
            <div class="testing-user-subtop-head-box">
                <img :src="icon" alt="" class="testing-user-subtop-icon-image">
                <div class="testing-user-subtop-text-box">
                    <h1 class="testing-user-subtop-title">
                        {{ title }}
                        <small v-if="sub" class="testing-user-subtop-title-sub">{{ sub }}</small>
                    </h1>
                    <p v-if="desc" class="testing-user-subtop-desc">{{ desc }}</p>
                </div>
                <div v-if="$slots.side" class="testing-user-subtop-side-box">
                    <slot name="side" />
                </div>
            </div>
            <slot name="bottom" />
        </div>
    </section>
</template>
