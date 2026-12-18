/**
 * 3D 아이콘 그림
 * @description
 *  - assets/image/user/pc/common/ 의 남색 3D 아이콘(책 · 답안지 · 초시계 · 노트 · 그래프 · 메달 · 과녁 · 달력 · 종 · 노트북 · 카드 · 배지 · 전구)을 이름으로 꺼낸다
 *  - 빌드할 때 한 번에 모아 두므로 화면에서는 icon3d('books') 처럼 부르면 된다. 없는 이름이면 빈 글
 * @author ky
 */

const FILES = import.meta.glob<string>('../assets/image/user/pc/common/*.webp', { eager : true, import : 'default' });

const MAP : Record<string, string> = Object.fromEntries(
    Object.entries(FILES).map(([ path, url ]) => [ path.split('/').pop()!.replace('.webp', ''), url ]),
);

export const icon3d = (name : string) : string => MAP[name] ?? '';
