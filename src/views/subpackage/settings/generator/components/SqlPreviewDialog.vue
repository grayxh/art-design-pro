<template>
  <ElDialog
    v-model="visible"
    title="生成的 SQL"
    width="800px"
    top="5vh"
    :close-on-click-modal="false"
    class="preview-dialog"
  >
    <ElAlert
      v-for="warning in warnings"
      :key="warning"
      :title="warning"
      type="warning"
      :closable="false"
      class="mb-3"
    />

    <ElTabs v-model="activeTab">
      <ElTabPane label="建表 SQL" name="sql">
        <pre class="sql-preview"><code>{{ sql }}</code></pre>
      </ElTabPane>
      <ElTabPane label="设计摘要" name="summary">
        <div class="summary-panel">
          <ElDescriptions :column="1" border>
            <ElDescriptionsItem label="模块标识">
              {{ form.moduleName || '-' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="表注释">
              {{ form.tableComment || '-' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="启用选项">
              <div class="summary-tags">
                <ElTag v-for="item in options" :key="item" effect="light">{{ item }}</ElTag>
              </div>
            </ElDescriptionsItem>
            <ElDescriptionsItem label="后续扩展">
              当前先生成 SQL 页面，下一步很适合继续扩展 Jimmer 实体、Draft 保存参数和 CRUD
              接口骨架。
            </ElDescriptionsItem>
          </ElDescriptions>
        </div>
      </ElTabPane>
    </ElTabs>

    <template #footer>
      <ElButton @click="emit('copy')">
        <ElIcon><DocumentCopy /></ElIcon>
        复制 SQL
      </ElButton>
      <ElButton type="primary" @click="emit('download')">
        <ElIcon><Download /></ElIcon>
        下载 .sql
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { Download, DocumentCopy } from '@element-plus/icons-vue'
  import type { GeneratorFormState } from '../types'

  defineOptions({ name: 'SqlPreviewDialog' })

  defineProps<{
    warnings: string[]
    sql: string
    form: GeneratorFormState
    options: string[]
  }>()
  const emit = defineEmits<{ copy: []; download: [] }>()
  const visible = defineModel<boolean>({ required: true })
  const activeTab = defineModel<'sql' | 'summary'>('activeTab', { default: 'sql' })
</script>

<style scoped lang="scss">
  .sql-preview {
    min-height: 240px;
    padding: 12px;
    margin: 0;
    overflow: auto;
    font-size: 12px;
    line-height: 1.6;
    color: #d4d4d4;
    word-break: break-word;
    white-space: pre-wrap;
    background: #0f172a;
    border-radius: 12px;
  }

  .preview-dialog .sql-preview {
    min-height: 420px;
  }

  .summary-panel {
    padding-top: 4px;
    font-size: 13px;
  }

  .summary-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  @media (width <= 1280px) {
    .preview-dialog .sql-preview {
      min-height: 240px;
    }
  }
</style>
