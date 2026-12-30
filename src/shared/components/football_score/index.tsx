import { Image, View } from '@tarojs/components'
import React, { useState } from 'react'

import type { Fixture } from '@/services/root/football.service'

import './index.scss'

type TeamProps = { name: string; logo: string | null }

// 档案暂缺队徽时，示例两队用国家配色，其他球队显示首字。
function Team({ name, logo }: TeamProps): JSX.Element {
	const [broken, setBroken] = useState(false)
	const colors = name === '法国' ? 'france' : name === '墨西哥' ? 'mexico' : ''
	return (
		<View className='score-side'>
			{logo && !broken ? (
				<Image
					className='score-logo'
					mode='aspectFit'
					src={logo}
					onError={() => setBroken(true)}
				/>
			) : (
				<View className={'score-emblem ' + colors}>{colors ? '' : name.slice(0, 1)}</View>
			)}
			<View className='score-name'>{name}</View>
		</View>
	)
}

export default function FootballScore({ match }: { match: Fixture }): JSX.Element {
	return (
		<View className='football-score'>
			<Team
				name={match.homeName}
				logo={match.homeLogo}
			/>
			<View className='score-result'>
				<View className='score-number'>
					{match.homeScore} – {match.awayScore}
				</View>
				<View className='score-status'>完场</View>
			</View>
			<Team
				name={match.awayName}
				logo={match.awayLogo}
			/>
		</View>
	)
}
