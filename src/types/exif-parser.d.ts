declare module 'exif-parser' {
  interface ExifResult {
    tags: Record<string, unknown>;
    getImageSize?: () => { width: number; height: number };
    hasThumbnail?: () => boolean;
  }
  interface Parser {
    enableTagNames(v: boolean): void;
    enableImageSize(v: boolean): void;
    parse(): ExifResult;
  }
  const exifParser: {
    create(buffer: ArrayBuffer): Parser;
  };
  export default exifParser;
}
