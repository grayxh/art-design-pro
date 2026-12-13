<template>
  <div class="form-section">
    <div class="section-title">联系方式</div>
    <div v-for="(contact, index) in forms" :key="contact._key" class="dynamic-card">
      <ElRow :gutter="10">
        <ElCol :span="4">
          <ElFormItem
            class="compact-form-item"
            label="类型"
            :prop="`contacts.${index}.contactType`"
            :rules="[{ required: true, message: '请选择联系方式类型', trigger: 'change' }]"
          >
            <ElSelect
              v-model="contact.contactType"
              placeholder="请选择类型"
              class="w-full"
              :disabled="isViewMode"
            >
              <ElOption
                v-for="item in contactTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="7">
          <ElFormItem
            class="compact-form-item"
            label="联系方式"
            :prop="`contacts.${index}.contactValue`"
            :rules="[{ required: true, message: '请输入联系方式', trigger: 'blur' }]"
          >
            <ElInput
              v-model="contact.contactValue"
              placeholder="请输入联系方式"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="3">
          <ElFormItem class="compact-form-item" label="主要">
            <ElSwitch
              :model-value="contact.primary === 1"
              :disabled="isViewMode"
              @change="(value) => handlePrimaryChange(index, Boolean(value))"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="4">
          <ElFormItem class="compact-form-item" label="状态">
            <ElSelect v-model="contact.status" class="w-full" :disabled="isViewMode">
              <ElOption label="有效" :value="1" />
              <ElOption label="无效" :value="0" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="4">
          <ElFormItem class="compact-form-item" label="备注">
            <ElInput
              v-model="contact.remark"
              placeholder="请输入备注"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="2" class="contact-action-col">
          <ElButton v-if="index > 0 && !isViewMode" type="danger" link @click="handleRemove(index)">
            删除
          </ElButton>
        </ElCol>
      </ElRow>
    </div>
    <ElButton
      v-if="!isViewMode"
      type="primary"
      plain
      size="small"
      class="section-add-btn"
      @click="handleAdd"
    >
      <ElIcon><Plus /></ElIcon>
      增加联系方式
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import { createContactFormItem } from '../contactForm'
  import type { ContactFormItem } from '../types/form'

  defineOptions({ name: 'ContactSection' })

  const forms = defineModel<ContactFormItem[]>({ required: true })
  const isViewMode = defineModel<boolean>('isViewMode', { default: false })

  const contactTypeOptions = [
    { label: '电话', value: 'phone' },
    { label: '邮箱', value: 'mail' },
    { label: '微信', value: 'wechat' },
    { label: 'QQ', value: 'qq' },
    { label: '其他', value: 'other' }
  ]

  const handlePrimaryChange = (index: number, value: boolean) => {
    const current = forms.value[index]
    if (!current) return

    if (!value) {
      forms.value = forms.value.map((item, itemIndex) =>
        itemIndex === index ? { ...item, primary: 0 } : item
      )
      return
    }

    forms.value = forms.value.map((item, itemIndex) => ({
      ...item,
      primary: item.contactType === current.contactType && itemIndex === index ? 1 : 0
    }))
  }

  const handleAdd = () => {
    forms.value = [...forms.value, createContactFormItem()]
  }

  const handleRemove = (index: number) => {
    const removed = forms.value[index]
    const next = forms.value.filter((_, itemIndex) => itemIndex !== index)

    if (
      removed &&
      next.length &&
      !next.some((item) => item.contactType === removed.contactType && item.primary === 1)
    ) {
      const firstIndex = next.findIndex((item) => item.contactType === removed.contactType)
      next[firstIndex] = { ...next[firstIndex], primary: 1 }
    }

    forms.value = next
  }
</script>

<style lang="scss" scoped>
  @use '../styles/form-sections';
</style>
