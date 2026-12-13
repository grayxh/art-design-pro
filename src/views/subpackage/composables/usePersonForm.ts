import type { FormInstance, FormRules } from 'element-plus'
import { fetchAddPerson, fetchEditPerson, fetchGetPersonDetail } from '@/api/person'
import { createContactFormItem, normalizeContactForms } from '../contactForm'
import {
  getAgeFromBirthDate,
  getAgeFromIdCard,
  parseBirthDateFromIdCard,
  parseGenderFromIdCard,
  validateChineseIdCard
} from '../personUtils'
import { useCertificateForm } from './useCertificateForm'
import type { FormDialogMode } from '../types/form'

type PersonItem = Api.SystemManage.PersonListItem & { age?: number | null }
type PersonDetail = PersonItem & {
  certificates?: Api.SystemManage.PersonCertificateSubmitItem[]
}

export function usePersonForm() {
  const formRef = ref<FormInstance>()
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增人员')
  const dialogMode = ref<FormDialogMode>('add')
  const currentEditId = ref<number | null>(null)
  const submitting = ref(false)

  const formData = reactive<Api.SystemManage.PersonSubmitParams>({
    name: '',
    idNumber: null,
    gender: null,
    nation: null,
    birthDate: null,
    address: null,
    remark: null,
    contacts: [],
    certificates: []
  })
  const contactForms = ref<ReturnType<typeof createContactFormItem>[]>([])

  const certificateForm = useCertificateForm({
    typeCode: 'personal_documents',
    uploadBusinessType: 'personal_documents'
  })
  const {
    certificateForms,
    createCertificateFormItem,
    normalizeCertificateForms,
    validateCertificateDynamicFields,
    fetchCertificateTypes
  } = certificateForm

  const formRules: FormRules = {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    idNumber: [
      {
        validator: (_rule, value, callback) => {
          if (!value) {
            callback()
            return
          }

          const result = validateChineseIdCard(value)
          if (!result.valid) {
            callback(new Error(result.message))
            return
          }
          callback()
        },
        trigger: 'blur'
      }
    ]
  }

  const formGender = computed({
    get: () => formData.gender ?? undefined,
    set: (value) => {
      formData.gender = (value ?? null) as Api.SystemManage.PersonSubmitParams['gender']
    }
  })

  const displayFormAge = computed(() => {
    const age = getAgeFromBirthDate(formData.birthDate) ?? getAgeFromIdCard(formData.idNumber)
    return age == null ? '-' : String(age)
  })

  const isViewMode = computed(() => dialogMode.value === 'view')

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
        fileIds: [...item.fileIds]
      }))
    },
    { deep: true }
  )

  const resetFormData = () => {
    currentEditId.value = null
    Object.assign(formData, {
      name: '',
      idNumber: null,
      gender: null,
      nation: null,
      birthDate: null,
      address: null,
      remark: null,
      contacts: [],
      certificates: []
    })

    contactForms.value = [createContactFormItem({ contactType: 'phone', primary: 1 })]
    certificateForms.value = [createCertificateFormItem()]
  }

  const populateFormByDetail = (detail: PersonDetail) => {
    currentEditId.value = detail.id
    Object.assign(formData, {
      name: detail.name || '',
      idNumber: detail.idNumber || null,
      gender: detail.gender || null,
      nation: detail.nation || null,
      birthDate: detail.birthDate || null,
      address: detail.address || null,
      remark: detail.remark || null,
      contacts: [],
      certificates: []
    })

    contactForms.value = normalizeContactForms(detail.contacts || [])
    certificateForms.value = normalizeCertificateForms(detail.certificates || [])
  }

  const handleIdNumberBlur = () => {
    if (!formData.idNumber) return

    const result = validateChineseIdCard(formData.idNumber)
    if (!result.valid) return

    if (!formData.birthDate) {
      formData.birthDate = parseBirthDateFromIdCard(formData.idNumber)
    }
    if (!formData.gender) {
      formData.gender = parseGenderFromIdCard(formData.idNumber)
    }
  }

  const open = async (mode: FormDialogMode, row?: PersonItem) => {
    dialogTitle.value = mode === 'add' ? '新增人员' : mode === 'edit' ? '编辑人员' : '查看人员'
    dialogMode.value = mode
    resetFormData()

    if (!certificateForm.certificateTypeOptions.value.length) {
      await fetchCertificateTypes()
    }

    if (mode !== 'add' && row) {
      populateFormByDetail((await fetchGetPersonDetail(row.id)) as PersonDetail)
    }

    dialogVisible.value = true
  }

  const createSubmitPayload = (): Api.SystemManage.PersonSubmitParams => ({
    ...formData,
    contacts: formData.contacts.map((item) => ({ ...item })),
    certificates: formData.certificates.map((item) => ({
      ...item,
      dynamicFields: item.dynamicFields ? { ...item.dynamicFields } : null,
      fileIds: [...item.fileIds]
    }))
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
        await fetchEditPerson(currentEditId.value, payload)
      } else {
        await fetchAddPerson(payload)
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
    formGender,
    displayFormAge,
    dialogVisible,
    dialogTitle,
    submitting,
    isViewMode,
    contactForms,
    certificateForm,
    handleIdNumberBlur,
    open,
    handleSubmit
  }
}
