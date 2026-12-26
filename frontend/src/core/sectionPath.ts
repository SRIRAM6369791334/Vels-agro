/** Keep the default customer directory at the section root. */
export function sectionPath(name: string, ...parts: string[]): string {
  if (name === 'customers' && parts.length === 1 && parts[0] === 'farmers') return '/customers';
  return '/' + [name, ...parts].map(encodeURIComponent).join('/');
}
