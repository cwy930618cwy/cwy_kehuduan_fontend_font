import Taro from '@tarojs/taro'

import Constants from '@/constants/index'

// 只在拦截器之间传递内部配置，不传到后端。
export default function delInterceptor(chain: Taro.Chain) {
	const params = chain.requestParams
	if (params.header) {
		delete params.header[Constants.INTERCEPTOR_HEADER]
	}
	return chain.proceed(params)
}
