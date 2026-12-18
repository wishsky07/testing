/**
 * 문제 그림 보기
 * @description
 *  - 문제 · 보기 HTML 의 그림이 부른다. 로그인한 사람만 볼 수 있다
 *  - 주소 뒤의 경로(회차 폴더/파일 이름 · upload/파일 이름)로 exam_images 표에서 꺼내 그대로 보낸다. 없으면 404
 *  - 그림은 바뀌지 않으므로 브라우저가 하루 동안 다시 받지 않게 한다(이 사람의 브라우저에만)
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireUser(event);

    const path = String(getRouterParam(event, 'path') ?? '');

    if (!/^[\w./-]{1,200}$/.test(path) || path.includes('..')) throw createError({ statusCode : 404, message : '없는 그림입니다.' });

    const image = await setStore.findImage(path);

    if (!image) throw createError({ statusCode : 404, message : '없는 그림입니다.' });

    setHeader(event, 'Content-Type', image.mime);
    setHeader(event, 'Cache-Control', 'private, max-age=86400');
    setHeader(event, 'X-Content-Type-Options', 'nosniff');

    return image.bytes;
});
