<template>
  <div class="form-section">
    <div class="section-title">收款账户</div>
    <div
      v-for="(receiptAccount, index) in accounts"
      :key="receiptAccount._key"
      class="dynamic-card"
    >
      <div class="dynamic-card-header">
        <div class="dynamic-card-index">账户 {{ index + 1 }}</div>
        <ElButton v-if="index > 0 && !isViewMode" type="danger" link @click="handleRemove(index)">
          删除
        </ElButton>
      </div>
      <ElRow :gutter="10">
        <ElCol :span="6">
          <ElFormItem
            class="compact-form-item"
            label="户名"
            :prop="`receiptAccounts.${index}.accountName`"
            :rules="[{ required: true, message: '请输入收款户名', trigger: 'blur' }]"
          >
            <ElInput
              v-model="receiptAccount.accountName"
              placeholder="请输入收款户名"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem
            class="compact-form-item"
            label="开户行"
            :prop="`receiptAccounts.${index}.bankName`"
            :rules="[{ required: true, message: '请输入开户银行', trigger: 'blur' }]"
          >
            <ElInput
              v-model="receiptAccount.bankName"
              placeholder="请输入开户银行"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem
            class="compact-form-item"
            label="账号"
            :prop="`receiptAccounts.${index}.accountNo`"
            :rules="[{ required: true, message: '请输入收款账号', trigger: 'blur' }]"
          >
            <ElInput
              v-model="receiptAccount.accountNo"
              placeholder="请输入收款账号"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="3">
          <ElFormItem class="compact-form-item" label="默认">
            <ElSwitch
              :model-value="receiptAccount.primary === 1"
              :disabled="isViewMode"
              @change="(value) => handlePrimaryChange(index, Boolean(value))"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="3">
          <ElFormItem class="compact-form-item" label="状态">
            <ElSelect v-model="receiptAccount.status" class="w-full" :disabled="isViewMode">
              <ElOption label="启用" :value="1" />
              <ElOption label="停用" :value="0" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem class="compact-form-item" label="开户支行">
            <ElInput
              v-model="receiptAccount.bankBranchName"
              placeholder="请输入开户支行"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem class="compact-form-item" label="联行号">
            <ElInput
              v-model="receiptAccount.unionBankNo"
              placeholder="请输入联行号"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem class="compact-form-item" label="备注">
            <ElInput
              v-model="receiptAccount.remark"
              placeholder="请输入备注"
              clearable
              :disabled="isViewMode"
            />
          </ElFormItem>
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
      增加收款账户
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import type { ReceiptAccountFormItem } from '../../types/form'

  defineOptions({ name: 'ReceiptAccountSection' })

  const accounts = defineModel<ReceiptAccountFormItem[]>({ required: true })
  const props = withDefaults(
    defineProps<{
      companyName?: string
      isViewMode: boolean
    }>(),
    { companyName: '' }
  )

  let keySeed = 0

  const createReceiptAccountFormItem = (
    init?: Partial<Api.SystemManage.CompanyReceiptAccountSubmitItem>
  ): ReceiptAccountFormItem => ({
    _key: `receipt_account_${++keySeed}`,
    id: init?.id,
    accountName: init?.accountName || '',
    bankName: init?.bankName || '',
    bankBranchName: init?.bankBranchName || null,
    accountNo: init?.accountNo || '',
    unionBankNo: init?.unionBankNo || null,
    primary: init?.primary ?? 0,
    status: init?.status ?? 1,
    remark: init?.remark ?? null
  })

  const handlePrimaryChange = (index: number, value: boolean) => {
    const current = accounts.value[index]
    if (!current) return

    if (!value) {
      current.primary = 0
      return
    }

    accounts.value.forEach((item, itemIndex) => {
      item.primary = itemIndex === index ? 1 : 0
    })
  }

  const handleAdd = () => {
    accounts.value.push(createReceiptAccountFormItem({ accountName: props.companyName || '' }))
  }

  const handleRemove = (index: number) => {
    accounts.value.splice(index, 1)

    if (accounts.value.length && !accounts.value.some((item) => item.primary === 1)) {
      accounts.value[0].primary = 1
    }
  }
</script>

<style lang="scss" scoped>
  @use '../../styles/form-sections';
</style>
