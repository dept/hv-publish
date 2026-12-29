const ENDPOINT = 'https://dept.dev/api/deploy'

/**
 * Create (POST) or update (PATCH) a deploy on dept.dev.
 * Throws if dept.dev doesn't confirm it, so that the pipeline can fail.
 */
export async function sendToHvify(method: 'POST' | 'PATCH', token: string | undefined, data: object): Promise<any> {
   let response: Response
   try {
      response = await fetch(ENDPOINT, {
         method,
         headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
         },
         body: JSON.stringify(data),
      })
   } catch (error: any) {
      throw new Error(`Could not reach dept.dev: ${error.cause?.message || error.message}`)
   }

   // Errors from the server in front of dept.dev may not be JSON
   const result = await response.json().catch(() => null)

   // dept.dev used to answer 200 for rejected deploys, so check `success` too
   if (!response.ok || !result?.success) {
      throw new Error(`dept.dev rejected the deploy (${response.status}): ${result?.error || 'unexpected answer'}`)
   }
   return result
}
