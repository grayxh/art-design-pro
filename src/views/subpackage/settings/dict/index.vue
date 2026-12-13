<template>
  <div class="dict-page art-full-height">
    <ElCard class="art-card-xs mb-4">
      <h3 class="m-0 text-base font-semibold">字典管理</h3>
      <p class="mt-2 text-sm leading-6 text-g-700">
        采用 <code>dict_type + dict_item</code> 左右布局管理，类型支持配置动态表单模板。
      </p>
    </ElCard>

    <div class="box-border flex gap-4 h-[calc(100%-104px)] max-md:block max-md:h-auto max-md:gap-0">
      <div class="flex-shrink-0 w-72 h-full max-md:w-full max-md:h-auto max-md:mb-4">
        <DictTypePanel
          :types="dictTypes"
          :current-type-id="currentTypeId"
          @select="handleTypeSelect"
          @add="typeDialogRef?.open('add')"
          @edit="(item) => typeDialogRef?.open('edit', item)"
          @delete="handleDeleteType"
        />
      </div>

      <DictItemPanel
        v-model:search="dictItemSearchForm"
        :items="dictItems"
        :current-type="currentTypeInfo"
        :loading="loading"
        :pagination="dictItemPagination"
        @add="itemDialogRef?.open('add')"
        @edit="(item) => itemDialogRef?.open('edit', item)"
        @detail="(item) => itemDialogRef?.open('detail', item)"
        @delete="handleDeleteDictItem"
        @refresh="fetchDictItems"
        @search="handleDictItemSearch"
        @reset="handleDictItemReset"
        @size-change="handleDictItemSizeChange"
        @current-change="handleDictItemCurrentChange"
      />
    </div>

    <DictTypeDialog ref="typeDialogRef" @success="fetchDictTypes" />
    <DictItemDialog
      ref="itemDialogRef"
      :type-id="currentTypeId"
      :type-name="currentTypeInfo?.typeName"
      @success="handleDictItemSuccess"
    />
  </div>
</template>

<script setup lang="ts">
  import { ElMessageBox } from 'element-plus'
  import {
    fetchDeleteDict,
    fetchDeleteDictType,
    fetchGetDictList,
    fetchGetDictTypeList
  } from '@/api/dict'
  import DictItemDialog from './components/DictItemDialog.vue'
  import DictItemPanel from './components/DictItemPanel.vue'
  import DictTypeDialog from './components/DictTypeDialog.vue'
  import DictTypePanel from './components/DictTypePanel.vue'

  defineOptions({ name: 'SubpackageDict' })

  type DictTypeItem = Api.SystemManage.DictTypeItem
  type DictItemItem = Api.SystemManage.DictItemItem

  const loading = ref(false)
  const dictTypes = ref<DictTypeItem[]>([])
  const currentTypeId = ref<number | null>(null)
  const currentTypeInfo = computed(
    () => dictTypes.value.find((item) => item.id === currentTypeId.value) || null
  )

  const dictItems = ref<DictItemItem[]>([])
  const dictItemPagination = reactive({ current: 1, size: 10, total: 0 })
  const dictItemSearchForm = ref<{
    dictKey?: string
    dictValue?: string
    status?: 0 | 1
  }>({ dictKey: undefined, dictValue: undefined, status: undefined })

  const typeDialogRef = ref<InstanceType<typeof DictTypeDialog>>()
  const itemDialogRef = ref<InstanceType<typeof DictItemDialog>>()

  const fetchDictTypes = async () => {
    dictTypes.value = (await fetchGetDictTypeList()) || []

    if (!currentTypeId.value && dictTypes.value.length > 0) {
      currentTypeId.value = dictTypes.value[0].id
    }
    if (
      currentTypeId.value &&
      !dictTypes.value.some((item) => item.id === currentTypeId.value) &&
      dictTypes.value.length > 0
    ) {
      currentTypeId.value = dictTypes.value[0].id
    }
  }

  const fetchDictItems = async () => {
    if (!currentTypeId.value) {
      dictItems.value = []
      dictItemPagination.total = 0
      return
    }

    loading.value = true
    try {
      const data = await fetchGetDictList({
        current: dictItemPagination.current,
        size: dictItemPagination.size,
        typeId: currentTypeId.value,
        dictKey: dictItemSearchForm.value.dictKey?.trim(),
        dictValue: dictItemSearchForm.value.dictValue?.trim(),
        status: dictItemSearchForm.value.status
      })
      dictItems.value = data.records || []
      dictItemPagination.total = data.total || 0
      dictItemPagination.current = data.current || dictItemPagination.current
      dictItemPagination.size = data.size || dictItemPagination.size
    } finally {
      loading.value = false
    }
  }

  const handleTypeSelect = (item: DictTypeItem) => {
    currentTypeId.value = item.id
    dictItemPagination.current = 1
    fetchDictItems()
  }

  const handleDeleteType = (item: DictTypeItem) => {
    ElMessageBox.confirm(`确定要删除字典类型"${item.typeName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchDeleteDictType(item.id)
      if (currentTypeId.value === item.id) currentTypeId.value = null
      await fetchDictTypes()
      await fetchDictItems()
    })
  }

  const handleDictItemSearch = () => {
    dictItemPagination.current = 1
    fetchDictItems()
  }

  const handleDictItemReset = () => {
    dictItemSearchForm.value = {
      dictKey: undefined,
      dictValue: undefined,
      status: undefined
    }
    dictItemPagination.current = 1
    fetchDictItems()
  }

  const handleDictItemSizeChange = (size: number) => {
    dictItemPagination.size = size
    dictItemPagination.current = 1
    fetchDictItems()
  }

  const handleDictItemCurrentChange = (current: number) => {
    dictItemPagination.current = current
    fetchDictItems()
  }

  const handleDeleteDictItem = (item: DictItemItem) => {
    ElMessageBox.confirm(`确定要删除字典项"${item.dictValue}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchDeleteDict(item.id)
      await fetchDictItems()
      await fetchDictTypes()
    })
  }

  const handleDictItemSuccess = async () => {
    await fetchDictItems()
    await fetchDictTypes()
  }

  onMounted(async () => {
    await fetchDictTypes()
    await fetchDictItems()
  })
</script>
