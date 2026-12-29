/**
 * Hide the credentials in URLs like `https://user:password@domain.com`,
 * so they don't end up in pipeline logs.
 */
export function hideCredentials(text: string): string {
   return text.replace(/(https?:\/\/)[^\s\/]+@/gi, '$1[hidden]@')
}
