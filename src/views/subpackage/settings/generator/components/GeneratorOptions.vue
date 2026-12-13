<template>
  <div class="section-block">
    <div class="section-title">生成选项</div>
    <div class="option-grid">
      <div class="option-item">
        <div class="option-label">内置主键 ID</div>
        <ElSwitch v-model="form.includePrimaryId" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">ID 使用 UNSIGNED</div>
        <ElSwitch v-model="form.useUnsignedId" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">内置状态字段</div>
        <ElSwitch v-model="form.includeStatusField" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">内置备注字段</div>
        <ElSwitch v-model="form.includeRemarkField" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">内置审计字段</div>
        <ElSwitch v-model="form.includeAuditFields" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">内置逻辑删除字段</div>
        <ElSwitch v-model="form.includeDeletedField" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">附带 DROP 语句</div>
        <ElSwitch v-model="form.includeDropStatement" size="small" />
      </div>
      <div class="option-item">
        <div class="option-label">附带 AUTO_INCREMENT</div>
        <ElSwitch v-model="form.includeAutoIncrementStatement" size="small" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { GeneratorFormState } from '../types'

  defineOptions({ name: 'GeneratorOptions' })

  const form = defineModel<GeneratorFormState>({ required: true })
</script>

<style scoped lang="scss">
  .section-title {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--art-gray-900);
  }

  .option-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
  }

  .option-item {
    display: flex;
    gap: 4px;
    align-items: center;
    font-size: 12px;
    color: var(--art-gray-800);
  }

  .option-label {
    font-size: 12px;
    color: var(--art-gray-800);
  }

  @media (width <= 900px) {
    .option-grid {
      gap: 4px 10px;
    }
  }
</style>
