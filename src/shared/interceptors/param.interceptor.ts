import Taro from '@tarojs/taro'

import Constants from '@/constants/index'

export default function paramInterceptor(chain: Taro.Chain) {
	const params = chain.requestParams
	if (params.header?.[Constants.INTERCEPTOR_HEADER] && params.data === undefined) {
		delete params.data
	}
	return chain.proceed(params)
}
