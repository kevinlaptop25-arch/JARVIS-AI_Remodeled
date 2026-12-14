// index.html names the bridge's default address in its Content-Security-Policy.
// This points those entries at wherever VITE_BRIDGE_URL says the bridge really is,
// so moving the port does not leave the page blocking its own bridge.
const LOCAL = ['localhost', '127.0.0.1']

export function retargetBridge(html, bridgeUrl) {
  if (!bridgeUrl?.trim()) return html
  const { protocol, hostname, host, port } = new URL(bridgeUrl.trim())
  const scheme = protocol === 'wss:' || protocol === 'https:' ? 'https' : 'http'
  return html.replace(/http:\/\/(localhost|127\.0\.0\.1):8787/g, (_, name) =>
    LOCAL.includes(hostname)
      ? `${scheme}://${name}${port ? `:${port}` : ''}`
      : `${scheme}://${host}`,
  )
}
