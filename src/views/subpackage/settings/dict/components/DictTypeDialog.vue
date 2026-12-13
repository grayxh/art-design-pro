<template>
  <ElDialog
    v-model="dialogVisible"
    :title="mode === 'add' ? '新增字典类型' : '编辑字典类型'"
    width="780px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="pr-4">
        <ElRow :gutter="16">
          <ElCol :span="12">
            <ElFormItem label="类型名称" prop="typeName">
              <ElInput v-model="formData.typeName" placeholder="请输入类型名称" clearable />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="类型编码" prop="typeCode">
              <ElInput
                v-model="formData.typeCode"
                placeholder="例如 gender / nation"
                clearable
                :disabled="mode === 'edit'"
              />
            </ElFormItem>
          </ElCol>
        </ElRow>

        <ElFormItem label="排序" prop="sortOrder">
          <ElInputNumber
            v-model="formData.sortOrder"
            :min="0"
            class="w-full"
            controls-position="right"
          />
        </ElFormItem>

        <ElFormItem label="状态" prop="status">
          <ElRadioGroup v-model="formData.status">
            <ElRadio :value="1">启用</ElRadio>
            <ElRadio :value="0">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>

        <ElDivider content-position="left">表单模板（可选）</ElDivider>
        <TemplateFieldEditor v-model="templateFields" />

        <ElFormItem label="备注" prop="remark" class="mt-4">
          <ElInput v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>

    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ElButton type="primary" :loading="submitting" @click="handleSubmit">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchAddDictType, fetchEditDictType, fetchGetDictTypeDetail } from '@/api/dict'
  import TemplateFieldEditor from './TemplateFieldEditor.vue'
  import { buildFormTemplate, parseTemplateToFields } from './templateFields'
  import type { TemplateFieldRow } from './templateFields'

  defineOptions({ name: 'DictTypeDialog' })

  const emit = defineEmits<{ success: [] }>()
  const dialogVisible = ref(false)
  const mode = ref<'add' | 'edit'>('add')
  const currentEditId = ref<number | null>(null)
  const submitting = ref(false)
  const formRef = ref<FormInstance>()
  const templateFields = ref<TemplateFieldRow[]>([])

  const formData = reactive({
    typeCode: '',
    typeName: '',
    sortOrder: 0,
    status: 1 as 0 | 1,
    remark: null as string | null
  })

  const formRules: FormRules = {
    typeName: [{ required: true, message: '请输入类型名称', trigger: 'blur' }],
    typeCode: [{ required: true, message: '请输入类型编码', trigger: 'blur' }]
  }

  const resetForm = () => {
    Object.assign(formData, {
      typeCode: '',
      typeName: '',
      sortOrder: 0,
      status: 1,
      remark: null
    })
    templateFields.value = []
  }

  const open = async (nextMode: 'add' | 'edit', item?: Api.SystemManage.DictTypeItem) => {
    mode.value = nextMode
    currentEditId.value = nextMode === 'edit' ? (item?.id ?? null) : null
    resetForm()

    if (nextMode === 'edit' && item) {
      const detail = await fetchGetDictTypeDetail(item.id)
      Object.assign(formData, {
        typeCode: detail.typeCode,
        typeName: detail.typeName,
        sortOrder: detail.sortOrder,
        status: detail.status,
        remark: detail.remark
      })
      templateFields.value = parseTemplateToFields(detail.formTemplate)
    }

    dialogVisible.value = true
  }

  const handleSubmit = async () => {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    submitting.value = true
    try {
      const payload: Api.SystemManage.DictTypeSubmitParams = {
        ...formData,
        formTemplate: buildFormTemplate(templateFields.value)
      }
      if (mode.value === 'add') {
        await fetchAddDictType(payload)
      } else if (currentEditId.value != null) {
        await fetchEditDictType(currentEditId.value, payload)
      }

      dialogVisible.value = false
      emit('success')
    } finally {
      submitting.value = false
    }
  }

  defineExpose({ open })
</script>
