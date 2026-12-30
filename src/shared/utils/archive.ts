import { useEffect, useState } from 'react'

// 刷新详情地址时，根据路由编号重新读取，避免依赖列表页缓存。
export function useArchiveDetail<T>(request: () => Promise<T>) {
	const [data, setData] = useState<T>()
	const [error, setError] = useState('')
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		let active = true
		setError('')
		setData(undefined)
		request().then(
			result => {
				if (active) {
					setData(result)
				}
			},
			reason => {
				if (active) {
					setError(reason instanceof Error ? reason.message : '加载失败，请重试')
				}
			},
		)
		return () => {
			active = false
		}
	}, [request, attempt])

	return { data, error, retry: () => setAttempt(value => value + 1) }
}

export function formatMatchDate(date: string) {
	const [year, month, day] = date.split('-')
	return year + ' 年 ' + Number(month) + ' 月 ' + Number(day) + ' 日'
}
