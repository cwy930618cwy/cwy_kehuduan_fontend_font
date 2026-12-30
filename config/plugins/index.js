const plugins = ['@tarojs/plugin-html']

if (process.env.TARO_ENV === 'weapp') {
	plugins.push('taro-plugin-compiler-optimization')
}
// Taro 3.6 按 --mode 加载 .env.dev 或 .env.pro，由 config/index.js 注入接口地址。

module.exports = plugins
