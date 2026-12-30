import { Button, Checkbox } from '@nutui/nutui-react-taro'
import { Input, View } from '@tarojs/components'
import { observer } from 'mobx-react'
import React, { useState } from 'react'

import PageContainer from '@/components/page_container'
import Constants from '@/constants/index'
import userService from '@/services/root/user.service'
import { useStore } from '@/store'
import { Page, Router, toast, validator } from '@/utils'
import { usePageShow } from '@/utils/hooks'

import './index.scss'

const rules = {
	username: [
		{ test: validator.funcs._notEmpty, errMsg: '请输入账号' },
		{ test: (value: string) => value.length <= 64, errMsg: '账号最多 64 个字符' },
	],
	password: [{ test: validator.funcs._notEmpty, errMsg: '请输入密码' }],
	accepted: [{ test: (value: boolean) => value, errMsg: '请先勾选隐私政策' }],
}

const Login = (): JSX.Element => {
	const { app } = useStore()
	const [formValues, setFormValues] = useState({ username: '', password: '' })
	const [accepted, setAccepted] = useState(false)
	const [register, setRegister] = useState(false)
	const [registering, setRegistering] = useState(false)
	const title = register ? '注册' : '登录'
	const busy = app.saving || registering

	usePageShow(async () => {
		if (!registering && (await app.refresh())) {
			Router.backToHome()
		}
	})

	const switchMode = () => {
		if (busy) {
			return
		}
		setRegister(!register)
		setFormValues(values => ({ ...values, password: '' }))
	}

	const openPrivacy = () => {
		if (process.env.TARO_ENV === 'h5') {
			window.open(Constants.PRIVACY_URL, '_blank', 'noopener,noreferrer')
		} else {
			Router.navigateTo({ url: '/' + Page.getRoutes().privacy })
		}
	}

	const handleChange = (field: keyof typeof formValues, value: string) => {
		setFormValues(values => ({ ...values, [field]: value }))
	}

	const handleSubmit = async () => {
		if (app.saving || registering || app.checking) {
			return
		}
		const data = { username: formValues.username.trim(), password: formValues.password }
		if (!validator.validate(rules, true, { ...data, accepted }).success) {
			return
		}

		try {
			if (register) {
				setRegistering(true)
				await userService.register(data)
				setFormValues({ username: data.username, password: '' })
				setRegister(false)
				toast.info('注册成功，请输入密码登录')
			} else {
				await app.login(data)
				toast.hide()
				Router.backToHome()
			}
		} catch (error) {
			toast.info(error instanceof Error ? error.message : '请稍后重试')
		} finally {
			setRegistering(false)
		}
	}

	return (
		<PageContainer
			title={title}
			containerClass='login-page'
		>
			<View className='login-form'>
				<View className='login-heading'>{register ? '创建账号' : '欢迎回来'}</View>
				<View className='login-field'>
					<View className='login-label'>账号</View>
					<Input
						className='login-input'
						id='username'
						type='text'
						placeholder='请输入账号'
						value={formValues.username}
						disabled={busy}
						maxlength={-1}
						onInput={event => handleChange('username', event.detail.value)}
					/>
				</View>
				<View className='login-field'>
					<View className='login-label'>密码</View>
					<Input
						className='login-input'
						id='password'
						password
						type='text'
						placeholder={register ? '请设置密码' : '请输入密码'}
						value={formValues.password}
						disabled={busy}
						maxlength={-1}
						onInput={event => handleChange('password', event.detail.value)}
						onConfirm={handleSubmit}
					/>
				</View>
				<View className='login-privacy'>
					<Checkbox
						checked={accepted}
						disabled={busy}
						onChange={setAccepted}
					>
						我已阅读并同意
					</Checkbox>
					<View
						className='login-link'
						onClick={openPrivacy}
					>
						《棋友之家隐私政策》
					</View>
				</View>
				<Button
					className='login-submit'
					type='primary'
					size='large'
					block
					disabled={busy || app.checking}
					onClick={handleSubmit}
				>
					{app.checking ? '正在检查登录状态…' : busy ? title + '中…' : title}
				</Button>
				<Button
					className='login-switch'
					block
					fill='none'
					disabled={busy}
					onClick={switchMode}
				>
					{register ? '已有账号，去登录' : '注册账号'}
				</Button>
			</View>
		</PageContainer>
	)
}

export default observer(Login)
