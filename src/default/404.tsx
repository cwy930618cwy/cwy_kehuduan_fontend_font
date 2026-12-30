/**
 * 404页面
 */
import { Button } from '@nutui/nutui-react-taro'
import { View } from '@tarojs/components'
import React from 'react'

import CustomNavigationHeader from '@/components/navigation_header'
import Router from '@/utils/route'

import './404.scss'

const NotFound = (): JSX.Element => {
	return (
		<View className='common-notFound-page'>
			<CustomNavigationHeader title='404 Not Found' />
			<View>页面不存在</View>
			<Button
				type='primary'
				onClick={() => Router.backToHome()}
			>
				返回首页
			</Button>
		</View>
	)
}

export default NotFound
