module.exports = {
	description: '公共组件模板',
	prompts: [
		{
			type: 'input',
			name: 'FILE_NAME',
			message: '请输入组件名',
			validate: value => !!value.trim(),
		},
		{ type: 'input', name: 'FILE_DESC', message: '请输入组件描述' },
	],
	actions: [
		{
			type: 'add',
			path: '../src/shared/components/{{snakeCase FILE_NAME}}/index.tsx',
			templateFile: './component/component.hbs',
		},
		{
			type: 'add',
			path: '../src/shared/components/{{snakeCase FILE_NAME}}/index.scss',
			templateFile: './component/scss.hbs',
		},
	],
}
