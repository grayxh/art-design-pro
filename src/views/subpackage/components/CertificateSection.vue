<template>
  <div class="form-section">
    <div class="section-title">{{ title }}</div>
    <div
      v-for="(certificate, index) in certificateForms"
      :key="certificate._key"
      class="dynamic-card"
    >
      <div class="dynamic-card-header">
        <div class="dynamic-card-index">证件 {{ index + 1 }}</div>
        <ElButton
          v-if="index > 0 && !isViewMode"
          type="danger"
          link
          @click="certificateForm.handleRemoveCertificate(index)"
        >
          删除
        </ElButton>
      </div>
      <ElRow :gutter="10">
        <ElCol :span="7">
          <ElFormItem
            label="类型"
            :prop="`certificates.${index}.certificateTypeId`"
            :rules="[{ required: true, message: '请选择证件类型', trigger: 'change' }]"
          >
            <ElInput
              v-if="isViewMode"
              :model-value="certificate.certificateTypeName || '-'"
              disabled
            />
            <ElSelect
              v-else
              :model-value="certificate.certificateTypeId || undefined"
              placeholder="请选择证件类型"
              class="w-full"
              filterable
              clearable
              :loading="certificateTypeLoading"
              @change="(value) => certificateForm.handleCertificateTypeChange(index, Number(value))"
            >
              <ElOption
                v-for="item in certificateTypeOptions"
                :key="item.id"
                :label="item.dictValue"
                :value="item.id"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="8">
          <ElFormItem label="证书编号">
            <ElInput
              v-model="certificate.certNumber"
              placeholder="请输入证书编号"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="5">
          <ElFormItem label="状态">
            <ElSelect v-model="certificate.status" class="w-full" :disabled="isViewMode">
              <ElOption label="有效" :value="1" />
              <ElOption label="无效" :value="0" />
              <ElOption label="已过期" :value="2" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="8">
          <ElFormItem label="发证机关">
            <ElInput
              v-model="certificate.issuingAuthority"
              placeholder="请输入发证机关"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="5">
          <ElFormItem label="发证日期">
            <ElDatePicker
              v-model="certificate.issueDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择发证日期"
              class="w-full"
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="5">
          <ElFormItem label="失效日期">
            <ElDatePicker
              v-model="certificate.expiryDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择失效日期"
              class="w-full"
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem label="备注">
            <ElInput
              v-model="certificate.remark"
              placeholder="请输入备注"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>

      <div class="sub-section-title">动态字段</div>
      <ElRow v-if="certificate.templateFields.length" :gutter="10">
        <ElCol v-for="field in certificate.templateFields" :key="field.name" :span="6">
          <ElFormItem
            :label="field.label"
            :prop="`certificates.${index}.dynamicFields.${field.name}`"
            :rules="certificateForm.buildDynamicFieldRules(field)"
          >
            <ElSelect
              v-if="field.type === 'select'"
              :model-value="certificateForm.getDynamicFieldValue(certificate, field.name)"
              :placeholder="field.placeholder || `请选择${field.label}`"
              class="w-full"
              clearable
              :disabled="isViewMode"
              @change="
                (value) =>
                  certificateForm.setDynamicFieldValue(
                    certificate,
                    field.name,
                    value as string | undefined
                  )
              "
            >
              <ElOption
                v-for="option in field.options || []"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </ElSelect>
            <ElInput
              v-else
              :model-value="certificateForm.getDynamicFieldValue(certificate, field.name)"
              :placeholder="field.placeholder || `请输入${field.label}`"
              clearable
              :disabled="isViewMode"
              @input="
                (value) => certificateForm.setDynamicFieldValue(certificate, field.name, value)
              "
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <div v-else class="compact-empty">当前证件类型未配置动态字段</div>

      <div class="sub-section-title">附件上传</div>
      <div class="upload-area upload-area-inline">
        <ElUpload
          v-if="!isViewMode"
          multiple
          :auto-upload="false"
          :show-file-list="false"
          :on-change="(uploadFile) => certificateForm.handleUploadFileChange(index, uploadFile)"
        >
          <ElButton type="primary" plain :loading="certificate.uploading">上传文件</ElButton>
        </ElUpload>

        <div v-if="certificate.fileList.length" class="uploaded-file-list">
          <div
            v-for="fileItem in certificate.fileList"
            :key="fileItem.id"
            class="uploaded-file-item"
          >
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-medium text-g-900">{{ fileItem.name }}</div>
              <div class="mt-1 text-xs text-g-500">
                {{ certificateForm.formatFileSize(fileItem.size) }}
                <span v-if="fileItem.ext"> · {{ fileItem.ext }}</span>
              </div>
            </div>
            <ElButton
              v-if="!isViewMode"
              type="danger"
              link
              @click="certificateForm.handleRemoveUploadedFile(index, fileItem.id)"
            >
              删除
            </ElButton>
          </div>
        </div>
        <div v-else class="compact-empty compact-empty-inline">暂无已上传文件</div>
      </div>
    </div>
    <ElButton
      v-if="!isViewMode"
      type="primary"
      plain
      size="small"
      class="section-add-btn"
      @click="certificateForm.handleAddCertificate"
    >
      <ElIcon><Plus /></ElIcon>
      {{ addText }}
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import type { useCertificateForm } from '../composables/useCertificateForm'

  defineOptions({ name: 'CertificateSection' })

  const props = withDefaults(
    defineProps<{
      certificateForm: ReturnType<typeof useCertificateForm>
      isViewMode: boolean
      title?: string
      addText?: string
    }>(),
    {
      title: '证件证书',
      addText: '增加证件证书'
    }
  )

  const certificateForms = computed(() => props.certificateForm.certificateForms.value)
  const certificateTypeOptions = computed(() => props.certificateForm.certificateTypeOptions.value)
  const certificateTypeLoading = computed(() => props.certificateForm.certificateTypeLoading.value)
</script>

<style lang="scss" scoped>
  @use '../styles/form-sections';
</style>
