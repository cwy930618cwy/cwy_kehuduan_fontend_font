import { HOSTS } from '@/constants/index'
import BaseRequest from '@/utils/request'

export interface UserLoginDTO {
	username: string
	password: string
}

export interface UserLoginVO {
	id: number
	username: string
	createTime: string
}

const userPath = '/user/user'

class UserService extends BaseRequest {
	constructor() {
		super({ hostKey: HOSTS.TARO_API_BASE })
	}

	register(data: UserLoginDTO) {
		return this.post<null>({ url: userPath + '/register', data })
	}

	login(data: UserLoginDTO) {
		return this.post<UserLoginVO>({ url: userPath + '/login', data, session: 'login' })
	}

	getCurrentUser() {
		return this.get<UserLoginVO | null>({ url: userPath + '/me', session: 'current' })
	}

	logout() {
		return this.post<null>({ url: userPath + '/logout', session: 'logout' })
	}
}

export default new UserService()
