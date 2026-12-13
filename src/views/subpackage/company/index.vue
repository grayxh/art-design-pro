<template>
  <div class="company-page art-full-height">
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
              新增企业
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
        <template #admissionStatus="{ row }">
          <ElTag :type="getAdmissionStatusMeta(row.admissionStatus).type" effect="light">
            {{ getAdmissionStatusMeta(row.admissionStatus).label }}
          </ElTag>
        </template>

        <template #legalPerson="{ row }">
          <ElTooltip :content="getLegalPersonContactTip(row)" placement="top">
            <span>{{ getLegalPersonDisplay(row) }}</span>
          </ElTooltip>
        </template>

        <template #contactPhone="{ row }">
          <span>{{ getPhoneDisplay(row) }}</span>
        </template>

        <template #email="{ row }">
          <span>{{ getEmailDisplay(row) }}</span>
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

    <CompanyFormDialog ref="formDialogRef" @success="fetchData" />
  </div>
</template>

<script setup lang="ts">
  import type { ColumnOption } from '@/types/component'
  import type { SearchFormItem } from '@/components/core/forms/art-search-bar/index.vue'
  import { Plus } from '@element-plus/icons-vue'
  import { ElMessageBox } from 'element-plus'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import { fetchDeleteCompany, fetchGetCompanyList } from '@/api/company'
  import CompanyFormDialog from './components/CompanyFormDialog.vue'

  defineOptions({ name: 'SubpackageCompany' })

  type CompanyItem = Api.SystemManage.CompanyListItem

  const loading = ref(false)
  const tableData = ref<CompanyItem[]>([])
  const formDialogRef = ref<InstanceType<typeof CompanyFormDialog>>()

  const pagination = reactive({
    current: 1,
    size: 10,
    total: 0
  })

  const searchForm = ref<{ name?: string }>({ name: undefined })
  const searchItems: SearchFormItem[] = [
    {
      key: 'name',
      label: '企业名称',
      type: 'input',
      span: 8,
      placeholder: '请输入企业名称'
    }
  ]

  const getAdmissionStatusMeta = (status: CompanyItem['admissionStatus']) => {
    if (status === 'enabled') return { label: '已准入', type: 'success' as const }
    if (status === 'pending') return { label: '待准入', type: 'warning' as const }
    if (status === 'disabled') return { label: '已停用', type: 'danger' as const }
    return { label: '-', type: 'info' as const }
  }

  const getPrimaryContactByType = (
    contacts: Api.SystemManage.CompanyContactItem[] = [],
    contactType: string
  ) => {
    const primaryContact = contacts.find(
      (item) => item.contactType === contactType && item.primary === 1 && item.contactValue
    )
    if (primaryContact) return primaryContact.contactValue

    return (
      contacts.find((item) => item.contactType === contactType && item.contactValue)
        ?.contactValue || null
    )
  }

  const getPhoneDisplay = (row: CompanyItem) =>
    row.contactPhone || getPrimaryContactByType(row.contacts || [], 'phone') || '-'

  const getEmailDisplay = (row: CompanyItem) =>
    row.email || getPrimaryContactByType(row.contacts || [], 'mail') || '-'

  const getLegalPersonDisplay = (row: CompanyItem) => row.legalPerson || row.contactPerson || '-'

  const getLegalPersonContactTip = (row: CompanyItem) => {
    const phone = getPrimaryContactByType(row.contacts || [], 'phone')
    const mail = getPrimaryContactByType(row.contacts || [], 'mail')
    const parts = [phone ? `电话：${phone}` : '', mail ? `邮箱：${mail}` : ''].filter(Boolean)
    return parts.length ? parts.join(' / ') : '暂无联系方式'
  }

  const { columns, columnChecks } = useTableColumns<CompanyItem>(
    () =>
      [
        { type: 'index', label: '序号', width: 64, align: 'center', headerAlign: 'center' },
        {
          prop: 'name',
          label: '企业名称',
          minWidth: 180,
          align: 'center',
          headerAlign: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'shortName',
          label: '简称',
          width: 120,
          align: 'center',
          headerAlign: 'center',
          formatter: (row) => row.shortName || '-'
        },
        {
          prop: 'creditCode',
          label: '统一信用代码',
          width: 190,
          align: 'center',
          headerAlign: 'center',
          showOverflowTooltip: true,
          formatter: (row) => row.creditCode || '-'
        },
        {
          prop: 'taxpayerScale',
          label: '纳税人规模',
          width: 126,
          align: 'center',
          headerAlign: 'center',
          formatter: (row) => row.taxpayerScale || '-'
        },
        {
          prop: 'admissionCode',
          label: '准入号',
          width: 126,
          align: 'center',
          headerAlign: 'center',
          formatter: (row) => row.admissionCode || '-'
        },
        {
          prop: 'admissionStatus',
          label: '准入状态',
          width: 104,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
        },
        {
          prop: 'contactPerson',
          label: '联系人',
          width: 100,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
        },
        {
          prop: 'contactPhone',
          label: '联系电话',
          width: 136,
          align: 'center',
          headerAlign: 'center',
          useSlot: true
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
      ] as ColumnOption<CompanyItem>[]
  )

  const fetchData = async () => {
    loading.value = true
    try {
      const data = await fetchGetCompanyList({
        current: pagination.current,
        size: pagination.size,
        name: searchForm.value.name?.trim()
      })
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
    searchForm.value = { name: undefined }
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
  const handleEdit = (row: CompanyItem) => formDialogRef.value?.open('edit', row)
  const handleDetail = (row: CompanyItem) => formDialogRef.value?.open('view', row)

  const handleDelete = (row: CompanyItem) => {
    ElMessageBox.confirm(`确定要删除企业“${row.name}”吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchDeleteCompany(row.id)
      if (pagination.current > 1 && tableData.value.length === 1) {
        pagination.current -= 1
      }
      fetchData()
    })
  }

  onMounted(fetchData)
</script>

<style lang="scss" scoped>
  .table-operation-cell {
    display: flex;
    gap: 4px;
    justify-content: center;
  }
</style>
