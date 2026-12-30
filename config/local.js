// H5 与管理端都通过同源代理访问 Java，浏览器负责携带 Session。
module.exports = (apiPrefix, backend) => ({
	h5: {
		devServer: {
			host: '127.0.0.1',
			port: 10086,
			open: false,
			historyApiFallback: true,
			proxy: {
				[apiPrefix]: {
					target: backend,
					changeOrigin: true,
					ws: false,
					pathRewrite: { ['^' + apiPrefix]: '' },
				},
			},
		},
	},
})
