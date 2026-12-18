<script setup lang="ts">
import { Modal, message } from 'ant-design-vue';
import { SYLLABUS_LABEL } from '~/constants/exam';
import type { AdminQuestionType, AdminSetType } from '~/types/admin';

/**
 * 시험지 문항 관리
 * @description
 *  - 주소 /admin/set/시험지id. 시험지 하나의 문항을 보고 등록 · 수정 · 삭제한다(관리자 계정만)
 *  - 제목 줄 — 「← 시험지 관리」 돌아가기 · 시험지 이름 · 구분 · 출제기준 · 제한 시간 · 출처 메모, 오른쪽 「시험지 수정」 · 「일괄 등록」(그 시험지를 골라 둔 채로) · 「문항 등록」
 *  - 과목 칩 — 과목마다 문항 수, 누르면 그 과목만 본다. 오른쪽에 문제 글 찾기
 *  - 문항 목록(a-table) — 번호 · 과목 · 유형 · 문제(두 줄까지, 그림은 [그림]) · 정답(객관식 번호, 주관식 첫 인정 답안) · 해설 있음 · 관리(수정 · 삭제). 한 쪽 20개
 *  - 「문항 등록」 · 「수정」 은 문항 서랍(question/form.vue). 등록할 때 번호 칸에는 다음 번호를 흐리게 알려 준다. 저장하면 목록을 다시 받는다
 *  - 삭제는 「삭제하시겠습니까?」 를 물은 뒤 지운다. 이 문항이 담긴 오답노트도 함께 지워진다
 *  - 「시험지 수정」 은 시험지 등록 · 수정 창(set/form.vue)
 * @author ky
 */

definePageMeta({ layout : 'admin' });

const route = useRoute();
const id = String(route.params.id);
const [ modal, ContextHolder ] = Modal.useModal();

const set = ref<AdminSetType | null>(null);
const questions = ref<AdminQuestionType[]>([]);
const imageBase = ref<string>('');
const loading = ref<boolean>(true);
const loadFailed = ref<boolean>(false);
const subject = ref<string | null>(null);
const keyword = ref<string>('');
const formOpen = ref<boolean>(false);
const setFormOpen = ref<boolean>(false);
const editing = ref<AdminQuestionType | null>(null);

const columns = [
    { title : '번호', key : 'no', width : 70, align : 'center' as const },
    { title : '과목', key : 'subject', width : 160, responsive : [ 'md' as const ] },
    { title : '유형', key : 'qtype', width : 80, align : 'center' as const, responsive : [ 'lg' as const ] },
    { title : '문제', key : 'body' },
    { title : '정답', key : 'answer', width : 130, align : 'center' as const },
    { title : '해설', key : 'explanation', width : 70, align : 'center' as const, responsive : [ 'lg' as const ] },
    { title : '관리', key : 'action', width : 140, align : 'center' as const },
];

const plain = (html : string) : string =>
    html.replace(/<br\s*\/?>/gi, ' ').replace(/<img[^>]*>/gi, '[그림]').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const subjectCounts = computed(() => (set.value?.subjects ?? []).map(name => ({ name, count : questions.value.filter(one => one.subject === name).length })));

const shown = computed<AdminQuestionType[]>(() => {
    const word = keyword.value.trim().toLowerCase();

    return questions.value.filter(one => (!subject.value || one.subject === subject.value) && (!word || plain(one.body).toLowerCase().includes(word)));
});

const nextNo = computed<number>(() => questions.value.reduce((max, one) => Math.max(max, one.no), 0) + 1);

const answerText = (row : AdminQuestionType) : string => (row.qtype === 'choice' ? row.answer.map(one => `${one}번`).join(' · ') : (row.answerText[0] ?? ''));

const load = async () => {
    loading.value = true;

    try {
        const res = await useApi().get<{ set : AdminSetType; questions : AdminQuestionType[]; imageBase : string }>(`/admin/set/${id}`);
        set.value = res.set;
        questions.value = res.questions;
        imageBase.value = res.imageBase;
    } catch {
        loadFailed.value = true;
    } finally {
        loading.value = false;
    }
};

const onCreate = () => {
    editing.value = null;
    formOpen.value = true;
};

const onEdit = (row : AdminQuestionType) => {
    editing.value = row;
    formOpen.value = true;
};

const onDelete = (row : AdminQuestionType) => {
    modal.confirm({
        title : '삭제하시겠습니까?',
        content : `${row.no}번 문항을 삭제합니다. 이 문항이 담긴 오답노트도 함께 지워집니다.`,
        okText : '삭제',
        okType : 'danger',
        cancelText : '취소',
        onOk : async () => {
            await useApi().post(`/admin/question/delete/${row.id}`);
            message.success('삭제되었습니다.');
            await load();
        },
    });
};

