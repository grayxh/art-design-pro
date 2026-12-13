<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="1200px"
    :class="[
      'business-form-dialog personnel-dialog',
      { 'business-form-dialog-view personnel-dialog-view': isViewMode }
    ]"
    :close-on-click-modal="false"
    :show-close="!submitting"
    destroy-on-close
  >
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="78px"
      :hide-required-asterisk="isViewMode"
    >
      <PersonnelBasicInfo
        v-model="formData"
        v-model:gender="formGender"
        :display-age="displayFormAge"
        :is-view-mode="isViewMode"
        @id-blur="handleIdNumberBlur"
      />
      <ContactSection v-model="contactForms" :is-view-mode="isViewMode" />

      <div class="form-section">
        <div class="section-title section-title-inline">
          <span>工作信息</span>
          <span class="section-title-tip">后续完善</span>
        </div>
      </div>

      <CertificateSection
        :certificate-form="certificateForm"
        :is-view-mode="isViewMode"
        title="证书证件"
        add-text="增加证书证件"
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
  import { usePersonForm } from '../../composables/usePersonForm'
  import CertificateSection from '../../components/CertificateSection.vue'
  import ContactSection from '../../components/ContactSection.vue'
  import PersonnelBasicInfo from './PersonnelBasicInfo.vue'

  defineOptions({ name: 'PersonnelFormDialog' })

  const emit = defineEmits<{ success: [] }>()
  const {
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
    handleSubmit: submitForm
  } = usePersonForm()

  const handleSubmit = async () => {
    if (await submitForm()) emit('success')
  }

  defineExpose({ open })
</script>

<style lang="scss" scoped>
  @use '../../styles/form-dialog';
  @use '../../styles/form-sections';
</style>
