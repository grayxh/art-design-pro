<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="1280px"
    :class="[
      'business-form-dialog company-dialog',
      { 'business-form-dialog-view company-dialog-view': isViewMode }
    ]"
    :close-on-click-modal="false"
    :show-close="!submitting"
    destroy-on-close
  >
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="88px"
      :hide-required-asterisk="isViewMode"
    >
      <CompanyBasicInfo v-model="formData" :is-view-mode="isViewMode" />
      <ContactSection v-model="contactForms" :is-view-mode="isViewMode" />
      <ReceiptAccountSection
        v-model="receiptAccountForms"
        :company-name="formData.name"
        :is-view-mode="isViewMode"
      />
      <CertificateSection
        :certificate-form="certificateForm"
        :is-view-mode="isViewMode"
        title="证件证书"
        add-text="增加证件证书"
      />
    </ElForm>

    <template #footer>
      <ElButton @click="dialogVisible = false">{{ isViewMode ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!isViewMode" type="primary" :loading="submitting" @click="handleSubmit">
        确定
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { useCompanyForm } from '../../composables/useCompanyForm'
  import CertificateSection from '../../components/CertificateSection.vue'
  import ContactSection from '../../components/ContactSection.vue'
  import CompanyBasicInfo from './CompanyBasicInfo.vue'
  import ReceiptAccountSection from './ReceiptAccountSection.vue'

  defineOptions({ name: 'CompanyFormDialog' })

  const emit = defineEmits<{ success: [] }>()
  const {
    formRef,
    formData,
    formRules,
    dialogVisible,
    dialogTitle,
    submitting,
    isViewMode,
    contactForms,
    receiptAccountForms,
    certificateForm,
    open,
    handleSubmit: submitForm
  } = useCompanyForm()

  const handleSubmit = async () => {
    if (await submitForm()) emit('success')
  }

  defineExpose({ open })
</script>

<style lang="scss" scoped>
  @use '../../styles/form-dialog';
</style>
