<script setup lang="ts">
import { SITE_NAME } from '~/constants/exam';
import type { SetListRowType } from '~/types/exam';

/**
 * 실기 연습 화면
 * @description
 *  - 주소 /practical. 맨 위 서브페이지 제목 영역(노트북 3D 아이콘 · 「실기 연습」 · 설명)
 *  - 안내 카드 셋 — 실기 시험(필답형 20문항 · 2시간 30분 · 60점 이상 합격) · 채점 방법(띄어쓰기 · 대소문자를 빼고 인정 답안과 비교, 결과 화면에서 맞음 · 틀림을 고칠 수 있음) ·
 *    문제 출처(실기 기출은 공개되지 않아 직접 만든 연습문제와 관리자가 등록한 문제로 풂)
 *  - 실기 시험지 목록(examlist.vue). 누르면 풀기 방법 선택 창(실전 · 연습)이 열린다
 * @author ky
 */

useHead({ title : `실기 연습 — ${SITE_NAME}` });

const rows = ref<SetListRowType[]>([]);
const loaded = ref<boolean>(false);

const notes = [
    { icon : 'clipboard', title : '실기 시험', desc : '필답형 20문항 · 2시간 30분. 100점 만점에 60점 이상이면 합격입니다.' },
    { icon : 'badge', title : '채점 방법', desc : '띄어쓰기 · 대소문자를 빼고 인정 답안과 비교합니다. 표기가 달라 틀렸다고 나오면 결과 화면에서 맞음으로 고칠 수 있습니다.' },
    { icon : 'bulb', title : '문제 출처', desc : '실기 기출은 공단이 공개하지 않습니다. 직접 만든 연습문제와 문제 관리에서 등록한 문제로 풉니다.' },
];

onMounted(async () => {
    rows.value = (await useApi().get<{ list : SetListRowType[] }>('/exam/sets', { kind : 'practical' })).list;
    loaded.value = true;
});
</script>

<template>
    <div class="testing-user-exam-wrap">
        <UserCommonSubtop
            title="실기 연습"
            sub="단답형 · 코드 결과 · SQL"
            desc="답을 직접 입력해 채점합니다. 코드 결과 문제는 실제로 실행해 확인한 출력이 정답입니다."
            :icon="icon3d('laptop')"
        />

        <section class="testing-user-exam-quick-wrap">
            <div class="testing-user-exam-quick-box">
                <a-row :gutter="[ 24, 24 ]">
                    <a-col v-for="one in notes" :key="one.title" :xs="24" :lg="8">
                        <div class="testing-user-exam-quick-card testing-user-exam-quick-note">
                            <img :src="icon3d(one.icon)" alt="" class="testing-user-exam-quick-icon">
                            <h3 class="testing-user-exam-quick-title">{{ one.title }}</h3>
                            <p class="testing-user-exam-quick-desc">{{ one.desc }}</p>
                        </div>
                    </a-col>
                </a-row>
            </div>
        </section>

        <section class="testing-user-exam-list-wrap">
            <div class="testing-user-exam-list-box">
                <div class="testing-user-common-section-head-box testing-user-exam-list-head">
                    <div class="testing-user-common-section-text-box">
                        <p class="testing-user-common-eyebrow-text">Practical</p>
                        <h2 class="testing-user-common-section-title testing-user-exam-list-title">실기 문제</h2>
                    </div>
                </div>
                <UserCommonExamlist v-if="loaded" :rows="rows" />
                <div v-else class="testing-user-common-loading-box"><a-spin /></div>
            </div>
        </section>
    </div>
</template>
