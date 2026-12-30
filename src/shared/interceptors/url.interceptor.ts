import Taro from '@tarojs/taro'

import Constants from '@/constants/index'

export default function urlInterceptor(chain: Taro.Chain) {
	const params = chain.requestParams
	const meta = params.header?.[Constants.INTERCEPTOR_HEADER]
	if (meta) {
		// 仅允许本服务的相对路径，避免把小程序会话传给其他站点。
		if (!/^\/(?!\/)/.test(params.url) || !meta.hostUrl) {
			throw new Error('接口地址配置错误')
		}
		params.url = meta.hostUrl.replace(/\/$/, '') + params.url
	}
	return chain.proceed(params)
}
