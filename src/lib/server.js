const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || ''
export async function submitJob(tool, file) {
  const response = await fetch(`${API_ORIGIN}/api/jobs`, { method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Tool': tool }, body: file })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || `Job failed (${response.status})`)
  return body
}
export async function getJob(id, token) {
  const response = await fetch(`${API_ORIGIN}/api/jobs/${encodeURIComponent(id)}`, { headers: { 'X-Job-Token': token } })
  if (!response.ok) throw new Error(`Could not read job (${response.status})`)
  return response.json()
}
export function jobResultUrl(id) { return `${API_ORIGIN}/api/jobs/${encodeURIComponent(id)}/result` }
