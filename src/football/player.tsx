import { Text, View } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import React, { useCallback } from 'react'

import PageContainer from '@/components/page_container'
import PlayerAvatar from '@/components/player_avatar'
import footballService from '@/services/root/football.service'
import { formatMatchDate, useArchiveDetail } from '@/utils/archive'

import './player.scss'

const Player = (): JSX.Element => {
	const { params } = useRouter()
	const matchId = Number(params.matchId)
	const playerId = Number(params.playerId)
	const request = useCallback(async () => {
		if (![matchId, playerId].every(id => Number.isSafeInteger(id) && id > 0)) {
			throw new Error('球员链接无效')
		}
		return footballService.getPlayer(matchId, playerId)
	}, [matchId, playerId])
	const { data: player, error, retry } = useArchiveDetail(request)

	return (
		<PageContainer
			title='球员介绍'
			containerClass='archive-page football-player-page'
		>
			{!player ? (
				<View className='archive-notice'>
					{error || '正在读取球员资料…'}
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
					<View className='player-header'>
						<PlayerAvatar player={player} />
						<View className='player-name'>{player.name}</View>
						{player.originalName && <View className='original-name'>{player.originalName}</View>}
					</View>
					<View className='archive-section'>
						<View className='section-title'>个人资料</View>
						<View className='profile-row'>
							<Text>国籍</Text>
							<Text>{player.nationality || '待补充'}</Text>
						</View>
						<View className='profile-row'>
							<Text>出生日期</Text>
							<Text>{player.birthDate ? formatMatchDate(player.birthDate) : '待补充'}</Text>
						</View>
						<View className='player-bio'>{player.bio || '个人介绍待补充'}</View>
					</View>
					<View className='archive-section'>
						<View className='section-title'>本场出战</View>
						<View className='profile-row'>
							<Text>赛事</Text>
							<Text>{player.season}</Text>
						</View>
						<View className='profile-row'>
							<Text>比赛日期</Text>
							<Text>{formatMatchDate(player.matchDate)}</Text>
						</View>
						<View className='profile-row'>
							<Text>代表球队</Text>
							<Text>{player.teamName}</Text>
						</View>
						<View className='profile-row'>
							<Text>出场身份</Text>
							<Text>
								{[player.starter ? '首发' : '替补', player.positionName]
									.filter(Boolean)
									.join(' · ')}
							</Text>
						</View>
						{player.shirtNumber != null && (
							<View className='profile-row'>
								<Text>号码</Text>
								<Text>{player.shirtNumber} 号</Text>
							</View>
						)}
					</View>
				</>
			)}
		</PageContainer>
	)
}

export default Player
