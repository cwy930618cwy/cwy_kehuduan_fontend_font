export default defineAppConfig({
	entryPagePath: 'login/index',
	pages: ['login/index', 'index/index'],
	subpackages: [
		{ root: 'default', pages: ['404'] },
		{ root: 'webview', pages: ['index'] },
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
