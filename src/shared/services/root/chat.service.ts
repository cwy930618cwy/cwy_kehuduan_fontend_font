import { HOSTS } from '@/constants/index'
import BaseRequest from '@/utils/request'

export interface ChatMessageDTO {
	message: string
}

export interface TrackVO {
	id: number
	trackingNumber: string
	status: string
	lastRoute: string
	updatedAt: string
}

export interface ChatReplyVO {
	reply: string
	track: TrackVO[]
}

const chatPath = '/user/chat'

class ChatService extends BaseRequest {
	constructor() {
		super({ hostKey: HOSTS.TARO_API_BASE })
	}

	chat(data: ChatMessageDTO) {
		return this.post<ChatReplyVO>({ url: chatPath, data })
	}
}

export default new ChatService()
