import { Text, View } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import React, { useCallback, useState } from 'react'

import FootballScore from '@/components/football_score'
import FormationPitch from '@/components/formation_pitch'
import PageContainer from '@/components/page_container'
import PlayerAvatar from '@/components/player_avatar'
import footballService from '@/services/root/football.service'
import { Page, Router } from '@/utils'
import { formatMatchDate, useArchiveDetail } from '@/utils/archive'

import './match.scss'

// 兼容后台按分钟记录进球和直接填写整段赛况两种格式。
function EventLine({ line }: { line: string }): JSX.Element {
	const parts = line.match(/^(\d+(?:\+\d+)?[′'])\s+(\d+\s*[–-]\s*\d+)\s+(.+)$/)
	if (!parts) {
		return <View className='event-line'>{line}</View>
	}
	return (
		<View className='event-line'>
			<Text className='minute'>{parts[1]}</Text>
			<Text className='running-score'>{parts[2]}</Text>
			<Text className='event-copy'>{parts[3]}</Text>
		</View>
	)
}

const Match = (): JSX.Element => {
	const { params } = useRouter()
	const matchId = Number(params.matchId)
	const [away, setAway] = useState(false)
	const [listView, setListView] = useState(false)
	const request = useCallback(async () => {
		if (!Number.isSafeInteger(matchId) || matchId <= 0) {
			throw new Error('比赛编号无效')
		}
		return footballService.getMatch(matchId)
	}, [matchId])
	const { data: match, error, retry } = useArchiveDetail(request)
	const canShowPitch = match?.homeFormation && match.awayFormation && match.lineup.some(p => p.starter)
	const players =
		match?.lineup.filter(p => p.teamId === (away ? match.awayTeamId : match.homeTeamId)) || []

	const openPlayer = (playerId: number) => {
		Router.navigateTo({ url: '/' + Page.getRoutes().player, query: { matchId, playerId } })
	}

	return (
		<PageContainer
			title='比赛详情'
			containerClass='archive-page football-match-page'
		>
			{!match ? (
				<View className='archive-notice'>
					{error || '正在读取比赛…'}
					{error && (
						<View
							className='archive-link'
							onClick={retry}
						>
							重试
						</View>
					)}
				</View>
			) : (
				<>
					<View className='match-header'>
						<View className='match-season'>{match.season}</View>
						<View className='match-meta'>
							{formatMatchDate(match.matchDate)} · {match.stage}
						</View>
						<FootballScore match={match} />
						{match.stadium && <View className='match-meta'>{match.stadium}</View>}
					</View>
					<View className='lineup-panel'>
						<View className='lineup-heading'>
							<Text>双方阵容</Text>
							{canShowPitch && (
								<View className='lineup-tabs'>
									{['阵型图', '名单'].map((title, i) => (
										<View
											key={title}
											className={'lineup-tab' + (listView === Boolean(i) ? ' active' : '')}
											onClick={() => setListView(Boolean(i))}
										>
											{title}
										</View>
									))}
								</View>
							)}
						</View>
						{canShowPitch && !listView ? (
							<FormationPitch
								match={match}
								onPlayer={openPlayer}
							/>
						) : (
							<View className='squad-list'>
								<View className='team-switch'>
									{[match.homeName, match.awayName].map((name, i) => (
										<View
											key={i}
											className={'team-choice' + (away === Boolean(i) ? ' active' : '')}
											onClick={() => setAway(Boolean(i))}
										>
											{name}
										</View>
									))}
								</View>
								{players.length === 0 && <View className='archive-notice'>该队阵容待补充</View>}
								{players.map(player => (
									<View
										className='roster-row'
										key={player.playerId}
										onClick={() => openPlayer(player.playerId)}
									>
										<PlayerAvatar player={player} />
										<View className='roster-name'>{player.name}</View>
										<View className='roster-role'>
											{[player.starter ? '首发' : '替补', player.positionName]
												.filter(Boolean)
												.join(' · ')}
										</View>
										<View className='arrow-right' />
									</View>
								))}
							</View>
						)}
					</View>
					{match.summary && (
						<View className='archive-section'>
							<View className='section-title'>比赛经过</View>
							{match.summary
								.split('\n')
								.filter(Boolean)
								.map((line, i) => (
									<EventLine
										key={i}
										line={line}
									/>
								))}
						</View>
					)}
				</>
			)}
		</PageContainer>
	)
}

export default Match
