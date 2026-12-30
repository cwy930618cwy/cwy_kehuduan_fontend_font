// 运行已构建的 H5，资源只读本地文件，所有接口由内存模拟。
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom')
const fs = require('fs')
const assert = require('node:assert/strict')
const url = 'http://frontend.test/'
const prefix = (process.env.TARO_APP_API || '/prod-api') + '/user/user/'
const queue = []
const logs = new VirtualConsole()
logs.on('jsdomError', e => {
	console.error('jsdom', e.message, e.detail?.stack?.slice(0, 450))
	process.exitCode = 1
})
logs.on('error', e => {
	console.error(String(e).slice(0, 150))
	process.exitCode = 1
})
class Local extends ResourceLoader {
	fetch(address) {
		const uri = new URL(address)
		if (uri.origin !== 'http://frontend.test') throw new Error('no external resources')
		const path = './dist/h5' + uri.pathname
		return fs.existsSync(path) ? Promise.resolve(fs.readFileSync(path)) : null
	}
}
let signedIn = false,
	username = 'test',
	failMe = false,
	rejectLogout = false,
	denyRegister = false
const dom = new JSDOM(fs.readFileSync('dist/h5/index.html', 'utf8'), {
	url,
	virtualConsole: logs,
	runScripts: 'dangerously',
	resources: new Local(),
	pretendToBeVisual: true,
	beforeParse(w) {
		w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} })
		w.scrollTo = () => {}
		w.scroll = () => {}
		w.HTMLElement.prototype.scrollIntoView = () => {}
		w.HTMLElement.prototype.scrollTo = () => {}
		w.fetch = async (input, options) => {
			const path = new URL(input, url).pathname
			const body = options.body ? JSON.parse(options.body) : {}
			queue.push({ path, method: options.method, body })
			const headers = new Headers(options.headers)
			assert.equal(headers.has('interceptor-custom-header'), false)
			assert.ok(path.startsWith(prefix))
			assert.equal(headers.has('Cookie'), false)
			assert.equal(options.credentials, 'same-origin')
			const ok = { code: 1, data: { username, id: 1, createTime: '2026' } }
			const action = path.split('/').pop()
			if (action === 'me' && failMe) throw Error('offline')
			if (action === 'logout' && !rejectLogout) signedIn = false
			if (action === 'login' && body.password === ' test ') signedIn = true
			const result =
				action === 'register' && denyRegister
					? { code: 0, msg: '账号已存在' }
					: action === 'logout' && rejectLogout
						? { code: 0, msg: '退出失败' }
						: action === 'register' || action === 'logout'
							? { code: 1, data: null }
							: signedIn
								? ok
								: { code: 0, msg: action === 'me' ? '请先登录' : '账号或密码错误', data: null }
			return new Response(JSON.stringify(result), {
				status: 200,
				headers: { 'Content-Type': 'application/json' },
			})
		}
		w.Headers = Headers
		w.Response = Response
		w.Request = Request
	},
})
const w = dom.window
const page = w.document
const $ = q => page.querySelector(q)
const sleep = ms => new Promise(r => setTimeout(r, ms))
async function wait(q) {
	for (let i = 0; i < 90; i++) {
		if ($(q)) return $(q)
		await sleep(40)
	}
	throw new Error('missing ' + q)
}
;(async () => {
	const click = async selector => {
		;(await wait(selector)).click()
		await sleep(140)
	}
	const fill = async (selector, value) => {
		const input = await wait(selector + ' input')
		input.value = value
		input.dispatchEvent(new w.Event('input', { bubbles: true }))
		await sleep(90)
	}
	const resume = async () => {
		page.dispatchEvent(new w.Event('visibilitychange'))
		await sleep(220)
	}
	await wait('#password input')
	await sleep(260)
	assert.equal(w.location.pathname, '/login/index')
	assert.equal($('#password input').type, 'password')
	assert.deepEqual(queue, [{ path: prefix + 'me', method: 'GET', body: {} }])
	await click('.login-submit')
	await click('.login-switch')
	assert.equal($('.login-submit').textContent, '注册')
	await fill('#username', '  test  ')
	await fill('#password', ' test ')
	await click('.login-submit')
	assert.equal(queue.length, 1)
	await click('.nut-checkbox')
	await fill('#username', 'x'.repeat(65))
	await click('.login-submit')
	assert.equal(queue.length, 1)
	console.log('PASS 输入校验与隐私勾选')
	await fill('#username', '  test  ')
	denyRegister = true
	await click('.login-submit')
	assert.equal($('.login-submit').textContent, '注册')
	assert.match(page.body.textContent, /账号已存在/)
	denyRegister = false
	await click('.login-submit')
	assert.deepEqual(queue[2], {
		path: prefix + 'register',
		method: 'POST',
		body: { username: 'test', password: ' test ' },
	})
	assert.equal($('.login-submit').textContent, '登录')
	assert.equal($('#password input').value, '')
	assert.equal($('#username input').value, 'test')
	console.log('PASS 重名、注册、保留账号与清空密码')
	await fill('#password', 'wrong')
	await click('.login-submit')
	assert.match(page.body.textContent, /账号或密码错误/)
	assert.equal(w.location.pathname, '/login/index')
	assert.equal(queue[3].path, prefix + 'login')
	console.log('PASS 登录拒绝')
	await fill('#password', ' test ')
	await click('.login-submit')
	await wait('.index-logout')
	assert.equal($('.index-title').textContent, '你好，test')
	assert.equal($('.index-detail').textContent, '用户编号 1')
	assert.equal(w.location.pathname, '/index/index')
	assert.equal(queue.at(-1).path, prefix + 'me')
	username = 'renamed'
	await resume()
	assert.equal($('.index-title').textContent, '你好，renamed')
	console.log('PASS 登录、主页、切回后同步后台改名')
	failMe = true
	await resume()
	assert.match($('.index-content').textContent, /重新加载/)
	failMe = false
	await click('.index-content .nut-button')
	await wait('.index-logout')
	console.log('PASS 断网后可重试')
	rejectLogout = true
	await click('.index-logout')
	assert.equal($('.index-title').textContent, '你好，renamed')
	rejectLogout = false
	await click('.index-logout')
	await wait('.login-submit')
	assert.ok(queue.some(r => r.path === prefix + 'logout' && r.method === 'POST'))
	assert.equal(w.location.pathname, '/login/index')
	console.log('PASS 退出失败留在主界面，成功返回登录')
	signedIn = true
	await resume()
	await wait('.index-logout')
	signedIn = false
	await resume()
	await wait('.login-submit')
	assert.equal(w.location.pathname, '/login/index')
	console.log('PASS 会话恢复与过期')
})()
	.catch(error => {
		console.error(error)
		console.error(
			'requests',
			queue.map(r => r.path),
			'path',
			w.location.pathname,
		)
		process.exitCode = 1
	})
	.finally(() => dom.window.close())