onMounted(load);
</script>

<template>
    <div class="testing-admin-question-wrap">
        <a-result v-if="loadFailed" status="404" title="시험지를 찾을 수 없습니다." sub-title="삭제되었거나 주소가 잘못되었습니다.">
            <template #extra>
                <NuxtLink to="/admin" class="testing-user-common-pill-button testing-user-common-pill-button-main">시험지 관리로</NuxtLink>
            </template>
        </a-result>

        <template v-else>
            <AdminCommonPagehead
                :back="{ to : '/admin', label : '시험지 관리' }"
                :title="set?.title ?? '시험지'"
                :desc="set ? `${set.kind === 'written' ? '필기' : '실기'} · ${set.category === 'past' ? '기출' : '연습문제'} · ${SYLLABUS_LABEL[set.syllabus]} · ${formatMinutes(set.timeLimitMin)} · ${set.isOpen ? '노출' : '숨김'}${set.sourceNote ? ` · ${set.sourceNote}` : ''}` : ''"
            >
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" :disabled="!set" @click="setFormOpen = true">
                    <UserCommonIcon name="edit" :size="17" />
                    시험지 수정
                </button>
                <NuxtLink :to="`/admin/bulk?set=${id}`" class="testing-user-common-pill-button testing-user-common-pill-button-white">
                    <UserCommonIcon name="upload" :size="17" />
                    일괄 등록
                </NuxtLink>
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="!set" @click="onCreate">
                    <UserCommonIcon name="plus" :size="17" :stroke="2.4" />
                    문항 등록
                </button>
            </AdminCommonPagehead>

            <div class="testing-admin-card-box">
                <div class="testing-admin-filter-box">
                    <div class="testing-user-wrong-subject-box testing-admin-filter-subject-box">
                        <button type="button" class="testing-user-wrong-subject-chip" :class="{ 'testing-user-wrong-subject-chip-active' : !subject }" @click="subject = null">
                            전체 <small>{{ questions.length }}</small>
                        </button>
                        <button
                            v-for="one in subjectCounts"
                            :key="one.name"
                            type="button"
                            class="testing-user-wrong-subject-chip"
                            :class="{ 'testing-user-wrong-subject-chip-active' : subject === one.name }"
                            @click="subject = one.name"
                        >
                            {{ one.name }} <small>{{ one.count }}</small>
                        </button>
                    </div>
                    <div class="testing-admin-filter-search">
                        <a-input-search v-model:value="keyword" placeholder="문제 찾기" allow-clear />
                    </div>
                </div>

                <a-table
                    :columns="columns"
                    :data-source="shown"
                    :loading="loading"
                    row-key="id"
                    :pagination="{ pageSize : 20, hideOnSinglePage : true, showSizeChanger : false }"
                    :scroll="{ x : 640 }"
                >
                    <template #bodyCell="{ column, record }">
                        <template v-if="column.key === 'no'"><b>{{ record.no }}</b></template>
                        <template v-else-if="column.key === 'subject'">{{ record.subject }}</template>
                        <template v-else-if="column.key === 'qtype'">{{ record.qtype === 'choice' ? '객관식' : '주관식' }}</template>
                        <template v-else-if="column.key === 'body'">
                            <span class="testing-admin-table-question">{{ plain(record.body) }}</span>
                        </template>
                        <template v-else-if="column.key === 'answer'">
                            <span class="testing-admin-table-answer">{{ answerText(record as AdminQuestionType) }}</span>
                        </template>
                        <template v-else-if="column.key === 'explanation'">
                            <a-tag :color="record.explanation ? 'blue' : 'default'">{{ record.explanation ? '있음' : '없음' }}</a-tag>
                        </template>
                        <template v-else-if="column.key === 'action'">
                            <a-space :size="6">
                                <button type="button" class="testing-user-common-row-button" @click="onEdit(record as AdminQuestionType)">수정</button>
                                <button type="button" class="testing-user-common-row-button testing-user-common-row-button-danger" @click="onDelete(record as AdminQuestionType)">삭제</button>
                            </a-space>
                        </template>
                    </template>
                </a-table>
            </div>

            <AdminQuestionForm v-if="set" v-model:open="formOpen" :set="set" :value="editing" :image-base="imageBase" :next-no="nextNo" @saved="load" />
            <AdminSetForm v-model:open="setFormOpen" :value="set" @saved="load" />
        </template>

        <ContextHolder />
    </div>
</template>
