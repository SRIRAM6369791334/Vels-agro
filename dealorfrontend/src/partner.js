import { createContext, useContext } from 'react'

export const PartnerContext = createContext(null)
export const usePartner = () => useContext(PartnerContext)

export async function partnerApi(path, method = 'GET', body) {
  const response = await fetch('/api/v1/auth/partner/' + path, {
    method, credentials: 'same-origin', cache: 'no-store',
    headers: { 'X-Requested-With': 'PartnerPortal', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000)
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || 'Unable to reach the partner service. Please retry.')
    error.status = response.status
    throw error
  }
  return result.data
}
