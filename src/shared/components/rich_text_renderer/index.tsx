import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React, { useEffect } from 'react'

interface RichTextRendererProps {
	id: string
	/** 仅接收调用方已清理的可信 HTML。 */
	data: string
	onImageClick?: (src: string) => void
	onLinkClick?: (src: string) => void
}

const RichTextRenderer: React.FC<RichTextRendererProps> = props => {
	const { id, data, onImageClick, onLinkClick } = props

	useEffect(() => {
		const container = document.getElementById(id)
		if (!container) {
			return
		}
		const handleTap = (event: Event) => {
			const target = event.target as HTMLElement & {
				h5tagName?: string
				props?: Record<string, string>
			}
			const tag = target.h5tagName || target.tagName?.toLowerCase()
			const src = target.props?.src || target.getAttribute?.('src')
			const href = target.props?.href || target.getAttribute?.('href')
			if (tag === 'img' && src) {
				if (onImageClick) {
					onImageClick(src)
				} else {
					Taro.previewImage({ urls: [src] })
				}
			} else if (tag === 'a' && href) {
				onLinkClick?.(href)
			}
		}
		const eventName = process.env.TARO_ENV === 'h5' ? 'click' : 'tap'
		container.addEventListener(eventName, handleTap)
		return () => container.removeEventListener(eventName, handleTap)
	}, [id, onImageClick, onLinkClick])

	return (
		<View
			id={id}
			dangerouslySetInnerHTML={{ __html: data }}
		/>
	)
}

export default RichTextRenderer
