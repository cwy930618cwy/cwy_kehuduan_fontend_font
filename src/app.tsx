import { Provider } from 'mobx-react'
import React, { Component } from 'react'

import './app.scss'
import store from './shared/store'
import Router from './shared/utils/route'

class App extends Component<React.PropsWithChildren> {
	// 页面404处理
	onPageNotFound(): void {
		Router.redirectTo({
			url: '/default/404',
		})
	}

	// this.props.children 就是要渲染的页面
	render(): JSX.Element {
		return <Provider store={store}>{this.props.children}</Provider>
	}
}

export default App
