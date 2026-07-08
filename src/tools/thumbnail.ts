import exifParser from 'exif-parser';

export function extractThumbnail(buffer: ArrayBuffer): string | null {
  try {
    const parser = exifParser.create(buffer);
    const result = parser.parse() as any;
    
    let hasThumb = false;
    if (typeof result.hasThumbnail === 'function') {
      hasThumb = result.hasThumbnail('image/jpeg');
    } else if (typeof result.hasThumbnail === 'boolean') {
      hasThumb = result.hasThumbnail;
    } else if (result.thumbnail) {
      hasThumb = true;
    }
    
    if (!hasThumb) return null;
    
    const thumbBuffer = typeof result.getThumbnailBuffer === 'function' 
      ? result.getThumbnailBuffer() 
      : result.thumbnail;
      
    if (!thumbBuffer) return null;
    
    const blob = new Blob([thumbBuffer], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
