import Taro, { useDidHide, useDidShow } from '@tarojs/taro'
import { useCallback, useEffect, useRef } from 'react'

export const useNavigationBarInfo = () => {
	if (process.env.TARO_ENV !== 'weapp') {
		return {
			statusBarHeight: 0,
			navigationBarHeight: 44,
			navigationContentHeight: 44,
			menuButtonHeight: 32,
			menuButtonWidth: 88,
			navigationPadding: 12,
		}
	}
	const menu = Taro.getMenuButtonBoundingClientRect()
	const { statusBarHeight = 0, windowWidth } = Taro.getSystemInfoSync()
	const navigationContentHeight = (menu.top - statusBarHeight) * 2 + menu.height
	return {
		statusBarHeight,
		navigationBarHeight: statusBarHeight + navigationContentHeight,
		navigationContentHeight,
		menuButtonHeight: menu.height,
		menuButtonWidth: menu.width,
		navigationPadding: windowWidth - menu.right,
	}
}

export const usePageInfo = () => {
	const pages = Taro.getCurrentPages()
	return {
		route: pages[pages.length - 1]?.route,
		stackLength: pages.length,
	}
}

// 微信页面重新展示、H5 标签页重新可见时，都向 Java 确认最新会话。
export function usePageShow(refresh: () => void) {
	const latest = useRef(refresh)
	latest.current = refresh

	const onVisible = useCallback(() => {
		if (!document.hidden) {
			latest.current()
		}
	}, [])
	const detach = useCallback(() => {
		if (process.env.TARO_ENV === 'h5') {
			document.removeEventListener('visibilitychange', onVisible)
		}
	}, [onVisible])

	useDidShow(() => {
		if (process.env.TARO_ENV === 'h5') {
			document.addEventListener('visibilitychange', onVisible)
		}
		latest.current()
	})
	useDidHide(detach)
	useEffect(() => detach, [detach])
}
