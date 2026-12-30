import { Button } from '@nutui/nutui-react-taro'
import { View } from '@tarojs/components'
import { observer } from 'mobx-react'
import React from 'react'

import PageContainer from '@/components/page_container'
import { useStore } from '@/store'
import { Page, Router, toast } from '@/utils'
import { usePageShow } from '@/utils/hooks'

import './index.scss'

const goToLogin = () => Router.relaunch({ url: '/' + Page.getRoutes().auth })

const Index = (): JSX.Element => {
	const { app } = useStore()
	const { user, checking, failed, saving } = app

	const refresh = async () => {
		const current = await app.refresh()
		if (current === null) {
			goToLogin()
		}
	}
	usePageShow(refresh)

	const logout = async () => {
		if (app.saving) {
			return
		}
		try {
			await app.logout()
			goToLogin()
		} catch (error) {
			toast.info(error instanceof Error ? error.message : '退出失败，请重试')
		}
	}

	return (
		<PageContainer
			title='首页'
			containerClass='index'
		>
			<View className='index-content'>
				{failed ? (
					<>
						<View className='index-detail'>暂时无法读取账号，请检查网络和后端服务</View>
						<Button
							type='primary'
							onClick={refresh}
						>
							重新加载
						</Button>
					</>
				) : checking || !user ? (
					<View className='index-detail'>正在读取账号…</View>
				) : (
					<>
						<View className='index-title'>你好，{user.username}</View>
						<View className='index-detail'>用户编号 {user.id}</View>
						<Button
							className='index-logout'
							fill='outline'
							disabled={saving}
							onClick={logout}
						>
							{saving ? '退出中…' : '退出登录'}
						</Button>
					</>
				)}
			</View>
		</PageContainer>
	)
}

export default observer(Index)
