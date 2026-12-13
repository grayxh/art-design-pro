export const nationOptions = [
  '汉族',
  '蒙古族',
  '回族',
  '藏族',
  '维吾尔族',
  '苗族',
  '彝族',
  '壮族',
  '布依族',
  '朝鲜族',
  '满族',
  '侗族',
  '瑶族',
  '白族',
  '土家族',
  '哈尼族',
  '哈萨克族',
  '傣族',
  '黎族',
  '傈僳族',
  '佤族',
  '畲族',
  '高山族',
  '拉祜族',
  '水族',
  '东乡族',
  '纳西族',
  '景颇族',
  '柯尔克孜族',
  '土族',
  '达斡尔族',
  '仫佬族',
  '羌族',
  '布朗族',
  '撒拉族',
  '毛南族',
  '仡佬族',
  '锡伯族',
  '阿昌族',
  '普米族',
  '塔吉克族',
  '怒族',
  '乌孜别克族',
  '俄罗斯族',
  '鄂温克族',
  '德昂族',
  '保安族',
  '裕固族',
  '京族',
  '塔塔尔族',
  '独龙族',
  '鄂伦春族',
  '赫哲族',
  '门巴族',
  '珞巴族',
  '基诺族',
  '其他'
]

export const getAgeFromBirthDate = (birthDate?: string | null) => {
  if (!birthDate) return null

  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return null

  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  const dayDiff = today.getDate() - birth.getDate()

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) age -= 1
  return age >= 0 ? age : null
}

export const parseBirthDateFromIdCard = (idNumber?: string | null) => {
  if (!idNumber || idNumber.length !== 18) return null

  const birthDate = `${idNumber.slice(6, 10)}-${idNumber.slice(10, 12)}-${idNumber.slice(12, 14)}`
  return Number.isNaN(new Date(birthDate).getTime()) ? null : birthDate
}

export const parseGenderFromIdCard = (
  idNumber?: string | null
): Api.SystemManage.PersonListItem['gender'] => {
  if (!idNumber || idNumber.length !== 18) return null
  const genderCode = Number(idNumber.charAt(16))
  if (Number.isNaN(genderCode)) return null
  return genderCode % 2 === 1 ? '男' : '女'
}

export const getAgeFromIdCard = (idNumber?: string | null) =>
  getAgeFromBirthDate(parseBirthDateFromIdCard(idNumber))

export const validateChineseIdCard = (idNumber?: string | null) => {
  if (!idNumber) return { valid: true, message: '' }

  const normalized = idNumber.trim().toUpperCase()
  if (!/^\d{17}[\dX]$/.test(normalized)) {
    return { valid: false, message: '身份证号格式不正确' }
  }

  const birthDate = parseBirthDateFromIdCard(normalized)
  if (!birthDate) return { valid: false, message: '身份证号中的出生日期无效' }

  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
  const sum = normalized
    .slice(0, 17)
    .split('')
    .reduce((total, current, index) => total + Number(current) * weights[index], 0)

  if (checkCodes[sum % 11] !== normalized.charAt(17)) {
    return { valid: false, message: '身份证号校验位不正确' }
  }

  return { valid: true, message: '' }
}

export const getPhoneDisplay = (contacts: Api.SystemManage.PersonContactItem[] = []) => {
  if (!contacts.length) return '-'

  const primaryPhone = contacts.find(
    (item) => item.primary === 1 && item.contactType === 'phone' && item.contactValue
  )
  if (primaryPhone) return primaryPhone.contactValue

  return (
    contacts.find((item) => item.contactType === 'phone' && item.contactValue)?.contactValue || '-'
  )
}
