// Images live in /public/media. A single-file build can supply window.__LM_MEDIA__
// (path -> data URI) so the same code runs with no server; otherwise paths pass through.
const table = typeof window !== 'undefined' ? window.__LM_MEDIA__ : undefined;

// Safari (incl. iPhone/iPad) and some embedded viewers won't play video from a data: URI,
// so embedded videos are turned into in-memory blob: URLs once, on first use.
const blobUrls = new Map();
function videoBlobUrl(path, dataUri) {
  if (!blobUrls.has(path)) {
    try {
      const comma = dataUri.indexOf(',');
      const type = dataUri.slice(5, dataUri.indexOf(';'));
      const bin = atob(dataUri.slice(comma + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      blobUrls.set(path, URL.createObjectURL(new Blob([bytes], { type })));
    } catch {
      blobUrls.set(path, dataUri);
    }
  }
  return blobUrls.get(path);
}

export const media = (src) => {
  const embedded = table && table[src];
  if (!embedded) return src;
  return embedded.startsWith('data:video/') ? videoBlobUrl(src, embedded) : embedded;
};

export const withMedia = (html) =>
  table ? html.replace(/\/media\/[\w.]+/g, (m) => table[m] || m) : html;
