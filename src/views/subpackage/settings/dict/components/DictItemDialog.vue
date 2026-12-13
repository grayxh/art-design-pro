<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="780px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="pr-4">
        <ElFormItem label="所属类型">
          <ElInput :model-value="typeName || '-'" disabled />
        </ElFormItem>
        <ElFormItem label="字典键" prop="dictKey">
          <ElInput
            v-model="formData.dictKey"
            placeholder="请输入字典键"
            clearable
            :disabled="mode !== 'add'"
          />
        </ElFormItem>
        <ElFormItem label="字典值" prop="dictValue">
          <ElInput
            v-model="formData.dictValue"
            placeholder="请输入字典值"
            clearable
            :disabled="isDetail"
          />
        </ElFormItem>
        <ElFormItem label="父级ID" prop="parentId">
          <ElInputNumber
            v-model="formData.parentId"
            :min="0"
            class="w-full"
            controls-position="right"
            :disabled="isDetail"
          />
        </ElFormItem>
        <ElFormItem label="排序" prop="sortOrder">
          <ElInputNumber
            v-model="formData.sortOrder"
            :min="0"
            class="w-full"
            controls-position="right"
            :disabled="isDetail"
          />
        </ElFormItem>
        <ElFormItem label="颜色" prop="color">
          <ElInput
            v-model="formData.color"
            placeholder="例如 #409EFF"
            clearable
            :disabled="isDetail"
          />
        </ElFormItem>
        <ElFormItem label="标签类型" prop="tagType">
          <ElSelect
            v-model="formData.tagType"
            placeholder="请选择标签类型"
            class="w-full"
            clearable
            :disabled="isDetail"
          >
            <ElOption label="主要" value="primary" />
            <ElOption label="成功" value="success" />
            <ElOption label="警告" value="warning" />
            <ElOption label="危险" value="danger" />
            <ElOption label="信息" value="info" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态" prop="status">
          <ElRadioGroup v-model="formData.status" :disabled="isDetail">
            <ElRadio :value="1">启用</ElRadio>
            <ElRadio :value="0">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>

        <ElDivider content-position="left">表单模板（可选）</ElDivider>
        <TemplateFieldEditor
          v-model="templateFields"
          :disabled="isDetail"
          label-placeholder="如：证件编号"
          name-placeholder="如：cert_no"
        />

        <ElFormItem label="备注" prop="remark" class="mt-4">
          <ElInput
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            :disabled="isDetail"
          />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>

    <template #footer>
      <ElButton @click="dialogVisible = false">{{ isDetail ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!isDetail" type="primary" :loading="submitting" @click="handleSubmit">
        确定
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchAddDict, fetchEditDict, fetchGetDictDetail } from '@/api/dict'
  import TemplateFieldEditor from './TemplateFieldEditor.vue'
  import { buildFormTemplate, parseTemplateToFields } from './templateFields'
  import type { TemplateFieldRow } from './templateFields'

  defineOptions({ name: 'DictItemDialog' })

  const props = defineProps<{
    typeId: number | null
    typeName?: string | null
  }>()
  const emit = defineEmits<{ success: [] }>()
  const dialogVisible = ref(false)
  const mode = ref<'add' | 'edit' | 'detail'>('add')
  const currentItemId = ref<number | null>(null)
  const submitting = ref(false)
  const formRef = ref<FormInstance>()
  const templateFields = ref<TemplateFieldRow[]>([])

  const formData = reactive<Api.SystemManage.DictItemSubmitParams>({
    typeId: 0,
    dictKey: '',
    dictValue: '',
    sortOrder: 0,
    parentId: 0,
    color: null,
    tagType: null,
    formTemplate: null,
    status: 1,
    remark: null
  })

  const formRules: FormRules = {
    dictKey: [{ required: true, message: '请输入字典键', trigger: 'blur' }],
    dictValue: [{ required: true, message: '请输入字典值', trigger: 'blur' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }]
  }

  const isDetail = computed(() => mode.value === 'detail')
  const dialogTitle = computed(() => {
    if (mode.value === 'add') return '新增字典项'
    if (mode.value === 'edit') return '编辑字典项'
    return '字典项详情'
  })

  const resetForm = () => {
    Object.assign(formData, {
      typeId: props.typeId || 0,
      dictKey: '',
      dictValue: '',
      sortOrder: 0,
      parentId: 0,
      color: null,
      tagType: null,
      formTemplate: null,
      status: 1,
      remark: null
    })
    templateFields.value = []
  }

  const open = async (
    nextMode: 'add' | 'edit' | 'detail',
    item?: Api.SystemManage.DictItemItem
  ) => {
    if (nextMode === 'add' && !props.typeId) return

    mode.value = nextMode
    currentItemId.value = nextMode === 'add' ? null : (item?.id ?? null)
    resetForm()

    if (nextMode !== 'add' && item) {
      const detail = await fetchGetDictDetail(item.id)
      Object.assign(formData, {
        typeId: detail.typeId,
        dictKey: detail.dictKey,
        dictValue: detail.dictValue,
        sortOrder: detail.sortOrder,
        parentId: detail.parentId,
        color: detail.color,
        tagType: detail.tagType,
        formTemplate: detail.formTemplate,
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
      formData.formTemplate = buildFormTemplate(templateFields.value)
      if (mode.value === 'add') {
        await fetchAddDict(formData)
      } else if (currentItemId.value != null) {
        await fetchEditDict(currentItemId.value, formData)
      }

      dialogVisible.value = false
      emit('success')
    } finally {
      submitting.value = false
    }
  }

  defineExpose({ open })
</script>
