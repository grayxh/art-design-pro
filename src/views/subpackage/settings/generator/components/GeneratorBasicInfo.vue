<template>
  <div class="section-block basic-section">
    <div class="section-title">基础信息</div>
    <ElForm :model="form" label-width="70px" size="small" class="generator-form">
      <ElRow :gutter="10">
        <ElCol :span="6">
          <ElFormItem label="表名">
            <ElInput v-model="form.tableName" placeholder="如 person_contact" clearable />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem label="表注释">
            <ElInput v-model="form.tableComment" placeholder="如 人员联系方式表" clearable />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem label="模块标识">
            <ElInput v-model="form.moduleName" placeholder="如 personnel" clearable />
          </ElFormItem>
        </ElCol>
        <ElCol :span="6">
          <ElFormItem label="自增起始值">
            <ElInputNumber
              v-model="form.autoIncrementStart"
              :min="1"
              class="w-full"
              controls-position="right"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
    </ElForm>
  </div>
</template>

<script setup lang="ts">
  import type { GeneratorFormState } from '../types'

  defineOptions({ name: 'GeneratorBasicInfo' })

  const form = defineModel<GeneratorFormState>({ required: true })
</script>

<style scoped lang="scss">
  .basic-section {
    position: relative;
    padding: 10px 12px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .basic-section .section-title {
    padding-left: 10px;
    margin-bottom: 8px;
    border-left: 3px solid var(--el-color-primary);
  }

  .section-title {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--art-gray-900);
  }

  .generator-form .el-form-item {
    margin-bottom: 4px;
  }

  .generator-form .el-form-item__label {
    font-size: 12px;
  }
</style>
