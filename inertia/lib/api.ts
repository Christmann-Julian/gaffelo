
export async function post<T>(url: string, body: Record<string, unknown> = {}): Promise<T> {
  const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? ''
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'x-xsrf-token': decodeURIComponent(token),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) throw new Error(`${url} answered ${response.status}`)

  return (await response.json()) as T
}
