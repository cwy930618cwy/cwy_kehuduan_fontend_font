import { Image, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React from 'react'

import icon_back from '@/assets/icons/back.svg'
import icon_home from '@/assets/icons/home.svg'
import { useNavigationBarInfo, usePageInfo } from '@/utils/hooks'
import Router from '@/utils/route'

import './index.scss'

type NavigationHeaderProps = {
	title?: string
}

export default function NavigationHeader(props: NavigationHeaderProps): JSX.Element {
	const { title } = props

	const {
		statusBarHeight,
		navigationBarHeight,
		navigationContentHeight,
		menuButtonHeight,
		navigationPadding,
		menuButtonWidth,
	} = useNavigationBarInfo()

	const { stackLength, route } = usePageInfo()
	const isDetail = route?.replace(/^\//, '').startsWith('football/')

	const handleBack = () => {
		Router.navigateBack()
	}

	const handleBackToHome = () => {
		Router.backToHome()
	}

	const iconBoxStyle =
		process.env.TARO_ENV === 'weapp'
			? {
					width: menuButtonWidth + 'px',
				}
			: {
					width: Taro.pxTransform(200),
				}

	return (
		<View
			className='nav-header'
			style={{
				height: navigationBarHeight + 'px',
				padding: `0 ${navigationPadding}px`,
			}}
		>
			<View
				className='nav-header-status-placeholder'
				style={{
					height: statusBarHeight + 'px',
				}}
			/>
			<View
				className='nav-header-content'
				style={{
					height: navigationContentHeight + 'px',
					lineHeight: navigationContentHeight + 'px',
				}}
			>
				<View
					className='nav-header-content-left'
					style={iconBoxStyle}
				>
					{stackLength > 1 || isDetail ? (
						<>
							<View
								className='nav-header-content-left-icon-group'
								style={
									process.env.TARO_ENV === 'weapp'
										? {
												height: `${menuButtonHeight}px`,
												borderRadius: `${menuButtonHeight / 2}px`,
											}
										: {}
								}
							>
								<Image
									src={icon_back}
									className='nav-header-content-left-icon'
									onClick={handleBack}
								/>
								<View className='nav-header-content-left-icon-divider' />
								<Image
									src={icon_home}
									className='nav-header-content-left-icon'
									onClick={handleBackToHome}
								/>
							</View>
						</>
					) : null}
				</View>
				<View className='nav-header-content-center'>{title || '页面标题'}</View>
				<View
					className='nav-header-content-right'
					style={iconBoxStyle}
				/>
			</View>
		</View>
	)
}
