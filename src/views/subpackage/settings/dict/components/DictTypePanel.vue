<template>
  <ElCard class="tree-card art-card-xs flex flex-col h-full mt-0">
    <template #header>
      <div class="flex items-center justify-between gap-3">
        <b>字典类型</b>
        <ElButton type="primary" size="small" @click="emit('add')" v-ripple>
          <ElIcon><Plus /></ElIcon>
          新增类型
        </ElButton>
      </div>
    </template>

    <div class="mb-3">
      <ElInput v-model="keyword" placeholder="搜索类型名称/编码" clearable />
    </div>

    <ElScrollbar class="flex-1 min-h-0 pr-1">
      <div
        v-for="item in filteredTypes"
        :key="item.id"
        class="mb-1.5 rounded-lg border border-solid px-2.5 py-2 transition-all cursor-pointer"
        :class="
          currentTypeId === item.id
            ? 'border-theme bg-theme/6 shadow-sm'
            : 'border-g-300 bg-white hover:border-theme/50 hover:bg-g-100/50'
        "
        @click="emit('select', item)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="truncate text-sm font-semibold">{{ item.typeName }}</div>
            <div class="mt-0.5 truncate text-xs text-g-600">{{ item.typeCode }}</div>
          </div>
          <ElTag :type="item.status === 1 ? 'success' : 'info'" effect="light" size="small">
            {{ item.status === 1 ? '启用' : '禁用' }}
          </ElTag>
        </div>
        <div class="mt-1.5 flex items-center justify-between text-xs text-g-600">
          <span>{{ item.itemCount ?? 0 }} 项 · 排序 {{ item.sortOrder }}</span>
          <div class="flex items-center gap-1">
            <ElButton link type="primary" size="small" @click.stop="emit('edit', item)">
              编辑
            </ElButton>
            <ElButton link type="danger" size="small" @click.stop="emit('delete', item)">
              删除
            </ElButton>
          </div>
        </div>
      </div>
    </ElScrollbar>
  </ElCard>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'

  defineOptions({ name: 'DictTypePanel' })

  const props = defineProps<{
    types: Api.SystemManage.DictTypeItem[]
    currentTypeId: number | null
  }>()
  const emit = defineEmits<{
    select: [item: Api.SystemManage.DictTypeItem]
    add: []
    edit: [item: Api.SystemManage.DictTypeItem]
    delete: [item: Api.SystemManage.DictTypeItem]
  }>()

  const keyword = ref('')
  const filteredTypes = computed(() => {
    const value = keyword.value.trim().toLowerCase()
    if (!value) return props.types
    return props.types.filter(
      (item) =>
        item.typeName.toLowerCase().includes(value) || item.typeCode.toLowerCase().includes(value)
    )
  })
</script>

<style scoped>
  .tree-card :deep(.el-card__body) {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    padding: 12px;
  }
</style>
