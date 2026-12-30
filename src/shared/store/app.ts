import { observable } from 'mobx'

import userService, { UserLoginDTO, UserLoginVO } from '@/services/root/user.service'

// 旧的 /me 响应不能覆盖正在进行的登录、退出或更新的查询。
let revision = 0

const app = observable({
	user: null as UserLoginVO | null,
	checking: true,
	saving: false,
	failed: false,

	async refresh() {
		if (this.saving) {
			return
		}
		const id = ++revision
		this.checking = true
		this.failed = false
		try {
			const user = await userService.getCurrentUser()
			if (id === revision) {
				this.user = user
				return user
			}
		} catch {
			if (id === revision) {
				this.user = null
				this.failed = true
			}
		} finally {
			if (id === revision) {
				this.checking = false
			}
		}
	},

	async login(data: UserLoginDTO) {
		revision++
		this.saving = true
		this.failed = false
		try {
			this.user = await userService.login(data)
		} finally {
			this.saving = false
		}
	},

	async logout() {
		revision++
		this.saving = true
		try {
			await userService.logout()
			this.user = null
		} finally {
			this.saving = false
		}
	},
})

export default app
