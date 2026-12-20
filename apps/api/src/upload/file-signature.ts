export type FileKind = 'audio' | 'image';

const ascii = (buf: Buffer, start: number, end: number) => buf.toString('latin1', start, end);

export function detectKind(buf: Buffer): FileKind | null{
    if (buf.length < 12)  return null;
 

    //co the mo rong them cac file 
    //Anh
    if (buf[0] === 0x89 && ascii(buf, 1, 4) === 'PNG') return 'image';
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image'; // JPEG
    if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 12) === 'WEBP') return 'image';

    //Am thanh
    if (ascii(buf, 0, 3) === 'ID3') return 'audio'; // MP3 có thẻ ID3
    if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'audio'; // MP3 (frame sync)
    if (ascii(buf, 0, 4) === 'OggS') return 'audio';
    if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 12) === 'WAVE') return 'audio';
    if (ascii(buf, 4, 8) === 'ftyp' && ascii(buf, 8, 12) === 'M4A ') return 'audio';

    return null;
}