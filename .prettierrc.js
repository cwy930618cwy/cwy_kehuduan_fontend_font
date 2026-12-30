// 模板配置包 0.0.10 只发布了 config.json。
const base = require.resolve('@lexmin0412/prettier-config-base/config.json')
const config = require(base)
module.exports = {
	...config,
	jsxSingleQuote: true,
	plugins: config.plugins.map(name => require.resolve(name, { paths: [base] })),
}
