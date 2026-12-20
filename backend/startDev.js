const { spawn } = require('node:child_process')
const net = require('node:net')
const path = require('node:path')

const ROOT_DIR = path.resolve(__dirname, '..')
const API_PORT = Number.parseInt(process.env.PORT || '5000', 10)

function checkPortInUse(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    socket.setTimeout(600)
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('timeout', () => {
      socket.destroy()
      resolve(false)
    })
    socket.once('error', () => {
      resolve(false)
    })
    socket.connect(port, '127.0.0.1')
  })
}

async function runDev() {
  const children = []
  const alreadyListening = await checkPortInUse(API_PORT)

  if (alreadyListening) {
    console.log(`ℹ️ Backend API đã chạy sẵn trên cổng ${API_PORT}.`)
  } else {
    const apiProc = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    })
    children.push(apiProc)
  }

  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js')
  const webProc = spawn(process.execPath, [viteBin], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  })
  children.push(webProc)

  function shutdown() {
    for (const proc of children) {
      if (!proc.killed) proc.kill()
    }
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

runDev()
