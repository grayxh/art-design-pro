import type { ContactFormItem } from './types/form'

let keySeed = 0

export const createContactFormItem = (
  init?: Partial<Api.SystemManage.PersonContactSubmitItem>
): ContactFormItem => ({
  _key: `contact_${++keySeed}`,
  contactType: init?.contactType || 'phone',
  contactValue: init?.contactValue || '',
  primary: init?.primary ?? 0,
  status: init?.status ?? 1,
  remark: init?.remark ?? null,
  id: init?.id
})

export const normalizeContactForms = (
  contacts: Api.SystemManage.PersonContactItem[] = []
): ContactFormItem[] => {
  if (!contacts.length) {
    return [createContactFormItem({ contactType: 'phone', primary: 1 })]
  }

  return contacts.map((item) =>
    createContactFormItem({
      id: item.id,
      contactType: item.contactType,
      contactValue: item.contactValue,
      primary: item.primary ?? 0,
      status: item.status ?? 1,
      remark: item.remark ?? null
    })
  )
}
