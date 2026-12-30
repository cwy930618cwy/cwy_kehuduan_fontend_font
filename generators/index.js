// 引入各模块配置文件
const componentGenerator = require('./component/index.js')
const pageGenerator = require('./page/index.js')
const storeGenerator = require('./store/index.js')
const serviceGenerator = require('./service/index.js')

module.exports = plop => {
	// 欢迎语
	plop.setWelcomeMessage('欢迎使用~ 请选择需要创建的模板：')
	// component 相关
	plop.setGenerator('component', componentGenerator)
	// views 相关
	plop.setGenerator('page', pageGenerator)
	// MobX 相关
	plop.setGenerator('mobx', storeGenerator)
	// api 相关
	plop.setGenerator('service', serviceGenerator)
}
