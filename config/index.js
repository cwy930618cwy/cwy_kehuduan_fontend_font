const path = require('path')
const plugins = require('./plugins')

const isH5 = process.env.TARO_ENV === 'h5'
const apiPrefix = process.env.TARO_APP_API || '/dev-api'
const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8081'

const config = {
	projectName: 'cwy-client',
	designWidth(input) {
		// nutui 组件库特殊处理
		if (input?.file && input.file.replace(/\\+/g, '/').indexOf('@nutui/nutui-react-taro') > -1) {
			return 375
		}
		return 750
	},
	deviceRatio: {
		375: 2 / 1,
		640: 2.34 / 2,
		750: 1,
		828: 1.81 / 2,
	},
	sourceRoot: 'src',
	outputRoot: isH5 ? 'dist/h5' : 'dist/weapp',
	// 解析alias路径
	alias: {
		'@': path.resolve(__dirname, '..', 'src/shared'),
	},
	plugins,
	sass: {
		data: `@import "@nutui/nutui-react-taro/dist/styles/variables.scss";`,
	},
	defineConstants: { TARO_API_BASE: JSON.stringify(isH5 ? apiPrefix : backend) },
	copy: {
		patterns: [],
		options: {},
	},
	compiler: {
		type: 'webpack5',
		prebundle: {
			// 锁定的 Webpack 5.75 不接受 Taro 预编译传入的 asyncFunction 配置。
			enable: false,
		},
	},
	framework: 'react',
	mini: {
		postcss: {
			pxtransform: {
				enable: true,
				config: {},
			},
			url: {
				enable: true,
				config: {
					limit: 1024, // 设定转换尺寸上限
				},
			},
			cssModules: {
				enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
				config: {
					namingPattern: 'module', // 转换模式，取值为 global/module
					generateScopedName: '[name]__[local]___[hash:base64:5]',
				},
			},
		},
	},
	h5: {
		publicPath: '/',
		staticDirectory: 'static',
		router: {
			mode: 'browser', // 使用history模式
			basename: '',
		},
		postcss: {
			autoprefixer: {
				enable: true,
				config: {},
			},
			cssModules: {
				enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
				config: {
					namingPattern: 'module', // 转换模式，取值为 global/module
					generateScopedName: '[name]__[local]___[hash:base64:5]',
				},
			},
		},
	},
}

module.exports = function (merge) {
	// 如果是本地调试 则合并开发变量
	if (process.env.NODE_ENV === 'development') {
		return merge({}, config, require('./local')(apiPrefix, backend))
	}
	return config
}
