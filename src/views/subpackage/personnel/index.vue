<template>
  <div class="personnel-page art-full-height">
    <ArtSearchBar
      v-model="searchForm"
      :items="searchItems"
      :span="8"
      :show-expand="false"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard class="art-table-card">
      <ArtTableHeader
        v-model:columns="columnChecks"
        :loading="loading"
        @refresh="fetchData"
        layout="refresh,size,fullscreen,columns,settings"
      >
        <template #left>
          <ElSpace wrap>
            <ElButton type="primary" @click="handleAdd" v-ripple>
              <ElIcon><Plus /></ElIcon>
              新增人员
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        row-key="id"
        :loading="loading"
        :data="tableData"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #gender="{ row }">
          <ElTag :type="getGenderMeta(row.gender).type" effect="light">
            {{ getGenderMeta(row.gender).label }}
          </ElTag>
        </template>

        <template #age="{ row }">
          <span>{{ getDisplayAge(row) }}</span>
        </template>

        <template #phone="{ row }">
          <span>{{ getPhoneDisplay(row.contacts) }}</span>
        </template>

        <template #address="{ row }">
          <div class="table-address-cell">{{ row.address || '-' }}</div>
        </template>

        <template #operation="{ row }">
          <div class="table-operation-cell">
            <ArtButtonTable type="view" @click="handleDetail(row)" />
            <ArtButtonTable type="edit" @click="handleEdit(row)" />
            <ArtButtonTable type="delete" @click="handleDelete(row)" />
          </div>
        </template>
      </ArtTable>
    </ElCard>

    <PersonnelFormDialog ref="formDialogRef" @success="fetchData" />
  </div>
</template>

<script setup lang="ts">
  import type { ColumnOption } from '@/types/component'
  import type { SearchFormItem } from '@/components/core/forms/art-search-bar/index.vue'
  import { Plus } from '@element-plus/icons-vue'
  import { ElMessageBox } from 'element-plus'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import { fetchDeletePerson, fetchGetPersonList } from '@/api/person'
  import { getAgeFromBirthDate, getAgeFromIdCard, getPhoneDisplay } from '../personUtils'
  import PersonnelFormDialog from './components/PersonnelFormDialog.vue'

  defineOptions({ name: 'SubpackagePersonnel' })

  type PersonItem = Api.SystemManage.PersonListItem & { age?: number | null }

  const loading = ref(false)
  const tableData = ref<PersonItem[]>([])
  const formDialogRef = ref<InstanceType<typeof PersonnelFormDialog>>()

  const pagination = reactive({ current: 1, size: 10, total: 0 })
  const searchForm = ref<{
    name?: string
    idNumber?: string
    phone?: string
  }>({ name: undefined, idNumber: undefined, phone: undefined })

  const searchItems: SearchFormItem[] = [
    { key: 'name', label: '姓名', type: 'input', span: 8, placeholder: '请输入姓名' },
    {
      key: 'idNumber',
      label: '身份证号',
      type: 'input',
      span: 8,
      placeholder: '请输入身份证号'
    },
    { key: 'phone', label: '电话', type: 'input', span: 8, placeholder: '请输入电话' }
  ]

  const getGenderMeta = (gender: PersonItem['gender']) => {
    if (gender === '男') return { label: '男', type: 'primary' as const }
    if (gender === '女') return { label: '女', type: 'success' as const }
    return { label: '-', type: 'info' as const }
  }

  const getDisplayAge = (row: PersonItem) => {
    if (typeof row.age === 'number') return row.age
    const age = getAgeFromBirthDate(row.birthDate) ?? getAgeFromIdCard(row.idNumber)
    return age == null ? '-' : age
  }

  const { columns, columnChecks } = useTableColumns<PersonItem>(
    () =>
      [
        { type: 'index', label: '序号', width: 64, align: 'center', headerAlign: 'center' },
        { prop: 'name', label: '姓名', width: 100, align: 'center', headerAlign: 'center' },
        {
          prop: 'gender',
          label: '性别',
          width: 78,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
        },
        {
          prop: 'age',
          label: '年龄',
          width: 72,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
        },
        {
          prop: 'birthDate',
          label: '出生日期',
          width: 116,
          align: 'center',
          headerAlign: 'center',
          formatter: (row) => row.birthDate || '-'
        },
        {
          prop: 'nation',
          label: '民族',
          width: 88,
          align: 'center',
          headerAlign: 'center',
          formatter: (row) => row.nation || '-'
        },
        {
          prop: 'idNumber',
          label: '身份证号',
          width: 184,
          align: 'center',
          headerAlign: 'center',
          showOverflowTooltip: true,
          formatter: (row) => row.idNumber || '-'
        },
        {
          prop: 'phone',
          label: '电话',
          width: 132,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
        },
        {
          prop: 'address',
          label: '住址',
          minWidth: 180,
          align: 'left',
          headerAlign: 'center',
          showOverflowTooltip: true,
          useSlot: true
        },
        {
          prop: 'remark',
          label: '备注',
          minWidth: 140,
          align: 'center',
          headerAlign: 'center',
          showOverflowTooltip: true,
          formatter: (row) => row.remark || '-'
        },
        {
          prop: 'operation',
          label: '操作',
          width: 134,
          align: 'center',
          headerAlign: 'center',
          fixed: 'right',
          useSlot: true
        }
      ] as ColumnOption<PersonItem>[]
  )

  const fetchData = async () => {
    loading.value = true
    try {
      const data = await fetchGetPersonList({
        current: pagination.current,
        size: pagination.size,
        name: searchForm.value.name?.trim(),
        idNumber: searchForm.value.idNumber?.trim(),
        phone: searchForm.value.phone?.trim()
      } as Api.SystemManage.PersonSearchParams)
      tableData.value = data.records || []
      pagination.total = data.total || 0
      pagination.current = data.current || pagination.current
      pagination.size = data.size || pagination.size
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    pagination.current = 1
    fetchData()
  }

  const handleReset = () => {
    searchForm.value = { name: undefined, idNumber: undefined, phone: undefined }
    pagination.current = 1
    fetchData()
  }

  const handleSizeChange = (size: number) => {
    pagination.size = size
    pagination.current = 1
    fetchData()
  }

  const handleCurrentChange = (current: number) => {
    pagination.current = current
    fetchData()
  }

  const handleAdd = () => formDialogRef.value?.open('add')
  const handleEdit = (row: PersonItem) => formDialogRef.value?.open('edit', row)
  const handleDetail = (row: PersonItem) => formDialogRef.value?.open('view', row)

  const handleDelete = (row: PersonItem) => {
    ElMessageBox.confirm(`确定要删除人员“${row.name}”吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchDeletePerson(row.id)
      if (pagination.current > 1 && tableData.value.length === 1) pagination.current -= 1
      fetchData()
    })
  }

  onMounted(fetchData)
</script>

<style lang="scss" scoped>
  .table-address-cell {
    text-align: left;
  }

  .table-operation-cell {
    display: flex;
    gap: 4px;
    justify-content: center;
  }
</style>
