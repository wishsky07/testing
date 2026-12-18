<script setup lang="ts">
import { SITE_NAME, SUBJECTS_2020 } from '~/constants/exam';
import type { ExamKindType, WrongRowType } from '~/types/exam';

/**
 * 오답노트 화면
 * @description
 *  - 주소 /wrong. 맨 위 서브페이지 제목 영역(노트 3D 아이콘 · 「오답노트」 · 설명)과 오른쪽 「오답 다시 풀기」 단추
 *  - 작은 칸 넷 — 다시 풀 문제 · 다시 맞힌 문제 · 가장 많이 틀린 과목 · 두 번 이상 틀린 문제(필기 · 실기 탭 기준)
 *  - 거르기 — 필기 · 실기 탭, 상태(다시 풀 문제 · 다시 맞힘 · 전체), 과목 칩(과목마다 개수), 문제 글 찾기
 *  - 목록 — 오답 한 문항씩 행 박스(item.vue). 누르면 펼쳐 정답 · 해설 · 메모를 본다. 한 쪽에 15개, 아래 쪽 번호(a-pagination)
 *  - 「오답 다시 풀기」 — 지금 탭 · 과목의 다시 풀 문제를 최근에 틀린 것부터 50문항까지 풀기 방법 선택 창으로 연다(연습 모드 먼저). 다시 풀 문제가 없으면 잠근다
 *  - 주소에 focus(문항 id)가 있으면 그 문항이 있는 탭 · 쪽으로 옮겨 펼치고 화면을 그 자리로 굴린다(첫 화면 「최근 오답」 의 다시 보기)
 *  - 상태 바꾸기 · 빼기 · 메모 저장은 받아 둔 목록에 바로 반영한다(다시 받지 않음)
 * @author ky
 */

useHead({ title : `오답노트 — ${SITE_NAME}` });

const route = useRoute();
const { open } = useStartExam();

const PAGE = 15;

const list = ref<WrongRowType[]>([]);
const loaded = ref<boolean>(false);
const kind = ref<ExamKindType>('written');
const status = ref<'active' | 'resolved' | 'all'>('active');
const subject = ref<string | null>(null);
const keyword = ref<string>('');
const page = ref<number>(1);
const openId = ref<string | null>(null);

const statusOptions = [
    { value : 'active', label : '다시 풀 문제' },
    { value : 'resolved', label : '다시 맞힘' },
    { value : 'all', label : '전체' },
];

const byKind = computed<WrongRowType[]>(() => list.value.filter(one => one.kind === kind.value));

const byStatus = computed<WrongRowType[]>(() => byKind.value.filter(one => (status.value === 'all' ? true : status.value === 'resolved' ? one.resolved : !one.resolved)));

const subjects = computed(() => {
    const counts = new Map<string, number>();
    for (const one of byStatus.value) counts.set(one.subject, (counts.get(one.subject) ?? 0) + 1);

    const rank = (name : string) => {
        const index = SUBJECTS_2020.indexOf(name);

        return index < 0 ? 100 : index;
    };

    return [ ...counts.entries() ].sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0], 'ko')).map(([ name, count ]) => ({ name, count }));
});

const filtered = computed<WrongRowType[]>(() => {
    const word = keyword.value.trim().toLowerCase();

    return byStatus.value.filter(one => (!subject.value || one.subject === subject.value) && (!word || one.body.toLowerCase().includes(word) || one.memo.toLowerCase().includes(word)));
});

const paged = computed<WrongRowType[]>(() => filtered.value.slice((page.value - 1) * PAGE, page.value * PAGE));

const retryCount = computed<number>(() => Math.min(50, byKind.value.filter(one => !one.resolved && (!subject.value || one.subject === subject.value)).length));

const tiles = computed(() => {
    const active = byKind.value.filter(one => !one.resolved);
    const counts = new Map<string, number>();
    for (const one of active) counts.set(one.subject, (counts.get(one.subject) ?? 0) + 1);
    const top = [ ...counts.entries() ].sort((a, b) => b[1] - a[1])[0];

    return [
        { icon : 'note', label : '다시 풀 문제', value : String(active.length), unit : '문항' },
        { icon : 'medal', label : '다시 맞힌 문제', value : String(byKind.value.length - active.length), unit : '문항' },
        { icon : 'target', label : '가장 많이 틀린 과목', value : top ? top[0] : '-', unit : top ? ` ${top[1]}문항` : '', text : Boolean(top) },
        { icon : 'bell', label : '두 번 이상 틀린 문제', value : String(active.filter(one => one.wrongCount >= 2).length), unit : '문항' },
    ];
});

watch([ kind, status, subject, keyword ], () => {
    page.value = 1;
});

watch(kind, () => {
    subject.value = null;
});

const onChange = (row : WrongRowType, resolved : boolean) => {
    row.resolved = resolved;
};

const onRemove = (row : WrongRowType) => {
    list.value = list.value.filter(one => one.questionId !== row.questionId);
};

const onRetry = () => open(wrongTarget(kind.value, subject.value, retryCount.value));

