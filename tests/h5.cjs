// 运行已构建的 H5，资源只读本地文件，所有接口由内存模拟。
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom')
const fs = require('fs')
const assert = require('node:assert/strict')
const url = 'http://frontend.test/'
const prefix = (process.env.TARO_APP_API || '/prod-api') + '/user/user/'
const queue = []
const matchesPath = prefix.replace('/user/user/', '/user/football/matches')
const fixture = {
	id: 13,
	season: '1930 年世界杯',
	stage: '小组赛',
	matchDate: '1930-07-13',
	homeName: '法国',
	awayName: '墨西哥',
	homeTeamId: 3,
	awayTeamId: 4,
	homeScore: 4,
	awayScore: 1,
}
const scorer = {
	playerId: 23,
	teamId: 3,
	starter: true,
	name: '吕西安·洛朗',
	avatar: '/football/players/23/avatar-v1.jpg',
}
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
			if (path.startsWith(matchesPath)) {
				assert.equal(options.method, 'GET')
				const query = new URL(input, url).searchParams
				const found = query.get('year') === '1930' && query.get('competition') === '世界杯'
				const responses = {
					[matchesPath]: { total: found ? 1 : 0, records: found ? [fixture] : [] },
					[matchesPath + '/13']: {
						...fixture,
						lineup: [scorer, { ...scorer, playerId: 24, name: '替补球员', starter: false }],
						homeFormation: {
							code: '4-4-2',
							source: 'default',
							rows: [[null], Array(4).fill(null), [23, null, null, null], [null, null]],
						},
						awayFormation: {
							code: '4-4-2',
							source: 'default',
							rows: [[null], Array(4).fill(null), Array(4).fill(null), [null, null]],
						},
					},
					[matchesPath + '/13/players/23']: {
						...scorer,
						avatar: 'https://img.example.com/football/players/23/avatar-v1.jpg',
						matchDate: fixture.matchDate,
						bio: '世界杯首球',
					},
				}
				assert.ok(responses[path])
				return new Response(JSON.stringify({ code: 1, data: responses[path] }), {
					status: 200,
					headers: { 'Content-Type': 'application/json' },
				})
			}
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
	await wait('.match-card')
	assert.equal(w.location.pathname, '/index/index')
	assert.match($('.score-number').textContent, /4\s*–\s*1/)
	await click('.competition:nth-child(2)')
	await wait('.empty-mark')
	await click('.competition:first-child')
	await click('.match-card')
	await wait('.pitch-player')
	assert.equal(page.querySelectorAll('.pitch-player').length, 1)
	assert.equal($('.pitch-source').textContent, '示意阵型')
	assert.equal($('.pitch-code').textContent, '4-4-2')
	assert.equal($('.pitch-missing').textContent, '首发名单待补充')
	await click('.lineup-tab:last-child')
	const photo = await wait('.roster-row .avatar-photo')
	assert.equal(page.querySelectorAll('.roster-row').length, 2)
	assert.equal(photo.getAttribute('src'), (process.env.TARO_APP_API || '/prod-api') + scorer.avatar)
	await click('.lineup-tab:first-child')
	await click('.pitch-player .player-avatar')
	await wait('.player-bio')
	const portrait = await wait('.player-header .avatar-photo')
	assert.equal(portrait.getAttribute('src'), 'https://img.example.com' + scorer.avatar)
	assert.equal($('.player-bio').textContent, '世界杯首球')
	assert.equal(w.location.search, '?matchId=13&playerId=23')
	await click('.football-player-page .nav-header-content-left-icon:last-child')
	await wait('.index-login')
	await click('.index-login')
	await wait('#password input')
	await sleep(260)
	assert.equal(w.location.pathname, '/login/index')
	assert.equal($('#password input').type, 'password')
	assert.ok(
		queue.length > 0 && queue.every(item => item.path === prefix + 'me' && item.method === 'GET'),
	)
	queue.splice(0, queue.length - 1)
	console.log('PASS 手机首页、赛事切换、比赛详情、球员和返回首页')
	await click('.login-submit')
	await click('.login-switch')
	assert.equal($('.login-submit').textContent, '注册')
	await fill('#password', ' test ')
	await fill('#username', 'x'.repeat(65))
	await click('.login-submit')
	assert.equal(queue.length, 1)
	console.log('PASS 输入校验')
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
