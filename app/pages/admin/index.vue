<script setup lang="ts">
import { Modal, message } from 'ant-design-vue';
import { SYLLABUS_LABEL } from '~/constants/exam';
import type { AdminSetType } from '~/types/admin';

/**
 * 시험지 관리
 * @description
 *  - 주소 /admin. 문제 관리의 첫 화면이다(관리자 계정만)
 *  - 제목 줄 — 「시험지 관리」 와 안내, 오른쪽 「문항 일괄 등록」 · 「시험지 등록」 단추
 *  - 요약 칸 넷 — 시험지 수 · 문항 수 · 사용자 화면에 노출한 시험지 · 숨긴 시험지
 *  - 거르기 — 필기 · 실기(a-segmented)와 이름 찾기
 *  - 시험지 목록(a-table) — 구분 · 종류 · 시험지 이름(누르면 그 시험지 문항 화면) · 출제기준 · 과목 수 · 문항 수 · 제한 시간 · 노출 · 관리(문항 관리 · 수정 · 삭제)
 *  - 등록 · 수정은 시험지 등록 · 수정 창(set/form.vue). 저장하면 목록을 다시 받는다
 *  - 삭제는 「삭제하시겠습니까?」(문항 · 오답노트도 함께 지워진다는 안내)를 물은 뒤 지운다
 * @author ky
 */

definePageMeta({ layout : 'admin' });

const [ modal, ContextHolder ] = Modal.useModal();

const list = ref<AdminSetType[]>([]);
const loading = ref<boolean>(true);
const kind = ref<'all' | 'written' | 'practical'>('all');
const keyword = ref<string>('');
const formOpen = ref<boolean>(false);
const editing = ref<AdminSetType | null>(null);

const kindOptions = [
    { value : 'all', label : '전체' },
    { value : 'written', label : '필기' },
    { value : 'practical', label : '실기' },
];

const columns = [
    { title : '구분', key : 'kind', width : 80, align : 'center' as const },
    { title : '종류', key : 'category', width : 100, align : 'center' as const },
    { title : '시험지 이름', key : 'title' },
    { title : '출제기준', key : 'syllabus', width : 170, responsive : [ 'lg' as const ] },
    { title : '과목', key : 'subjects', width : 80, align : 'center' as const, responsive : [ 'lg' as const ] },
    { title : '문항 수', key : 'count', width : 90, align : 'center' as const },
    { title : '제한 시간', key : 'time', width : 110, align : 'center' as const, responsive : [ 'md' as const ] },
    { title : '노출', key : 'isOpen', width : 80, align : 'center' as const },
    { title : '관리', key : 'action', width : 220, align : 'center' as const },
];

const shown = computed<AdminSetType[]>(() => {
    const word = keyword.value.trim();

    return list.value.filter(one => (kind.value === 'all' || one.kind === kind.value) && (!word || one.title.includes(word)));
});

const tiles = computed(() => [
    { label : '시험지', value : list.value.length, unit : '개' },
    { label : '문항', value : list.value.reduce((sum, one) => sum + one.count, 0).toLocaleString(), unit : '개' },
    { label : '노출한 시험지', value : list.value.filter(one => one.isOpen).length, unit : '개' },
    { label : '숨긴 시험지', value : list.value.filter(one => !one.isOpen).length, unit : '개' },
]);

const load = async () => {
    loading.value = true;

    try {
        list.value = (await useApi().get<{ list : AdminSetType[] }>('/admin/set/list')).list;
    } catch {
        return;
    } finally {
        loading.value = false;
    }
};

const onCreate = () => {
    editing.value = null;
    formOpen.value = true;
};

const onEdit = (row : AdminSetType) => {
    editing.value = row;
    formOpen.value = true;
};

const onDelete = (row : AdminSetType) => {
    modal.confirm({
        title : '삭제하시겠습니까?',
        content : `「${row.title}」 과 문항 ${row.count}개를 삭제합니다. 이 문항이 담긴 오답노트도 함께 지워지고, 응시 기록에서는 지운 문항이 빠집니다.`,
        okText : '삭제',
        okType : 'danger',
        cancelText : '취소',
        onOk : async () => {
            await useApi().post(`/admin/set/delete/${row.id}`);
            message.success('삭제되었습니다.');
            await load();
        },
    });
};

