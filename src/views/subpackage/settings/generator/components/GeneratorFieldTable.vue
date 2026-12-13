<template>
  <div class="section-block">
    <div class="section-title">字段设计</div>

    <ArtTableHeader
      v-model:columns="fieldColumnChecks"
      :loading="false"
      layout="columns,settings"
      @refresh="resetFieldColumns"
    >
      <template #left>
        <ElSpace wrap>
          <ElButton type="primary" @click="emit('add')" v-ripple>
            <ElIcon><Plus /></ElIcon>
            新增字段
          </ElButton>
          <ElButton @click="emit('add-common', 'name', '名称', 'NONE')">快速加名称</ElButton>
          <ElButton @click="emit('add-common', 'code', '编码', 'UNIQUE')">快速加编码</ElButton>
        </ElSpace>
      </template>
    </ArtTableHeader>

    <ArtTable row-key="_key" :data="fields" :columns="fieldColumns" size="small">
      <template #name="{ row }">
        <ElInput v-model="row.name" placeholder="字段名" clearable />
      </template>

      <template #type="{ row }">
        <ElSelect v-model="row.type" class="w-full" @change="emit('type-change', row)">
          <ElOption
            v-for="item in fieldTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </template>

      <template #length="{ row }">
        <ElInput
          v-model="row.length"
          :disabled="!getFieldMeta(row.type).supportLength"
          :placeholder="getFieldMeta(row.type).lengthPlaceholder"
          clearable
        />
      </template>

      <template #nullable="{ row }">
        <ElSwitch v-model="row.nullable" />
      </template>

      <template #defaultValue="{ row }">
        <ElInput v-model="row.defaultValue" placeholder="为空则自动推断" clearable />
      </template>

      <template #constraint="{ row }">
        <div class="constraint-cell">
          <ElCheckbox v-model="row.primary">主键</ElCheckbox>
          <ElCheckbox
            v-model="row.autoIncrement"
            :disabled="!getFieldMeta(row.type).allowAutoIncrement"
          >
            自增
          </ElCheckbox>
          <ElCheckbox v-model="row.unsigned" :disabled="!getFieldMeta(row.type).allowUnsigned">
            无符号
          </ElCheckbox>
        </div>
      </template>

      <template #indexType="{ row }">
        <ElSelect v-model="row.indexType" class="w-full">
          <ElOption label="无" value="NONE" />
          <ElOption label="普通索引" value="INDEX" />
          <ElOption label="唯一索引" value="UNIQUE" />
        </ElSelect>
      </template>

      <template #comment="{ row }">
        <ElInput v-model="row.comment" placeholder="字段注释" clearable />
      </template>

      <template #operation="{ $index }">
        <div class="table-operation-cell">
          <ArtButtonTable type="delete" @click="emit('remove', $index)" />
        </div>
      </template>
    </ArtTable>
  </div>
</template>

<script setup lang="ts">
  import type { ColumnOption } from '@/types/component'
  import { Plus } from '@element-plus/icons-vue'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import { getFieldMeta } from '../useSqlGenerator'
  import { fieldTypeOptions } from '../types'
  import type { FieldRow, SqlIndexType } from '../types'

  defineOptions({ name: 'GeneratorFieldTable' })

  const fields = defineModel<FieldRow[]>({ required: true })
  const emit = defineEmits<{
    add: []
    'add-common': [name: string, comment: string, indexType: SqlIndexType]
    remove: [index: number]
    'type-change': [row: FieldRow]
  }>()

  const {
    columns: fieldColumns,
    columnChecks: fieldColumnChecks,
    resetColumns: resetFieldColumns
  } = useTableColumns<FieldRow>(
    () =>
      [
        { type: 'index', label: '序号', width: 50 },
        { prop: 'name', label: '字段名', width: 120, useSlot: true },
        { prop: 'type', label: '类型', width: 110, useSlot: true },
        { prop: 'length', label: '长度/精度', width: 100, useSlot: true },
        { prop: 'nullable', label: '可空', width: 55, useSlot: true },
        { prop: 'defaultValue', label: '默认值', width: 120, useSlot: true },
        { prop: 'constraint', label: '约束', width: 170, useSlot: true },
        { prop: 'indexType', label: '索引', width: 100, useSlot: true },
        { prop: 'comment', label: '注释', width: 130, useSlot: true },
        { prop: 'operation', label: '操作', width: 60, fixed: 'right', useSlot: true }
      ] as ColumnOption<FieldRow>[]
  )
</script>

<style scoped lang="scss">
  .section-title {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--art-gray-900);
  }

  .constraint-cell {
    display: flex;
    flex-wrap: nowrap;
    gap: 4px;
  }

  .constraint-cell .el-checkbox {
    margin-right: 0;
  }

  .constraint-cell .el-checkbox__label {
    font-size: 12px;
  }

  .table-operation-cell {
    display: flex;
    justify-content: center;
  }

  :deep(.art-table .el-table__cell) {
    padding: 4px;
  }

  :deep(.art-table .el-input__wrapper) {
    padding-right: 6px;
    padding-left: 6px;
  }

  :deep(.art-table .el-select) {
    width: 100%;
  }
</style>
