import Taro from '@tarojs/taro'

import { FAILURE } from '@/constants/code'
import Constants from '@/constants/index'
import type { Result } from '@/utils/request'

const sessionName = Constants.SESSION_NAME

function readSession(header: Record<string, string>, cookies: string[]) {
	const key = Object.keys(header).find(name => name.toLowerCase() === 'set-cookie')
	const raw = [key ? header[key] : '', ...cookies].join(',')
	// 登录时 Java 会更换 Session，取最后下发的同名 Cookie。
	const values = raw.match(new RegExp('(?:^|,\\s*)' + sessionName + '=[^;,\\s]+', 'g'))
	const last = values?.pop()
	if (!last) {
		throw new Error('未收到登录会话，请检查服务配置')
	}
	return last.slice(last.indexOf('=') + 1)
}

export default async function headerInterceptor(chain: Taro.Chain) {
	const params = chain.requestParams
	const meta = params.header?.[Constants.INTERCEPTOR_HEADER]
	if (!meta || process.env.TARO_ENV !== 'weapp') {
		return chain.proceed(params)
	}

	const session = Taro.getStorageSync(sessionName)
	if (session) {
		params.header.Cookie = sessionName + '=' + session
	}
	const res: Taro.request.SuccessCallbackResult<Result<unknown>> = await chain.proceed(params)
	// 只在响应通过 data 拦截器校验后更新会话。
	if (meta.session === 'login') {
		Taro.setStorageSync(sessionName, readSession(res.header || {}, res.cookies || []))
	} else if (
		meta.session === 'logout' ||
		(meta.session === 'current' && res.data.code === FAILURE)
	) {
		if (Taro.getStorageSync(sessionName) === session) {
			Taro.removeStorageSync(sessionName)
		}
	}
	return res
}
