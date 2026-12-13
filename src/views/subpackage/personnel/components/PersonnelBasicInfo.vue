<template>
  <div class="form-section">
    <div class="section-title">基本信息</div>
    <ElRow :gutter="10">
      <ElCol :span="7">
        <ElFormItem label="姓名" prop="name">
          <ElInput
            v-model="formData.name"
            placeholder="请输入姓名"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="4">
        <ElFormItem label="性别" prop="gender">
          <ElSelect
            v-model="gender"
            placeholder="请选择性别"
            class="w-full"
            clearable
            :disabled="isViewMode"
          >
            <ElOption
              v-for="item in genderOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
      </ElCol>
      <ElCol :span="3">
        <ElFormItem label="年龄">
          <ElInput :model-value="displayAge" disabled />
        </ElFormItem>
      </ElCol>
      <ElCol :span="5">
        <ElFormItem label="出生日期" prop="birthDate">
          <ElDatePicker
            v-model="formData.birthDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择出生日期"
            class="w-full"
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="5">
        <ElFormItem label="民族" prop="nation">
          <ElSelect
            v-model="formData.nation"
            placeholder="请选择民族"
            class="w-full"
            filterable
            clearable
            :disabled="isViewMode"
          >
            <ElOption v-for="item in nationOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
      </ElCol>
      <ElCol :span="9">
        <ElFormItem label="身份证号" prop="idNumber">
          <ElInput
            v-model="formData.idNumber"
            placeholder="请输入身份证号"
            clearable
            :disabled="isViewMode"
            @blur="emit('idBlur')"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="10">
        <ElFormItem label="住址" prop="address">
          <ElInput
            v-model="formData.address"
            placeholder="请输入住址"
            clearable
            :disabled="isViewMode"
          />
        </ElFormItem>
      </ElCol>
      <ElCol :span="24">
        <ElFormItem label="备注" prop="remark">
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
  import { nationOptions } from '../../personUtils'

  defineOptions({ name: 'PersonnelBasicInfo' })

  const formData = defineModel<Api.SystemManage.PersonSubmitParams>({ required: true })
  const gender = defineModel<Api.SystemManage.PersonSubmitParams['gender']>('gender', {
    default: null
  })
  defineProps<{
    displayAge: string
    isViewMode: boolean
  }>()
  const emit = defineEmits<{ idBlur: [] }>()

  const genderOptions = [
    { label: '男', value: '男' },
    { label: '女', value: '女' }
  ]
</script>

<style lang="scss" scoped>
  @use '../../styles/form-sections';
</style>
