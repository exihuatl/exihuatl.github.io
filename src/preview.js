import { createReadStream, watch } from 'node:fs'
import { createServer } from 'node:http'
import { parseArgs } from 'node:util'
import sirv from 'sirv'
import { build } from './build.js'

const { values } = parseArgs({
  options: {
    port: { type: 'string', default: process.env.PORT ?? '4321' },
    host: { type: 'string', default: '127.0.0.1' },
  },
})

build()
const serve = sirv('dist', { dev: true })
const server = createServer((request, response) => {
  serve(request, response, () => {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    createReadStream('dist/404.html').pipe(response)
  })
})
server.listen(Number(values.port), values.host, () => {
  console.log(`Preview at http://${values.host}:${server.address().port}/`)
})

let timer
for (const dir of ['content', 'public']) {
  watch(dir, { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try { build() } catch (error) { console.error(error.message) }
    }, 100)
  })
}
