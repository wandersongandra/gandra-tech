export function parseHstsPolicy(value) {
  const directives = value.split(';').map((directive) => directive.trim().toLowerCase())
  const maxAge = directives.map((directive) => directive.match(/^max-age\s*=\s*(\d+)$/)).find(Boolean)
  return {
    maxAge: Number(maxAge?.[1] || 0),
    includeSubDomains: directives.includes('includesubdomains'),
    preload: directives.includes('preload'),
  }
}
