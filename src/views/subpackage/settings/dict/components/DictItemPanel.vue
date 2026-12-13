<template>
  <div class="flex flex-col flex-grow min-w-0">
    <ArtSearchBar
      v-model="searchForm"
      :items="searchItems"
      :span="8"
      :is-expand="true"
      :show-expand="false"
      @search="emit('search')"
      @reset="emit('reset')"
    />

    <ElCard class="flex flex-col flex-1 min-h-0 art-table-card">
      <template #header>
        <div class="flex items-center justify-between gap-4">
          <div>
            <div class="text-base font-semibold">
              {{ currentType?.typeName || '请选择左侧字典类型' }}
            </div>
            <div class="mt-1 text-xs text-g-600">
              {{ currentType?.typeCode || '未选择字典类型' }}
            </div>
          </div>
          <ElButton type="primary" :disabled="!currentType" @click="emit('add')" v-ripple>
            <ElIcon><Plus /></ElIcon>
            新增字典项
          </ElButton>
        </div>
      </template>

      <ArtTableHeader
        v-model:columns="columnChecks"
        :loading="loading"
        @refresh="emit('refresh')"
        layout="refresh,size,fullscreen,columns,settings"
      />

      <ArtTable
        :loading="loading"
        :data="items"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="emit('size-change', $event)"
        @pagination:current-change="emit('current-change', $event)"
      >
        <template #dictValue="{ row }">
          <div class="flex items-center gap-2">
            <ElTag
              v-if="row.tagType"
              :type="row.tagType"
              effect="light"
              :style="row.color ? { borderColor: row.color, color: row.color } : undefined"
            >
              {{ row.dictValue }}
            </ElTag>
            <span v-else>{{ row.dictValue }}</span>
          </div>
        </template>

        <template #color="{ row }">
          <div class="flex items-center gap-2">
            <span
              v-if="row.color"
              class="inline-block h-3 w-3 rounded-full border border-solid border-g-300"
              :style="{ backgroundColor: row.color }"
            ></span>
            <span>{{ row.color || '-' }}</span>
          </div>
        </template>

        <template #tagType="{ row }">
          <span>{{ row.tagType ? tagTypeLabels[row.tagType] || '未知' : '-' }}</span>
        </template>

        <template #status="{ row }">
          <ElTag :type="row.status === 1 ? 'success' : 'info'" effect="light">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </ElTag>
        </template>

        <template #operation="{ row }">
          <div class="flex">
            <ArtButtonTable type="edit" @click="emit('edit', row)" />
            <ArtButtonTable type="view" @click="emit('detail', row)" />
            <ArtButtonTable type="delete" @click="emit('delete', row)" />
          </div>
        </template>
      </ArtTable>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import type { ColumnOption } from '@/types/component'
  import type { SearchFormItem } from '@/components/core/forms/art-search-bar/index.vue'
  import { Plus } from '@element-plus/icons-vue'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'

  defineOptions({ name: 'DictItemPanel' })

  defineProps<{
    items: Api.SystemManage.DictItemItem[]
    currentType: Api.SystemManage.DictTypeItem | null
    loading: boolean
    pagination: { current: number; size: number; total: number }
  }>()
  const emit = defineEmits<{
    add: []
    edit: [item: Api.SystemManage.DictItemItem]
    detail: [item: Api.SystemManage.DictItemItem]
    delete: [item: Api.SystemManage.DictItemItem]
    refresh: []
    search: []
    reset: []
    'size-change': [size: number]
    'current-change': [current: number]
  }>()

  const searchForm = defineModel<{
    dictKey?: string
    dictValue?: string
    status?: 0 | 1
  }>('search', { required: true })
  const tagTypeLabels: Record<string, string> = {
    primary: '主要',
    success: '成功',
    warning: '警告',
    danger: '危险',
    info: '信息'
  }
  const searchItems: SearchFormItem[] = [
    { key: 'dictKey', label: '字典键', type: 'input', span: 8, placeholder: '请输入字典键' },
    { key: 'dictValue', label: '字典值', type: 'input', span: 8, placeholder: '请输入字典值' },
    {
      key: 'status',
      label: '状态',
      type: 'select',
      span: 8,
      options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 }
      ],
      placeholder: '请选择状态'
    }
  ]

  const { columns, columnChecks } = useTableColumns<Api.SystemManage.DictItemItem>(
    () =>
      [
        { type: 'index', label: '序号', width: 70 },
        { prop: 'dictKey', label: '字典键', minWidth: 140 },
        { prop: 'dictValue', label: '字典值', minWidth: 180, useSlot: true },
        { prop: 'parentId', label: '父级ID', width: 90 },
        { prop: 'sortOrder', label: '排序', width: 90 },
        { prop: 'color', label: '颜色', minWidth: 120, useSlot: true },
        { prop: 'tagType', label: '标签类型', width: 110, useSlot: true },
        { prop: 'status', label: '状态', width: 90, useSlot: true },
        { prop: 'remark', label: '备注', minWidth: 180, showOverflowTooltip: true },
        { prop: 'operation', label: '操作', width: 150, fixed: 'right', useSlot: true }
      ] as ColumnOption<Api.SystemManage.DictItemItem>[]
  )
</script>
