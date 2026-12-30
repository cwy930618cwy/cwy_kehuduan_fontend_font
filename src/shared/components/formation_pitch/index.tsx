import { Text, View } from '@tarojs/components'
import React from 'react'

import PlayerAvatar from '@/components/player_avatar'
import type { Appearance, Formation, MatchDetail } from '@/services/root/football.service'

import './index.scss'

type PitchProps = {
	match: MatchDetail
	onPlayer: (playerId: number) => void
}

type HalfProps = {
	team: string
	formation: Formation
	players: Map<number, Appearance>
	away?: boolean
	onPlayer: PitchProps['onPlayer']
}

const sourceLabels = { recorded: '', inferred: '按位置推算', default: '示意阵型' }

// 同队同姓时带上名字首字，完整姓名仍可在名单和球员页查看。
function shortName(player: Appearance, players: Map<number, Appearance>): string {
	const name = player.name.split('·').pop() || player.name
	const same = Array.from(players.values()).some(
		p => p.teamId === player.teamId && p.playerId !== player.playerId && p.name.split('·').pop() === name,
	)
	return same && name !== player.name ? player.name[0] + '·' + name : name
}

function Half({ team, formation, players, away, onPlayer }: HalfProps): JSX.Element {
	const hasStarters = formation.rows.some(row => row.some(id => id != null && players.has(id)))
	return (
		<View className={'pitch-half' + (away ? ' away' : '')}>
			<View className='pitch-box'>
				<View className='pitch-goal' />
				<View className='pitch-arc' />
			</View>
			{hasStarters ? (
				formation.rows.map((row, index) => (
					<View
						className='pitch-line'
						key={index}
					>
						{row.map((id, slot) => {
							const player = id == null ? undefined : players.get(id)
							if (!player) {
								return (
									<View
										className='pitch-slot'
										key={slot}
									>
										<View className='vacancy'>—</View>
									</View>
								)
							}
							return (
								<View
									className='pitch-slot pitch-player'
									key={slot}
									aria-label={player.name}
									onClick={() => onPlayer(player.playerId)}
								>
									<View className='pitch-portrait'>
										<PlayerAvatar player={player} />
										{player.shirtNumber != null && player.avatar && (
											<Text className='pitch-number'>{player.shirtNumber}</Text>
										)}
									</View>
									<View className='pitch-name'>{shortName(player, players)}</View>
								</View>
							)
						})}
					</View>
				))
			) : (
				<View className='pitch-missing'>首发名单待补充</View>
			)}
			<View className='pitch-label'>
				<Text className='team-mark' />
				<View className='pitch-team'>{team}</View>
				<Text className='pitch-code'>{formation.code}</Text>
				<Text className='pitch-source'>{sourceLabels[formation.source]}</Text>
			</View>
		</View>
	)
}

export default function FormationPitch({ match, onPlayer }: PitchProps): JSX.Element | null {
	const { homeFormation, awayFormation } = match
	if (!homeFormation || !awayFormation) {
		return null
	}
	const players = new Map<number, Appearance>()
	match.lineup.forEach(p => {
		if (p.starter) {
			players.set(p.playerId, p)
		}
	})
	return (
		<View className='football-pitch'>
			<View className='pitch-boundary'>
				<Half
					team={match.homeName}
					formation={homeFormation}
					players={players}
					onPlayer={onPlayer}
				/>
				<View className='pitch-middle'>
					<View className='pitch-circle' />
				</View>
				<Half
					team={match.awayName}
					formation={awayFormation}
					players={players}
					onPlayer={onPlayer}
					away
				/>
			</View>
		</View>
	)
}