onMounted(load);
</script>

<template>
    <div class="testing-admin-set-wrap">
        <AdminCommonPagehead eyebrow="Exam Sets" title="시험지 관리" desc="기출 · 연습문제 시험지를 등록하고, 시험지를 눌러 문항을 등록 · 수정합니다.">
            <NuxtLink to="/admin/bulk" class="testing-user-common-pill-button testing-user-common-pill-button-white">
                <UserCommonIcon name="upload" :size="17" />
                문항 일괄 등록
            </NuxtLink>
            <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" @click="onCreate">
                <UserCommonIcon name="plus" :size="17" :stroke="2.4" />
                시험지 등록
            </button>
        </AdminCommonPagehead>

        <a-row :gutter="[ 16, 16 ]" class="testing-admin-tile-row">
            <a-col v-for="tile in tiles" :key="tile.label" :xs="12" :lg="6">
                <div class="testing-admin-tile-box">
                    <span class="testing-admin-tile-label">{{ tile.label }}</span>
                    <strong class="testing-admin-tile-value">{{ tile.value }}<small>{{ tile.unit }}</small></strong>
                </div>
            </a-col>
        </a-row>

        <div class="testing-admin-card-box">
            <div class="testing-admin-filter-box">
                <a-segmented v-model:value="kind" :options="kindOptions" />
                <div class="testing-admin-filter-search">
                    <a-input-search v-model:value="keyword" placeholder="시험지 이름 찾기" allow-clear />
                </div>
            </div>

            <a-table :columns="columns" :data-source="shown" :loading="loading" row-key="id" :pagination="{ pageSize : 20, hideOnSinglePage : true, showSizeChanger : false }" :scroll="{ x : 720 }">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'kind'">
                        <a-tag :color="record.kind === 'written' ? 'blue' : 'purple'">{{ record.kind === 'written' ? '필기' : '실기' }}</a-tag>
                    </template>
                    <template v-else-if="column.key === 'category'">{{ record.category === 'past' ? '기출' : '연습문제' }}</template>
                    <template v-else-if="column.key === 'title'">
                        <NuxtLink :to="`/admin/set/${record.id}`" class="testing-admin-table-title-link">{{ record.title }}</NuxtLink>
                        <small v-if="record.examDate" class="testing-admin-table-sub">{{ formatDate(record.examDate) }} 시행</small>
                    </template>
                    <template v-else-if="column.key === 'syllabus'">{{ SYLLABUS_LABEL[record.syllabus as keyof typeof SYLLABUS_LABEL] }}</template>
                    <template v-else-if="column.key === 'subjects'">{{ record.subjects.length }}</template>
                    <template v-else-if="column.key === 'count'">{{ record.count }}</template>
                    <template v-else-if="column.key === 'time'">{{ formatMinutes(record.timeLimitMin) }}</template>
                    <template v-else-if="column.key === 'isOpen'">
                        <a-tag :color="record.isOpen ? 'green' : 'default'">{{ record.isOpen ? '노출' : '숨김' }}</a-tag>
                    </template>
                    <template v-else-if="column.key === 'action'">
                        <a-space :size="6">
                            <NuxtLink :to="`/admin/set/${record.id}`" class="testing-user-common-row-button testing-user-common-row-button-navy">문항 관리</NuxtLink>
                            <button type="button" class="testing-user-common-row-button" @click="onEdit(record as AdminSetType)">수정</button>
                            <button type="button" class="testing-user-common-row-button testing-user-common-row-button-danger" @click="onDelete(record as AdminSetType)">삭제</button>
                        </a-space>
                    </template>
                </template>
            </a-table>
        </div>

        <AdminSetForm v-model:open="formOpen" :value="editing" @saved="load" />
        <ContextHolder />
    </div>
</template>
