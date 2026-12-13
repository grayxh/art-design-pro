import type { FormInstance, FormRules } from 'element-plus'
import { fetchAddCompany, fetchEditCompany, fetchGetCompanyDetail } from '@/api/company'
import { useCertificateForm } from './useCertificateForm'
import { createContactFormItem, normalizeContactForms } from '../contactForm'
import type { FormDialogMode, ReceiptAccountFormItem } from '../types/form'

type CompanyItem = Api.SystemManage.CompanyListItem

export function useCompanyForm() {
  const formRef = ref<FormInstance>()
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增企业')
  const dialogMode = ref<FormDialogMode>('add')
  const currentEditId = ref<number | null>(null)
  const submitting = ref(false)

  const formData = reactive<Api.SystemManage.CompanySubmitParams>({
    name: '',
    shortName: '',
    creditCode: null,
    taxpayerScale: null,
    admissionCode: null,
    admissionStatus: 'pending',
    registeredCapital: null,
    establishDate: null,
    status: null,
    businessScope: null,
    registeredAddress: null,
    officeAddress: null,
    remark: null,
    contacts: [],
    certificates: [],
    receiptAccounts: []
  })

  const contactForms = ref<ReturnType<typeof createContactFormItem>[]>([])
  const receiptAccountForms = ref<ReceiptAccountFormItem[]>([])

  const certificateForm = useCertificateForm({
    typeCode: 'company_documents',
    uploadBusinessType: 'company_documents'
  })
  const {
    certificateForms,
    createCertificateFormItem,
    normalizeCertificateForms,
    validateCertificateDynamicFields,
    fetchCertificateTypes
  } = certificateForm

  const isViewMode = computed(() => dialogMode.value === 'view')

  const formRules: FormRules = {
    name: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
    shortName: [{ required: true, message: '请输入企业简称', trigger: 'blur' }]
  }

  const createReceiptAccountFormItem = (
    init?: Partial<Api.SystemManage.CompanyReceiptAccountSubmitItem>
  ): ReceiptAccountFormItem => ({
    _key: `receipt_account_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    id: init?.id,
    accountName: init?.accountName || formData.name || '',
    bankName: init?.bankName || '',
    bankBranchName: init?.bankBranchName || null,
    accountNo: init?.accountNo || '',
    unionBankNo: init?.unionBankNo || null,
    primary: init?.primary ?? 0,
    status: init?.status ?? 1,
    remark: init?.remark ?? null
  })

  const normalizeReceiptAccountForms = (
    accounts: Api.SystemManage.CompanyReceiptAccountItem[] = []
  ): ReceiptAccountFormItem[] => {
    if (!accounts.length) {
      return [createReceiptAccountFormItem({ primary: 1, status: 1 })]
    }

    return accounts.map((item) =>
      createReceiptAccountFormItem({
        id: item.id,
        accountName: item.accountName,
        bankName: item.bankName,
        bankBranchName: item.bankBranchName ?? null,
        accountNo: item.accountNo,
        unionBankNo: item.unionBankNo ?? null,
        primary: item.primary ?? 0,
        status: item.status ?? 1,
        remark: item.remark ?? null
      })
    )
  }

  watch(
    () => formData.name,
    (value, oldValue) => {
      const firstAccount = receiptAccountForms.value[0]
      if (!firstAccount) return
      if (
        !firstAccount.id &&
        (!firstAccount.accountName ||
          firstAccount.accountName.trim() === '' ||
          firstAccount.accountName === (oldValue ?? ''))
      ) {
        firstAccount.accountName = value?.trim() || ''
      }
    }
  )

  watch(
    contactForms,
    () => {
      formData.contacts = contactForms.value.map((item) => ({
        id: item.id,
        contactType: item.contactType,
        contactValue: item.contactValue.trim(),
        primary: item.primary ?? 0,
        status: item.status ?? 1,
        remark: item.remark?.trim() || null
      }))
    },
    { deep: true }
  )

  watch(
    receiptAccountForms,
    () => {
      formData.receiptAccounts = receiptAccountForms.value.map((item) => ({
        id: item.id,
        accountName: item.accountName.trim(),
        bankName: item.bankName.trim(),
        bankBranchName: item.bankBranchName?.trim() || null,
        accountNo: item.accountNo.trim(),
        unionBankNo: item.unionBankNo?.trim() || null,
        primary: item.primary ?? 0,
        status: item.status ?? 1,
        remark: item.remark?.trim() || null
      }))
    },
    { deep: true }
  )

  watch(
    certificateForms,
    () => {
      formData.certificates = certificateForms.value.map((item) => ({
        id: item.id,
        certificateTypeId: item.certificateTypeId,
        certificateTypeName: item.certificateTypeName,
        certNumber: item.certNumber?.trim() || null,
        issueDate: item.issueDate || null,
        expiryDate: item.expiryDate || null,
        issuingAuthority: item.issuingAuthority?.trim() || null,
        dynamicFields:
          item.dynamicFields && Object.keys(item.dynamicFields).length > 0
            ? item.dynamicFields
            : null,
        fileIds: [...item.fileIds],
        status: item.status,
        remark: item.remark?.trim() || null
      }))
    },
    { deep: true }
  )

  const resetFormData = () => {
    currentEditId.value = null
    Object.assign(formData, {
      name: '',
      shortName: '',
      creditCode: null,
      taxpayerScale: null,
      admissionCode: null,
      admissionStatus: 'pending',
      registeredCapital: null,
      establishDate: null,
      status: null,
      businessScope: null,
      registeredAddress: null,
      officeAddress: null,
      remark: null,
      contacts: [],
      certificates: [],
      receiptAccounts: []
    })

    contactForms.value = [createContactFormItem({ contactType: 'phone', primary: 1 })]
    receiptAccountForms.value = [createReceiptAccountFormItem({ primary: 1, status: 1 })]
    certificateForms.value = [createCertificateFormItem()]
  }

  const populateFormByDetail = (detail: CompanyItem) => {
    currentEditId.value = detail.id
    Object.assign(formData, {
      name: detail.name || '',
      shortName: detail.shortName || '',
      creditCode: detail.creditCode || null,
      taxpayerScale: detail.taxpayerScale || null,
      admissionCode: detail.admissionCode || null,
      admissionStatus: detail.admissionStatus || 'pending',
      registeredCapital: detail.registeredCapital || null,
      establishDate: detail.establishDate || null,
      status: detail.status || null,
      businessScope: detail.businessScope || null,
      registeredAddress: detail.registeredAddress || null,
      officeAddress: detail.officeAddress || null,
      remark: detail.remark || null,
      contacts: [],
      certificates: [],
      receiptAccounts: []
    })

    contactForms.value = normalizeContactForms(detail.contacts || [])
    receiptAccountForms.value = normalizeReceiptAccountForms(detail.receiptAccounts || [])
    certificateForms.value = normalizeCertificateForms(detail.certificates || [])
  }

  const open = async (mode: FormDialogMode, row?: CompanyItem) => {
    dialogTitle.value = mode === 'add' ? '新增企业' : mode === 'edit' ? '编辑企业' : '查看企业'
    dialogMode.value = mode
    resetFormData()

    if (!certificateForm.certificateTypeOptions.value.length) {
      await fetchCertificateTypes()
    }

    if (mode !== 'add' && row) {
      populateFormByDetail(await fetchGetCompanyDetail(row.id))
    }

    dialogVisible.value = true
  }

  const createSubmitPayload = (): Api.SystemManage.CompanySubmitParams => ({
    name: formData.name.trim(),
    shortName: formData.shortName.trim(),
    creditCode: formData.creditCode?.trim() || null,
    taxpayerScale: formData.taxpayerScale?.trim() || null,
    admissionCode: formData.admissionCode?.trim() || null,
    admissionStatus: formData.admissionStatus || null,
    registeredCapital: formData.registeredCapital?.trim() || null,
    establishDate: formData.establishDate || null,
    status: formData.status?.trim() || null,
    businessScope: formData.businessScope?.trim() || null,
    registeredAddress: formData.registeredAddress?.trim() || null,
    officeAddress: formData.officeAddress?.trim() || null,
    remark: formData.remark?.trim() || null,
    contacts: formData.contacts.map((item) => ({ ...item })),
    certificates: formData.certificates.map((item) => ({
      ...item,
      dynamicFields: item.dynamicFields ? { ...item.dynamicFields } : null,
      fileIds: [...item.fileIds]
    })),
    receiptAccounts: formData.receiptAccounts.map((item) => ({ ...item }))
  })

  const handleSubmit = async () => {
    if (!formRef.value) return false

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return false
    if (!validateCertificateDynamicFields()) return false

    submitting.value = true

    try {
      const payload = createSubmitPayload()
      if (dialogMode.value === 'edit' && currentEditId.value != null) {
        await fetchEditCompany(currentEditId.value, payload)
      } else {
        await fetchAddCompany(payload)
      }

      dialogVisible.value = false
      return true
    } finally {
      submitting.value = false
    }
  }

  return {
    formRef,
    formData,
    formRules,
    dialogVisible,
    dialogTitle,
    dialogMode,
    submitting,
    isViewMode,
    contactForms,
    receiptAccountForms,
    certificateForm,
    open,
    handleSubmit
  }
}
