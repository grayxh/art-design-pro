<template>
  <div class="form-section">
    <div class="section-title">基本信息</div>
    <ElRow :gutter="10">
      <ElCol :span="8">
        <ElFormItem label="企业名称" prop="name">
          <ElInput
            v-model="formData.name"
            placeholder="请输入企业名称"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="企业简称" prop="shortName">
          <ElInput
            v-model="formData.shortName"
            placeholder="请输入企业简称"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="10">
        <ElFormItem label="统一信用代码" prop="creditCode">
          <ElInput
            v-model="formData.creditCode"
            placeholder="请输入统一社会信用代码"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="纳税人规模">
          <ElSelect
            v-model="formData.taxpayerScale"
            placeholder="请选择纳税人规模"
            class="w-full"
            clearable
            :disabled="isViewMode"
          >
            <ElOption
              v-for="item in taxpayerScaleOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </ElSelect>
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="准入号">
          <ElInput
            v-model="formData.admissionCode"
            placeholder="请输入准入号"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="准入状态">
          <ElSelect
            v-model="formData.admissionStatus"
            placeholder="请选择准入状态"
            class="w-full"
            clearable
            :disabled="isViewMode"
          >
            <ElOption
              v-for="item in admissionStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="注册资本">
          <ElInput
            v-model="formData.registeredCapital"
            placeholder="请输入注册资本"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="成立日期">
          <ElDatePicker
            v-model="formData.establishDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择成立日期"
            class="w-full"
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="6">
        <ElFormItem label="经营状态">
          <ElInput
            v-model="formData.status"
            placeholder="请输入经营状态"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="12">
        <ElFormItem label="注册地址">
          <ElInput
            v-model="formData.registeredAddress"
            placeholder="请输入注册地址"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="12">
        <ElFormItem label="办公地址">
          <ElInput
            v-model="formData.officeAddress"
            placeholder="请输入办公地址"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="24">
        <ElFormItem label="经营范围">
          <ElInput
            v-model="formData.businessScope"
            type="textarea"
            :rows="2"
            placeholder="请输入经营范围"
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="24">
        <ElFormItem label="备注">
          <ElInput
            v-model="formData.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
    </ElRow>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'CompanyBasicInfo' })

  const formData = defineModel<Api.SystemManage.CompanySubmitParams>({ required: true })
  defineProps<{ isViewMode: boolean }>()

  const admissionStatusOptions = [
    { label: '已准入', value: 'enabled' as const },
    { label: '待准入', value: 'pending' as const },
    { label: '已停用', value: 'disabled' as const }
  ]

  const taxpayerScaleOptions = ['一般纳税人', '小规模纳税人']
</script>

<style lang="scss" scoped>
  @use '../../styles/form-sections';
</style>
