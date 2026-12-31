#!/usr/bin/env node
// Local DSH NEXT desktop installer. No network download, shell or process termination.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { createHash } = require('node:crypto')
const { spawnSync } = require('node:child_process')
const { isDeepStrictEqual } = require('node:util')
const { fileURLToPath } = require('node:url')

const ID = 'dsh-yishu'
const VERSION = '0.3.0'
const FILENAME = ID + '-' + VERSION + '.tgz'
const SHA = 'c51c9e98f7b1ee681ed8f5eb45d50edfb1b39346358e6296f16dafe8e4ec5f1f'
const FILES = {
  'lib/client.js': 'bd5f1b58f42a2c3f481682ec16cfe79d1fdd19a22e6574100700215d44804edb',
  'locale/en.json': 'b2fb495862b5d1d1a210e5c444c85f209c1f2fb89e535d8b2b0c6524655e7465',
  'package.json': '8aa176579450a78d406e93326e6f5560c84441c3214346a5b89d1741c3b32962',
  'locale/zh.json': 'b2d1c7501cc90203439d1d769c7165a3e69ae38800eeb3b7e187d84ce6b5f226',
  'index.mjs': '965dc6560fead4a10731015617d00606bab74accb5db44bc6ccc98577927387a',
  'art/face.webp': 'ff1a0e2d60588efa8bed8ad70e54d3bd8a725786d548e64a6ee3dce73a71f567',
  'cordis.patch.yml': '36371be4f65daacf4c0867a468c0decf425d22b9a2a9c3f471b0bbe4f06abbe6'
}
// SHA-256 of the seven installed file hashes (lowercase hex, sorted by path).
// Preserve edited copies and unknown builds, even if their version looks old.
const PREVIOUS = {
  '0.1.0': '8b06bb1a61e94263c396a4ae7e93686ce825008278cb6cfbf5b3af17259c1138',
  '0.1.1': '66255a5759b382807d77000c35c75c80fa3efe56c4832785ed24e3dfe2a27df5',
  '0.1.2': 'edd922edf0408aeee5515a793aae0c47c0c8e0a2d0f5764e7cdd45de74016425',
  '0.2.0': '2dcf11c0d8a16d9853bfd80c256e1a7b9b72dea3de357816130e68a6bdcef220'
}
const json = f => JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
const hash = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const file = f => fs.existsSync(f) && fs.statSync(f).isFile()
const same = (l,r) => path.relative(path.resolve(l), path.resolve(r)) === ''
function requireOk(ok, text) {
  if (!ok) throw new Error(text)
}

function options(args) {
  const mode = args.shift() || '--check'
  requireOk(['--check','--verify','--install'].includes(mode), '用法：node install.cjs --check 或 --install 或 --verify')
  const opts = { mode }
  while (args.length) {
    const flag = args.shift()
    requireOk(['--home','--profile','--exe'].includes(flag) && args.length && !(flag.slice(2) in opts), '参数有误或重复。请查看 AI-INSTALL.md。')
    opts[flag.slice(2)] = args.shift()
  }
  return opts
}

function desktop(opts) {
  const env = process.env
  const win = process.platform === 'win32'
  const name = win ? 'DSH NEXT.exe' : 'DSH NEXT'
  const fallback = env.LOCALAPPDATA && win ? path.join(env.LOCALAPPDATA,'Programs','DSH NEXT',name) : ''
  const bundled = process.versions.electron && path.basename(process.execPath).toLowerCase() === name.toLowerCase()
  const exe = opts.exe || env.DSH_DESKTOP_APP_EXECUTABLE || (bundled ? process.execPath : fallback)
  requireOk(exe && path.isAbsolute(exe) && file(exe) && path.basename(exe).toLowerCase() === name.toLowerCase(),
    '找不到 DSH NEXT。请在它的内置终端运行，或用 --exe 指定已安装的 DSH NEXT 程序绝对路径。')
  const resources = process.platform === 'darwin' ? path.resolve(path.dirname(exe),'../Resources') : path.join(path.dirname(exe),'resources')
  const asar = path.join(resources,'app.asar')
  requireOk(fs.existsSync(asar), '找不到 DSH NEXT 自带的 app.asar，未调用其他包管理器。')
  return { exe, cli:path.join(asar,'lib','desktop-cli.js') }
}

