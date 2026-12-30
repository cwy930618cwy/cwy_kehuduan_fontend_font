import Taro from '@tarojs/taro'

import { FAILURE, SUCCESS } from '@/constants/code'
import Constants from '@/constants/index'
import type { Result } from '@/utils/request'

export default async function dataInterceptor(chain: Taro.Chain) {
	const params = chain.requestParams
	const meta = params.header?.[Constants.INTERCEPTOR_HEADER]
	if (!meta) {
		return chain.proceed(params)
	}

	let response: Taro.request.SuccessCallbackResult<Result<unknown>>
	try {
		response = await chain.proceed(params)
	} catch {
		throw new Error('无法连接服务器，请检查网络后重试')
	}

	const result = response.data
	if (response.statusCode !== 200 || typeof result?.code !== 'number') {
		throw new Error('服务暂不可用，请稍后重试')
	}
	if (meta.session === 'current' && result.code === FAILURE) {
		result.data = null
		return response
	}
	if (result.code !== SUCCESS) {
		throw new Error(result.msg || '请求失败，请重试')
	}
	if ((meta.session === 'login' || meta.session === 'current') && !result.data) {
		throw new Error('未收到用户信息，请重新登录')
	}
	return response
}
