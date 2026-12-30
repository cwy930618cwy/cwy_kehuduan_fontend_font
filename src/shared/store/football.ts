import { observable } from 'mobx'

import footballService, { Fixture } from '@/services/root/football.service'

// 快速切换年份时，迟到的响应不能覆盖当前选择。
let revision = 0

const football = observable({
	year: 1930,
	competition: '世界杯',
	records: [] as Fixture[],
	page: 0,
	total: 0,
	loading: false,
	error: '',

	async load(year: number, competition: string, more = false) {
		if (more && (this.loading || this.records.length >= this.total)) {
			return
		}
		const id = ++revision
		const page = more ? this.page + 1 : 1
		this.year = year
		this.competition = competition
		this.loading = true
		this.error = ''
		if (!more) {
			this.records = []
			this.total = 0
			this.page = 0
		}
		try {
			const data = await footballService.getMatches({ year, competition, page })
			if (id !== revision) {
				return
			}
			this.records = more ? this.records.concat(data.records) : data.records
			this.page = page
			this.total = data.total
		} catch (error) {
			if (id === revision) {
				this.error = error instanceof Error ? error.message : '比赛加载失败'
			}
		} finally {
			if (id === revision) {
				this.loading = false
			}
		}
	},
})

export default football
