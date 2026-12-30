import { MobXProviderContext } from 'mobx-react'
import { useContext } from 'react'

import app from './app'
import football from './football'

const store = { app, football }

export function useStore(): typeof store {
	return useContext(MobXProviderContext).store
}

export default store
