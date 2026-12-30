import { MobXProviderContext } from 'mobx-react'
import { useContext } from 'react'

import app from './app'

const store = { app }

export function useStore(): typeof store {
	return useContext(MobXProviderContext).store
}

export default store
