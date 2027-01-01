import { Button } from '@nutui/nutui-react-taro'
import { Image, ScrollView, Text, View } from '@tarojs/components'
import { observer } from 'mobx-react'
import React, { useState } from 'react'

import seasonArt from '@/assets/icons/football-season.svg'
import FootballScore from '@/components/football_score'
import PageContainer from '@/components/page_container'
import { useStore } from '@/store'
import { Page, Router, toast } from '@/utils'
import { formatMatchDate } from '@/utils/archive'
import { usePageShow } from '@/utils/hooks'

import './index.scss'

const competitions = ['世界杯', '英超', '西甲', '意甲', '德甲', '法甲']
const years = Array.from({ length: new Date().getFullYear() - 1930 + 1 }, (_, i) => 1930 + i)

const goToLogin = () => Router.relaunch({ url: '/' + Page.getRoutes().auth })

const Index = (): JSX.Element => {
	const { app, football } = useStore()
	const { user, checking, failed, saving } = app
	const { year, competition, records, loading, error, total } = football
	const [choosing, setChoosing] = useState(false)

	const refresh = async () => {
		const current = await app.refresh()
		if (current === null && (user || process.env.TARO_ENV === 'weapp')) {
			goToLogin()
		}
	}
	usePageShow(() => {
		refresh()
		// 回到列表时保留已加载的页和筛选条件。
		if (football.page === 0 && !football.loading) {
			football.load(football.year, football.competition)
		}
	})

	const logout = async () => {
		if (app.saving) {
			return
		}
		try {
			await app.logout()
			goToLogin()
		} catch (reason) {
			toast.info(reason instanceof Error ? reason.message : '退出失败，请重试')
		}
	}

	const selectYear = (value: number) => {
		setChoosing(false)
		football.load(value, competition)
	}

	const openMatch = (id: number) => {
		Router.navigateTo({ url: '/' + Page.getRoutes().match, query: { matchId: id } })
	}

	return (
		<PageContainer
			title='足球档案'
			containerClass='index archive-page'
		>
			<View
				className='season-cover'
				onClick={() => setChoosing(true)}
			>
				<Image
					className='season-art'
					src={seasonArt}
					mode='scaleToFill'
				/>
				<View className='season-select'>
					<View className='season-label'>比赛年份</View>
					<View className='season-year'>
						{year}
						<Text className='year-unit'>年</Text>
						<View className='year-caret' />
					</View>
				</View>
			</View>
			<View className='competitions'>
				{competitions.map(name => (
					<View
						key={name}
						className={'competition' + (name === competition ? ' selected' : '')}
						onClick={() => football.load(year, name)}
					>
						{name}
					</View>
				))}
			</View>
			<View className='archive-list'>
				{records.map((match, index) => (
					<View key={match.id}>
						{records[index - 1]?.matchDate !== match.matchDate && (
							<View className='date-group'>
								<Text>{formatMatchDate(match.matchDate)}</Text>
								{index === 0 && <Text className='match-count'>共 {total} 场</Text>}
							</View>
						)}
						<View
							className='match-card'
							onClick={() => openMatch(match.id)}
						>
							<View className='fixture-stage'>{match.season}</View>
							<View className='fixture-round'>{match.stage}</View>
							<FootballScore match={match} />
							<View className='open-match'>
								查看比赛详情
								<View className='arrow-right' />
							</View>
						</View>
					</View>
				))}
				{loading ? (
					<View className='archive-notice'>正在加载比赛…</View>
				) : error ? (
					<View className='archive-notice'>
						{error}
						<View
							className='archive-link'
							onClick={() => football.load(year, competition, records.length > 0)}
						>
							重新加载
						</View>
					</View>
				) : !records.length ? (
					<View className='archive-notice'>
						<View className='empty-mark' />
						<View>
							{year} 年{competition}暂无收录比赛
						</View>
						<View
							className='archive-link'
							onClick={() => setChoosing(true)}
						>
							选择其他年份
						</View>
					</View>
				) : records.length < total ? (
					<View
						className='load-more archive-link'
						onClick={() => football.load(year, competition, true)}
					>
						加载更多比赛
					</View>
				) : null}
			</View>
			<View
				className='index-chat-entry'
				onClick={() => Router.navigateTo({ url: '/' + Page.getRoutes().chat })}
			>
				<Text>一句话查货</Text>
				<View className='arrow-right' />
			</View>
			<View className='index-content'>
				{failed ? (
					<Button
						size='small'
						fill='none'
						onClick={refresh}
					>
						账号加载失败，重新加载
					</Button>
				) : user ? (
					<>
						<View className='index-title'>你好，{user.username}</View>
						<View className='index-detail'>用户编号 {user.id}</View>
						<View
							className='index-logout'
							onClick={logout}
						>
							{saving ? '退出中…' : '退出登录'}
						</View>
					</>
				) : !checking ? (
					<View
						className='index-login'
						onClick={() => Router.navigateTo({ url: '/' + Page.getRoutes().auth })}
					>
						账号登录
					</View>
				) : null}
			</View>
			{choosing && (
				<View
					className='year-mask'
					onClick={() => setChoosing(false)}
				>
					<View
						className='year-sheet'
						onClick={event => event.stopPropagation()}
					>
						<View className='year-title'>
							选择年份
							<Text
								className='year-cancel'
								onClick={() => setChoosing(false)}
							>
								取消
							</Text>
						</View>
						<ScrollView
							scrollY
							scrollIntoView={'year-' + year}
							className='year-scroll'
						>
							<View className='year-options'>
								{years.map(value => (
									<View
										id={'year-' + value}
										className={'year-option' + (year === value ? ' selected' : '')}
										key={value}
										onClick={() => selectYear(value)}
									>
										{value}
									</View>
								))}
							</View>
						</ScrollView>
					</View>
				</View>
			)}
		</PageContainer>
	)
}

export default observer(Index)
