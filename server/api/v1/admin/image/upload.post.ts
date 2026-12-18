import { randomUUID } from 'node:crypto';

/**
 * 문제 그림 올리기
 * @description
 *  - 문항 등록 · 수정 창의 그림 넣기가 부른다. 관리자만
 *  - 파일 하나(file)를 받아 exam_images 표에 upload/<새 이름> 으로 넣고, 문제 HTML 에 넣을 주소(src — {{img}}/upload/…)와 미리 보기 주소(url)를 돌려준다
 *  - png · jpg · gif · webp 만, 2MB 까지 받는다. 파일 내용의 앞부분으로 종류를 다시 확인한다
 * @author ky
 */

const MAX_SIZE = 2 * 1024 * 1024;

const sniff = (bytes : Buffer) : { mime : string; ext : string } | null => {
    if (bytes.subarray(0, 8).equals(Buffer.from([ 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a ]))) return { mime : 'image/png', ext : 'png' };
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime : 'image/jpeg', ext : 'jpg' };
    if (bytes.subarray(0, 4).toString('ascii') === 'GIF8') return { mime : 'image/gif', ext : 'gif' };
    if (bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') return { mime : 'image/webp', ext : 'webp' };

    return null;
};

export default defineEventHandler(async event => {
    await requireAdmin(event);

    const parts = await readMultipartFormData(event);
    const file = parts?.find(part => part.name === 'file');

    if (!file?.data?.length) throw fail('올릴 그림이 없습니다.');
    if (file.data.length > MAX_SIZE) throw fail('그림은 2MB 까지 올릴 수 있습니다.');

    const kind = sniff(file.data);

    if (!kind) throw fail('png · jpg · gif · webp 그림만 올릴 수 있습니다.');

    const path = `upload/${randomUUID()}.${kind.ext}`;

    await setStore.saveImage(path, kind.mime, file.data);

    return { path, src : `{{img}}/${path}`, url : `${IMAGE_BASE}/${path}` };
});
