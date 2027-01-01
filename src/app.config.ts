export default defineAppConfig({
	entryPagePath: process.env.TARO_ENV === 'h5' ? 'index/index' : 'login/index',
	pages: ['login/index', 'index/index', 'chat/index'],
	subpackages: [
		{ root: 'default', pages: ['404'] },
		{ root: 'football', pages: ['match', 'player'] },
	],
	window: {
		navigationStyle: 'custom',
		backgroundColor: '#ffffff',
	},
	animation: {
		duration: 196,
		delay: 50,
	},
})