onMounted(async () => {
    list.value = (await useApi().get<{ list : WrongRowType[] }>('/wrong/list')).list;
    loaded.value = true;

    const focus = typeof route.query.focus === 'string' ? route.query.focus : '';
    const target = list.value.find(one => one.questionId === focus);

    if (!target) return;

    kind.value = target.kind;
    await nextTick();
    status.value = target.resolved ? 'resolved' : 'active';
    await nextTick();
    page.value = Math.floor(filtered.value.findIndex(one => one.questionId === focus) / PAGE) + 1;
    openId.value = focus;
    await nextTick();
    document.getElementById(`wrong-${focus}`)?.scrollIntoView({ block : 'center' });
});
</script>

<template>
    <div class="testing-user-wrong-wrap">
        <UserCommonSubtop
            title="오답노트"
            sub="틀린 문제 · 해설 · 내 메모"
            desc="채점할 때 틀린 문제가 저절로 담깁니다. 다시 풀어 맞히면 「다시 맞힘」 으로 바뀝니다."
            :icon="icon3d('note')"
        >
            <template #side>
                <button
                    type="button"
                    class="testing-user-common-pill-button testing-user-common-pill-button-main testing-user-wrong-retry-button"
                    :disabled="!retryCount"
                    @click="onRetry"
                >
                    <UserCommonIcon name="retry" :size="18" :stroke="2.2" />
                    오답 다시 풀기 {{ retryCount ? `${retryCount}문항` : '' }}
                </button>
            </template>
        </UserCommonSubtop>

        <section class="testing-user-wrong-body-wrap">
            <div class="testing-user-wrong-body-box">
                <a-row :gutter="[ { xs : 12, md : 20 }, { xs : 12, md : 20 } ]" class="testing-user-wrong-tile-row">
                    <a-col v-for="tile in tiles" :key="tile.label" :xs="12" :lg="6">
                        <div class="testing-user-wrong-tile-box">
                            <img :src="icon3d(tile.icon)" alt="" class="testing-user-wrong-tile-icon">
                            <span class="testing-user-wrong-tile-text-box">
                                <span class="testing-user-wrong-tile-label">{{ tile.label }}</span>
                                <strong class="testing-user-wrong-tile-value" :class="{ 'testing-user-wrong-tile-value-text' : 'text' in tile && tile.text }">{{ tile.value }}<small>{{ tile.unit }}</small></strong>
                            </span>
                        </div>
                    </a-col>
                </a-row>

                <div class="testing-user-wrong-filter-box">
                    <div class="testing-user-common-tab-box" role="tablist" aria-label="필기 · 실기">
                        <button
                            v-for="one in [ { key : 'written', label : '필기' }, { key : 'practical', label : '실기' } ]"
                            :key="one.key"
                            type="button"
                            role="tab"
                            :aria-selected="kind === one.key"
                            class="testing-user-common-tab-button"
                            :class="{ 'testing-user-common-tab-button-active' : kind === one.key }"
                            @click="kind = one.key as ExamKindType"
                        >
                            {{ one.label }}
                            <small class="testing-user-common-tab-count">{{ list.filter(row => row.kind === one.key && !row.resolved).length }}</small>
                        </button>
                    </div>
                    <div class="testing-user-wrong-filter-right-box">
                        <a-segmented v-model:value="status" :options="statusOptions" size="large" />
                        <div class="testing-user-wrong-search-box">
                            <a-input-search v-model:value="keyword" placeholder="문제 · 메모 찾기" size="large" allow-clear />
                        </div>
                    </div>
                </div>

                <div v-if="subjects.length" class="testing-user-wrong-subject-box">
                    <button type="button" class="testing-user-wrong-subject-chip" :class="{ 'testing-user-wrong-subject-chip-active' : !subject }" @click="subject = null">
                        전체 <small>{{ byStatus.length }}</small>
                    </button>
                    <button
                        v-for="one in subjects"
                        :key="one.name"
                        type="button"
                        class="testing-user-wrong-subject-chip"
                        :class="{ 'testing-user-wrong-subject-chip-active' : subject === one.name }"
                        @click="subject = one.name"
                    >
                        {{ one.name }} <small>{{ one.count }}</small>
                    </button>
                </div>

                <div v-if="!loaded" class="testing-user-common-loading-box"><a-spin /></div>
                <template v-else-if="filtered.length">
                    <div class="testing-user-wrong-list-box">
                        <UserWrongItem
                            v-for="row in paged"
                            :id="`wrong-${row.questionId}`"
                            :key="row.questionId"
                            :row="row"
                            :open="openId === row.questionId"
                            @toggle="openId = openId === row.questionId ? null : row.questionId"
                            @change="value => onChange(row, value)"
                            @remove="onRemove(row)"
                            @memo="value => (row.memo = value)"
                        />
                    </div>
                    <div class="testing-user-wrong-page-box">
                        <a-pagination v-model:current="page" :total="filtered.length" :page-size="PAGE" :show-size-changer="false" hide-on-single-page />
                    </div>
                </template>
                <a-empty
                    v-else
                    :description="list.length ? '조건에 맞는 문제가 없습니다.' : '아직 틀린 문제가 없습니다. 시험을 채점하면 틀린 문제가 여기에 담깁니다.'"
                    class="testing-user-common-empty-box"
                />
            </div>
        </section>
    </div>
</template>