function run() {
  const opts = options(process.argv.slice(2))
  const src = path.join(__dirname,FILENAME)
  requireOk(file(src) && hash(src) === SHA, '插件文件缺失或 SHA-256 不符，请重新下载完整 ZIP 并解压。')
  const env = process.env
  const home = opts.home || env.DSH_HOME || env.DSH_DESKTOP_NEXT_HOME || path.join(os.homedir(),'.dsh')
  const name = opts.profile || env.DSH_DESKTOP_DEFAULT_PROFILE || 'desktop'
  requireOk(path.isAbsolute(home) && path.resolve(home) !== path.parse(home).root, '请指定有效的 DSH 数据目录绝对路径。')
  requireOk(/^[\p{L}\p{N}_-][\p{L}\p{N}_.-]{0,99}$/u.test(name) && !name.endsWith('.'), 'Profile 名称无效。')
  const profile = path.join(home,'profiles',name)
  if (env.DSH_DESKTOP_PROFILE_DIRECTORY && !opts.home && !opts.profile) {
    requireOk(same(env.DSH_DESKTOP_PROFILE_DIRECTORY,profile),'DSH 终端和所选 Profile 不一致，请核对当前数据目录。')
  }
  console.log('异鼠桌宠 ' + VERSION + ' · 安装包校验通过')
  console.log('目标 Profile  ' + profile)
  const manifest = path.join(profile,'package.json')
  requireOk(file(manifest),'找不到已初始化的 Profile。请先正常打开 DSH NEXT，核对“桌面设置”中的数据目录和 Profile。')
  const before = json(manifest)
  const bundles = p => p.dsh?.profile?.bundles
  requireOk(Array.isArray(bundles(before)),'这个目录没有可识别的 DSH 插件列表，请核对 Profile。')
  const storage = path.join(home,'local-plugins')
  const cached = path.join(storage,FILENAME)
  const mod = path.join(profile,'node_modules',ID)
  const packageFile = path.join(mod,'package.json')
  const registered = info => typeof info.dependencies?.[ID]==='string' && info.dependencies[ID].length>0 &&
    Array.isArray(bundles(info)) && bundles(info).filter(k=>k===ID).length===1
  // pnpm may record an absolute or profile-relative file: specifier. A copy
  // installed by hand is valid too, but only when its source archive matches.
  function localArchive(info) {
    const spec = info.dependencies?.[ID]
    if (typeof spec!=='string' || !spec.startsWith('file:')) return
    const target = spec.startsWith('file://') ? fileURLToPath(spec) : path.resolve(profile,spec.slice(5))
    if (!/^[\\/]{2}/.test(target) && path.extname(target).toLowerCase()==='.tgz') return target
  }
  function installed(info) {
    if (!registered(info)) return false
    const target = localArchive(info)
    if (!target || !file(target) || fs.statSync(target).size!==fs.statSync(src).size || hash(target)!==SHA) return false
    return Object.entries(FILES).every(([name,digest]) => {
      const f=path.join(mod,name)
      return file(f) && hash(f)===digest
    })
  }
  if (installed(before)) {
    console.log('VERIFIED  ' + ID + '@' + VERSION + ' 已登记，7 个文件全部一致，无需重复安装。')
    return
  }
  if (before.dependencies?.[ID] && !bundles(before).includes(ID))
    throw new Error('该 Profile 仍有异鼠依赖，但插件未登记或已禁用。已保留原状，请在 DSH 插件页核实。')
  requireOk(opts.mode!=='--verify','尚未通过验证。请检查 Profile、安装包路径、版本及文件是否完整。')
  if (file(packageFile)) {
    const old = json(packageFile)
    requireOk(registered(before),'旧插件登记不完整或重复，请先在 DSH 插件页核实状态。')
    requireOk(old.name===ID && Object.hasOwn(PREVIOUS,old.version),
      '现有版本未知、较新，或安装包路径与插件文件不一致。已保留原状，不自动覆盖或降级。')
    const fingerprint = createHash('sha256')
    for (const name of Object.keys(FILES).sort()) fingerprint.update(hash(path.join(mod,name)))
    requireOk(fingerprint.digest('hex')===PREVIOUS[old.version],
      '旧插件文件与已知发行版不同，已保留原状。请先核实来源和本地修改。')
    console.log('升级自 ' + old.version)
  } else {
    requireOk(!before.dependencies?.[ID] && !bundles(before).includes(ID),'检测到不完整的旧安装，请先在 DSH 插件页核实状态。')
  }
  if (fs.existsSync(cached)) requireOk(file(cached) && hash(cached)===SHA,'本地已有同名但内容不同的安装包，未覆盖。')
  const {exe,cli} = desktop(opts)
  if (opts.mode==='--check') {
    console.log('READY  检查通过。尚未写入，安装请用 --install。')
    return
  }
  fs.mkdirSync(storage,{recursive:true})
  const backup = fs.mkdtempSync(path.join(storage,'yishu-backup-'))
  console.log('本地备份  ' + backup)
  const lock = path.join(profile,'pnpm-lock.yaml')
  const lockHash = file(lock) ? hash(lock) : undefined
  for (const f of ['package.json','pnpm-lock.yaml']) {
    const old = path.join(profile,f)
    if (file(old)) fs.copyFileSync(old,path.join(backup,f),fs.constants.COPYFILE_EXCL)
  }
  if (!fs.existsSync(cached)) fs.copyFileSync(src,cached,fs.constants.COPYFILE_EXCL)
  requireOk(hash(cached)===SHA,'本地副本校验失败，停止安装。')
  requireOk(isDeepStrictEqual(before,json(manifest)) && lockHash===(file(lock) ? hash(lock) : undefined),
    '另一个进程正在修改插件列表或锁文件，请稍后重试。')
  const child = spawnSync(exe, ['--expose-internals',cli,'plugin','--profile',name,'add',cached,'--offline','--ignore-scripts'],{
    cwd:profile, windowsHide:true, timeout:180000, encoding:'utf8', maxBuffer:4*1024*1024,
    env:{...env, ELECTRON_RUN_AS_NODE:'1', DSH_HOME:home, DSH_DESKTOP_DEFAULT_PROFILE:name,
      DSH_DESKTOP_NEXT_HOME:home, DSH_DESKTOP_PROFILE_DIRECTORY:profile,
      npm_config_offline:'true', npm_config_ignore_scripts:'true', NO_UPDATE_NOTIFIER:'1', DO_NOT_TRACK:'1', DSH_TELEMETRY_MODE:'DISABLED'}
  })
  if(child.status!==0) {
    const output = (child.stderr || '') + '\n' + (child.stdout || '')
    const incompatible = output.match(/Plugin dsh-yishu@[\d.]+ is incompatible with dsh ([\w.+-]+)/)
    if (incompatible) throw new Error('当前 DSH 内核 '+incompatible[1]+' 不兼容此插件，请使用匹配的发行版。已保留备份。')
    const code = output.match(/\b(?:ERR_PNPM_[A-Z_]+|EACCES|EPERM|EBUSY|ENOENT|ENOSPC)\b/)?.[0] || child.error?.code || child.status
    throw new Error('DSH 离线安装未完成（'+code+'）。保留了本地备份。请检查是否有其他插件操作、目录占用或缺失的离线依赖，再用 --verify 核实。')
  }
  const after = json(manifest)
  requireOk(installed(after) && same(localArchive(after),cached),
    'DSH 已返回，但文件、安装包路径或插件登记未通过验证，请先保留备份。')
  const otherDeps = p => Object.fromEntries(Object.entries(p.dependencies || {}).filter(([k])=>k!==ID))
  const otherBundles = p => bundles(p).filter(k=>k!==ID)
  requireOk(isDeepStrictEqual(otherDeps(before),otherDeps(after)) && isDeepStrictEqual(otherBundles(before),otherBundles(after)),
    '检测到其他插件登记变化。不要自动还原整个 Profile，请先核对备份。')
  console.log('VERIFIED  ' + ID + '@' + VERSION + ' 登记及 7 个文件校验通过，其他插件登记不变。')
  console.log('任务结束后正常重启 DSH NEXT，在对话输入框上方找异鼠。')
}

try { run() } catch (e) {
  console.error('异鼠桌宠  ' + e.message)
  process.exitCode=1
}
