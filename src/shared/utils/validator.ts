import Toast from '@/utils/toast'

type Rules<T> = {
	[K in keyof T]: Array<{ test: (value: T[K]) => boolean; errMsg: string }>
}

class FormValidator {
	funcs = {
		_notEmpty: (value: string) => !!value.trim(),
	}

	validate<T extends object>(rules: Rules<T>, showToast: boolean, obj: T) {
		for (const key in rules) {
			for (const rule of rules[key]) {
				if (!rule.test(obj[key])) {
					if (showToast) {
						Toast.info(rule.errMsg)
					}
					return { success: false, errMsg: rule.errMsg }
				}
			}
		}
		return { success: true, errMsg: '', formData: obj }
	}
}

export default new FormValidator()
