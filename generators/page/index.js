module.exports = {
	description: '页面模板',
	prompts: [
		{
			type: 'input',
			name: 'DIR_NAME',
			message: '请输入页面目录名',
			validate: value => !!value.trim(),
		},
		{ type: 'input', name: 'FILE_NAME', message: '请输入页面文件名', default: 'index' },
		{
			type: 'input',
			name: 'FILE_DESC',
			message: '请输入页面标题',
			validate: value => !!value.trim(),
		},
	],
	actions: [
		{
			type: 'add',
			path: '../src/{{camelCase DIR_NAME}}/{{camelCase FILE_NAME}}.tsx',
			templateFile: './page/page.hbs',
		},
		{
			type: 'add',
			path: '../src/{{camelCase DIR_NAME}}/{{camelCase FILE_NAME}}.scss',
			templateFile: './page/scss.hbs',
		},
		{
			type: 'add',
			path: '../src/{{camelCase DIR_NAME}}/{{camelCase FILE_NAME}}.config.ts',
			templateFile: './page/config.hbs',
		},
	],
}
