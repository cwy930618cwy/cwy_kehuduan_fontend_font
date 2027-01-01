import { Button } from '@nutui/nutui-react-taro'
import { Input, ScrollView, Text, View } from '@tarojs/components'
import React, { useRef, useState } from 'react'

import PageContainer from '@/components/page_container'
import chatService, { TrackVO } from '@/services/root/chat.service'
import { toast } from '@/utils'

import './index.scss'

type Message = {
	id: number
	role: 'user' | 'assistant'
	text: string
	track: TrackVO[]
}

const formatTime = (value: string) => (value ? value.replace('T', ' ').slice(0, 16) : '')

const Chat = (): JSX.Element => {
	const [messages, setMessages] = useState<Message[]>([
		{
			id: 0,
			role: 'assistant',
			text: '你好，输入一句话就能查货，例如：帮我查下 1234567890 到哪了',
			track: [],
		},
	])
	const [input, setInput] = useState('')
	const [sending, setSending] = useState(false)
	const nextId = useRef(1)

	const append = (message: Message) => {
		setMessages(list => [...list, message])
	}

	const replace = (id: number, text: string, track: TrackVO[] = []) => {
		setMessages(list => list.map(item => (item.id === id ? { ...item, text, track } : item)))
	}

	const send = async () => {
		const text = input.trim()
		if (!text || sending) {
			return
		}
		setInput('')
		setSending(true)
		append({ id: nextId.current++, role: 'user', text, track: [] })
		const placeholderId = nextId.current++
		append({ id: placeholderId, role: 'assistant', text: '正在查询…', track: [] })

		try {
			const result = await chatService.chat({ message: text })
			replace(placeholderId, result.reply || '暂无结果', result.track || [])
		} catch (error) {
			replace(placeholderId, error instanceof Error ? error.message : '查询失败，请重试')
			toast.info('查询失败，请重试')
		} finally {
			setSending(false)
		}
	}

	return (
		<PageContainer
			title='一句话查货'
			containerClass='chat-page'
		>
			<ScrollView
				className='chat-messages'
				scrollY
				scrollIntoView={'msg-' + messages[messages.length - 1].id}
			>
				{messages.map(item => (
					<View
						key={item.id}
						id={'msg-' + item.id}
						className={'chat-row ' + (item.role === 'user' ? 'chat-row-user' : 'chat-row-assistant')}
					>
						<View className='chat-bubble'>{item.text}</View>
						{item.track.map(track => (
							<View
								key={track.id}
								className='chat-track'
							>
								<View className='chat-track-head'>
									<Text className='chat-track-number'>{track.trackingNumber}</Text>
									<Text className='chat-track-status'>{track.status}</Text>
								</View>
								<View className='chat-track-route'>{track.lastRoute}</View>
								<View className='chat-track-time'>更新于 {formatTime(track.updatedAt)}</View>
							</View>
						))}
					</View>
				))}
			</ScrollView>
			<View className='chat-input-bar'>
				<Input
					className='chat-input'
					type='text'
					placeholder='帮我查下 1234567890 到哪了'
					value={input}
					disabled={sending}
					maxlength={-1}
					onInput={event => setInput(event.detail.value)}
					onConfirm={send}
				/>
				<Button
					className='chat-send'
					type='primary'
					size='small'
					disabled={sending || !input.trim()}
					onClick={send}
				>
					{sending ? '查询中…' : '发送'}
				</Button>
			</View>
		</PageContainer>
	)
}

export default Chat
