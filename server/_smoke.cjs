/**
 * Phase 4 — live HTTP smoke harness (CommonJS so it does not participate in
 * the ESM server module graph). Spawns `node src/index.js`, waits for the
 * "Server running" banner, then probes the health + public-settings + protected
 * (expect 401) + registration endpoints and prints `{ url, status, ok, body? }`.
 * No PowerShell subshells / Get-Content -Tail: keeps to console.log + fetch.
 */
'use strict'
const { spawn } = require('child_process')
const path = require('path')

const ROOT = path.resolve(__dirname)
const BASE = 'http://localhost:5000/api'

const child = spawn('node', ['src/index.js'], {
  cwd: ROOT,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: process.env,
})

const stdout = []
const stderr = []
child.stdout.on('data', (d) => stdout.push(d.toString()))
child.stderr.on('data', (d) => stderr.push(d.toString()))

function waitForServer(timeout = 6000) {
  return new Promise((resolve) => {
    const start = Date.now()
    const iv = setInterval(() => {
      const log = stdout.join('') + stderr.join('')
      if (log.includes('Server running')) {
        clearInterval(iv)
        resolve(true)
        return
      }
      if (Date.now() - start > timeout) {
        clearInterval(iv)
        resolve(false)
      }
    }, 200)
  })
}

async function probe(url, opts = {}) {
  try {
    const res = await fetch(url, {
      method: opts.method || 'GET',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
    })
    const text = await res.text()
    return { url, status: res.status, ok: res.ok, body: text.slice(0, 220) }
  } catch (error) {
    return { url, error: error.message }
  }
}

;(async () => {
  const up = await waitForServer(6000)
  const results = []

  if (!up) {
    results.push({
      fatal: 'server did not start within 6s',
      stderr: stderr.join('').slice(-600),
    })
  } else {
    // Public / unauthenticated
    results.push(await probe(`${BASE}/health`))
    results.push(await probe(`${BASE}/settings`))

    // Protected routes WITHOUT a token -> expect 401 (auth + role isolation)
    results.push(await probe(`${BASE}/orders`))
    results.push(await probe(`${BASE}/admin/notifications/unread-count`))
    results.push(await probe(`${BASE}/admin/notifications/mark-all-read`, { method: 'PUT', body: {} }))

    // Registration triggers the welcome + new_registration notifications
    const ts = Date.now()
    results.push(
      await probe(`${BASE}/auth/register`, {
        method: 'POST',
        body: {
          name: 'Phase4 QA',
          email: `phase4-smoke-${ts}@example.com`,
          phone: '+917396699300',
          password: 'SmokeTest#1',
        },
      }),
    )
  }

  console.log('=== SMOKE RESULTS ===')
  console.log(JSON.stringify(results, null, 2))

  child.kill('SIGTERM')
  try {
    await new Promise((r) => child.on('exit', r))
  } catch {
    /* best-effort */
  }
  process.exit(0)
})()
