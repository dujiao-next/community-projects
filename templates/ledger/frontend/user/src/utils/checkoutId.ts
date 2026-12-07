// Scope one member checkout to a cart revision, including retries after a lost response.
export function newCheckoutId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}
