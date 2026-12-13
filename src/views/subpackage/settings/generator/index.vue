<template>
  <div class="code-generator-page art-full-height">
    <div class="generator-layout">
      <ElCard class="art-table-card generator-card">
        <template #header>
          <div class="card-header">
            <div>
              <div class="card-title">代码生成</div>
              <div class="card-subtitle">配置表信息、选择通用选项并维护字段清单</div>
            </div>
            <ElSpace wrap>
              <ElButton @click="applyPreset('business')">
                <ElIcon><MagicStick /></ElIcon>
                通用业务表模板
              </ElButton>
              <ElButton @click="applyPreset('mapping')">
                <ElIcon><Grid /></ElIcon>
                中间表模板
              </ElButton>
              <ElButton @click="handleResetAll">
                <ElIcon><RefreshRight /></ElIcon>
                重置
              </ElButton>
              <ElButton type="primary" @click="handleGenerate">
                <ElIcon><View /></ElIcon>
                生成 SQL
              </ElButton>
            </ElSpace>
          </div>
        </template>

        <ElScrollbar class="generator-scroll">
          <GeneratorBasicInfo v-model="generatorForm" />
          <GeneratorOptions v-model="generatorForm" />
          <GeneratorFieldTable
            v-model="fields"
            @add="handleAddField"
            @add-common="handleAddCommonNameField"
            @remove="handleRemoveField"
            @type-change="handleFieldTypeChange"
          />
        </ElScrollbar>
      </ElCard>
    </div>

    <SqlPreviewDialog
      v-model="previewVisible"
      v-model:active-tab="activePreviewTab"
      :warnings="validationWarnings"
      :sql="generatedSql"
      :form="generatorForm"
      :options="enabledOptions"
      @copy="handleCopySql"
      @download="handleDownloadSql"
    />
  </div>
</template>

<script setup lang="ts">
  import { View, Grid, MagicStick, RefreshRight } from '@element-plus/icons-vue'
  import GeneratorBasicInfo from './components/GeneratorBasicInfo.vue'
  import GeneratorFieldTable from './components/GeneratorFieldTable.vue'
  import GeneratorOptions from './components/GeneratorOptions.vue'
  import SqlPreviewDialog from './components/SqlPreviewDialog.vue'
  import { useSqlGenerator } from './useSqlGenerator'

  defineOptions({ name: 'SubpackageCodeGenerator' })

  const {
    generatorForm,
    fields,
    previewVisible,
    activePreviewTab,
    validationWarnings,
    enabledOptions,
    generatedSql,
    applyPreset,
    handleResetAll,
    handleAddField,
    handleAddCommonNameField,
    handleRemoveField,
    handleFieldTypeChange,
    handleGenerate,
    handleCopySql,
    handleDownloadSql
  } = useSqlGenerator()
</script>

<style scoped lang="scss">
  .generator-layout {
    height: 100%;
    min-height: 0;
  }

  .generator-card {
    height: 100%;
    min-height: 0;
  }

  .generator-scroll {
    height: calc(100% - 4px);
  }

  .card-header {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: flex-start;
    justify-content: space-between;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--art-gray-900);
  }

  .card-subtitle {
    margin-top: 2px;
    font-size: 12px;
    color: var(--art-gray-600);
  }

  .section-block + .section-block {
    margin-top: 10px;
  }

  @media (width <= 1280px) {
    .generator-layout,
    .generator-card {
      height: auto;
    }
  }
</style>
