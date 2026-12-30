import { Image, View } from '@tarojs/components'
import React, { useState } from 'react'

import { HOSTS } from '@/constants/index'
import type { Appearance } from '@/services/root/football.service'

import './index.scss'

export default function PlayerAvatar({ player }: { player: Appearance }): JSX.Element {
	const [failedSrc, setFailedSrc] = useState('')
	const avatar = player.avatar || ''
	const src = avatar.startsWith('/') ? HOSTS.TARO_API_BASE + avatar : avatar
	const frame = avatar.match(/\/(full|cover)-v\d+\./)?.[1]
	return (
		<View className='player-avatar'>
			{src && src !== failedSrc ? (
				<Image
					key={src}
					src={src}
					mode='aspectFill'
					className={frame ? 'avatar-photo avatar-' + frame : 'avatar-photo'}
					onError={() => setFailedSrc(src)}
				/>
			) : (
				player.shirtNumber ?? player.name.slice(0, 1)
			)}
		</View>
	)
}
