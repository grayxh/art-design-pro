export type FormDialogMode = 'add' | 'edit' | 'view'

export interface ContactFormItem extends Api.SystemManage.PersonContactSubmitItem {
  _key: string
}

export interface ReceiptAccountFormItem extends Api.SystemManage.CompanyReceiptAccountSubmitItem {
  _key: string
}
