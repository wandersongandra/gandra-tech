// Proxy local para testar a CSP de produção em HTTPS, inclusive no WebKit.
const fs = require('node:fs')
const http = require('node:http')
const https = require('node:https')
const server = https.createServer({
  key: fs.readFileSync(process.env.QA_TLS_KEY),
  cert: fs.readFileSync(process.env.QA_TLS_CERT),
}, (request, response) => {
  const upstream = http.request({
    hostname: '127.0.0.1',
    port: Number(process.env.QA_HTTP_PORT || 4173),
    path: request.url,
    method: request.method,
    headers: request.headers,
  }, result => {
    response.writeHead(result.statusCode, result.headers)
    result.pipe(response)
  })
  upstream.on('error', () => {
    if (!response.headersSent) response.writeHead(502)
    response.end()
  })
  request.pipe(upstream)
})
server.listen(Number(process.env.QA_TLS_PORT || 8443), '127.0.0.1')
