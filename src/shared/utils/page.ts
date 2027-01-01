import Taro from '@tarojs/taro'

class Pages {
	getRoutes() {
		return {
			home: 'index/index',
			auth: 'login/index',
			match: 'football/match',
			player: 'football/player',
			chat: 'chat/index',
		}
	}

	getCurRoute() {
		const pages = Taro.getCurrentPages()
		return pages[pages.length - 1]?.route?.replace(/^\//, '') || ''
	}
}

export default new Pages()
