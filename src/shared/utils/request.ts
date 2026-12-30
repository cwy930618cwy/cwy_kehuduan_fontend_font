import Taro from '@tarojs/taro'

import Constants from '@/constants/index'
import dataInterceptor from '@/interceptors/data.interceptor'
import delInterceptor from '@/interceptors/del.interceptor'
import headerInterceptor from '@/interceptors/header.interceptor'
import paramInterceptor from '@/interceptors/param.interceptor'
import urlInterceptor from '@/interceptors/url.interceptor'

// 不启用模板的请求日志，避免打印密码和 Cookie。
const interceptors = [
	urlInterceptor,
	headerInterceptor,
	paramInterceptor,
	dataInterceptor,
	delInterceptor,
]
interceptors.forEach(interceptor => Taro.addInterceptor(interceptor))

export interface Result<T> {
	code: number
	msg: string | null
	data: T
}

interface IOptions {
	hostKey: string
}

interface IRequestConfig {
	url: string
	data?: object
	session?: 'login' | 'current' | 'logout'
}

class BaseRequest {
	constructor(public options: IOptions) {}

	protected async request<T>({
		url,
		data,
		session,
		method,
	}: IRequestConfig & {
		method: 'GET' | 'POST' | 'PUT' | 'DELETE'
	}): Promise<T> {
		const response = await Taro.request<Result<T>>({
			url,
			method,
			data,
			header: {
				'content-type': 'application/json',
				[Constants.INTERCEPTOR_HEADER]: { hostUrl: this.options.hostKey, session },
			},
			dataType: 'json',
			credentials: 'same-origin',
			timeout: 10000,
		})
		return response.data.data
	}

	public get<T>(payload: IRequestConfig) {
		return this.request<T>({ method: 'GET', ...payload })
	}

	public post<T>(payload: IRequestConfig) {
		return this.request<T>({ method: 'POST', ...payload })
	}

	public put<T>(payload: IRequestConfig) {
		return this.request<T>({ method: 'PUT', ...payload })
	}

	public delete<T>(payload: IRequestConfig) {
		return this.request<T>({ method: 'DELETE', ...payload })
	}
}

export default BaseRequest
