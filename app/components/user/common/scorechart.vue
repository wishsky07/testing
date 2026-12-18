<script setup lang="ts">
/**
 * 점수 추이 그래프
 * @description
 *  - 최근 응시 점수(최대 10개)를 선 그래프로 그린다. 60점에는 합격선 점선을 긋는다
 *  - 세로 눈금은 모든 점수가 40점 이상이면 40 · 60 · 80 · 100, 40점보다 낮은 점수가 있으면 0 부터 20점 간격으로 그린다
 *  - 선 아래는 위에서 아래로 옅어지는 남색 면, 점마다 흰 동그라미, 마지막 점 위에는 남색 말풍선으로 점수를 적는다. 가로 아래에는 푼 날(MM.DD)
 *  - 감싸는 상자의 폭을 재어 그 폭에 맞춰 다시 그린다. 600px 보다 좁으면 높이 230 · 글자 11 · 날짜는 처음 · 가운데 · 끝만 보인다
 *  - 점수가 없으면 empty 글을 보인다
 * @author ky
 */

const props = defineProps<{ points : { day : string; score : number; title : string }[]; empty? : string }>();

const boxRef = ref<HTMLElement | null>(null);
const width = ref<number>(900);

let observer : ResizeObserver | null = null;

onMounted(() => {
    if (!boxRef.value) return;

    width.value = boxRef.value.clientWidth || 900;
    observer = new ResizeObserver(entries => {
        const next = Math.round(entries[0]?.contentRect.width ?? 0);
        if (next) width.value = next;
    });
    observer.observe(boxRef.value);
});

onBeforeUnmount(() => observer?.disconnect());

const narrow = computed<boolean>(() => width.value < 600);
const height = computed<number>(() => (narrow.value ? 230 : 330));
const font = computed<number>(() => (narrow.value ? 11 : 13));
const pad = computed(() => (narrow.value ? { t : 22, r : 14, b : 30, l : 30 } : { t : 30, r : 24, b : 34, l : 40 }));

const x = (i : number) : number => {
    const count = Math.max(1, props.points.length - 1);
    const span = width.value - pad.value.l - pad.value.r;

    return props.points.length === 1 ? pad.value.l + span / 2 : pad.value.l + i * span / count;
};

const floor = computed<number>(() => (props.points.some(one => one.score < 40) ? 0 : 40));

const y = (value : number) : number => pad.value.t + (100 - Math.max(floor.value, Math.min(100, value))) / (100 - floor.value) * (height.value - pad.value.t - pad.value.b);

const dots = computed(() => props.points.map((p, i) => ({ x : x(i), y : y(p.score), ...p })));

const line = computed<string>(() => dots.value.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '));

const area = computed<string>(() => {
    if (!dots.value.length) return '';

    const bottom = height.value - pad.value.b;

    return `${line.value} L${dots.value[dots.value.length - 1]!.x} ${bottom} L${dots.value[0]!.x} ${bottom} Z`;
});

const ticks = computed(() => (floor.value ? [ 40, 60, 80, 100 ] : [ 0, 20, 40, 60, 80, 100 ]).map(value => ({ value, y : y(value) })));

const showDay = (i : number) : boolean => !narrow.value || i === 0 || i === props.points.length - 1 || i === Math.floor((props.points.length - 1) / 2);

const last = computed(() => dots.value[dots.value.length - 1] ?? null);

const gradientId = `score-${useId()}`;
</script>

<template>
    <div ref="boxRef" class="testing-user-common-chart-box">
        <svg v-if="points.length" :viewBox="`0 0 ${width} ${height}`" :width="width" :height="height" class="testing-user-common-chart-svg" role="img" :aria-label="`최근 ${points.length}회 점수 추이`">
            <defs>
                <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#C9DAF5" stop-opacity=".9" />
                    <stop offset="1" stop-color="#C9DAF5" stop-opacity="0" />
                </linearGradient>
            </defs>
            <g v-for="tick in ticks" :key="tick.value">
                <line :x1="pad.l" :x2="width - pad.r" :y1="tick.y" :y2="tick.y" stroke="#E6EBF2" />
                <text :x="pad.l - 10" :y="tick.y + 4" text-anchor="end" :font-size="font" fill="#707070">{{ tick.value }}</text>
            </g>
            <line :x1="pad.l" :x2="width - pad.r" :y1="y(60)" :y2="y(60)" stroke="#0B2C66" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55" />
            <path :d="area" :fill="`url(#${gradientId})`" />
            <path :d="line" fill="none" stroke="#0B2C66" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
            <circle
                v-for="(dot, i) in dots"
                :key="i"
                :cx="dot.x"
                :cy="dot.y"
                :r="i === dots.length - 1 ? 6 : 4"
                fill="#fff"
                stroke="#0B2C66"
                :stroke-width="i === dots.length - 1 ? 3 : 2"
            >
                <title>{{ dot.day }} {{ dot.title }} {{ formatScore(dot.score) }}점</title>
            </circle>
            <template v-for="(dot, i) in dots" :key="`d${i}`">
                <text v-if="showDay(i)" :x="dot.x" :y="height - pad.b + 22" text-anchor="middle" :font-size="font" fill="#707070">{{ dot.day }}</text>
            </template>
            <g v-if="last" :transform="`translate(${Math.min(width - 64, Math.max(4, last.x - 30))},${Math.max(2, last.y - 44)})`">
                <rect width="60" height="28" rx="14" fill="#0B2C66" />
                <text x="30" y="19" text-anchor="middle" :font-size="font + 1" font-weight="700" fill="#fff">{{ formatScore(last.score) }}점</text>
            </g>
        </svg>
        <a-empty v-else :description="empty ?? '아직 다 푼 시험이 없습니다.'" class="testing-user-common-empty-box" />
    </div>
</template>
