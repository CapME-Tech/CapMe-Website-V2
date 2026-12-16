import DOMPurify from 'dompurify';

// Reports, notifications and other server-provided rich text are untrusted HTML.
export function sanitizeHtml(value) {
  if (typeof window === 'undefined') return '';
  return DOMPurify.sanitize(String(value ?? ''), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'iframe', 'object', 'embed', 'form'],
    RETURN_TRUSTED_TYPE: false,
  });
}
