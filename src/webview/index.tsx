import { WebView } from '@tarojs/components'
import React from 'react'

import Constants from '@/constants/index'

// 只打开项目指定的隐私政策，忽略任何外部传入的地址。
const Index = (): JSX.Element => <WebView src={Constants.PRIVACY_URL} />

export default Index
