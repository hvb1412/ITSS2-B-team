export function getReportUrl(clubName: string, formUrl?: string, entryId?: string) {
  const value = formUrl?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    const googleForm = url.hostname === 'docs.google.com' && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(url.pathname)
    const shortForm = url.hostname === 'forms.gle' && /^\/[\w-]+\/?$/.test(url.pathname)
    if (url.protocol !== 'https:' || url.port || url.username || url.password || !(googleForm || shortForm)) return null
    const entry = entryId?.trim().replace(/^entry\./, '')
    if (googleForm && entry && /^\d+$/.test(entry)) {
      url.searchParams.set('usp', 'pp_url')
      url.searchParams.set(`entry.${entry}`, clubName)
    }
    return url.toString()
  } catch { return null }
}
