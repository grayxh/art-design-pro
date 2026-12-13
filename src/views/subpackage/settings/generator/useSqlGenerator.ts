import { ElMessage } from 'element-plus'
import type {
  FieldRow,
  GeneratorFormState,
  GeneratorPreset,
  SqlFieldType,
  SqlIndexType
} from './types'

export const getFieldMeta = (type: SqlFieldType) => {
  const supportLength = ['VARCHAR', 'DECIMAL'].includes(type)
  const allowUnsigned = ['BIGINT', 'INT', 'TINYINT', 'DECIMAL'].includes(type)
  const allowAutoIncrement = ['BIGINT', 'INT'].includes(type)
  const lengthPlaceholder =
    type === 'DECIMAL' ? '如 18,2' : type === 'VARCHAR' ? '如 100' : '该类型无需长度'

  return { supportLength, allowUnsigned, allowAutoIncrement, lengthPlaceholder }
}

export function useSqlGenerator() {
  const previewVisible = ref(false)
  const activePreviewTab = ref<'sql' | 'summary'>('sql')
  const fieldKeySeed = ref(0)

  const generatorForm = reactive<GeneratorFormState>({
    tableName: 'demo_entity',
    tableComment: '示例业务表',
    moduleName: 'demo',
    engine: 'InnoDB',
    charset: 'utf8mb4',
    collation: 'utf8mb4_general_ci',
    autoIncrementStart: 100000000,
    includePrimaryId: true,
    useUnsignedId: true,
    includeStatusField: true,
    includeRemarkField: true,
    includeAuditFields: true,
    includeDeletedField: false,
    includeDropStatement: false,
    includeAutoIncrementStatement: true
  })

  const createFieldRow = (init?: Partial<FieldRow>): FieldRow => ({
    _key: `field_${++fieldKeySeed.value}`,
    name: init?.name || '',
    type: init?.type || 'VARCHAR',
    length: init?.length ?? '100',
    nullable: init?.nullable ?? true,
    defaultValue: init?.defaultValue ?? '',
    comment: init?.comment || '',
    primary: init?.primary ?? false,
    autoIncrement: init?.autoIncrement ?? false,
    unsigned: init?.unsigned ?? false,
    indexType: init?.indexType || 'NONE'
  })

  const fields = ref<FieldRow[]>([])

  watch(
    fields,
    (list) => {
      list.forEach((item) => {
        const meta = getFieldMeta(item.type)
        if (!meta.supportLength) {
          item.length = ''
        } else if (!item.length) {
          item.length = item.type === 'DECIMAL' ? '18,2' : '100'
        }
        if (!meta.allowUnsigned) item.unsigned = false
        if (!meta.allowAutoIncrement) item.autoIncrement = false
      })
    },
    { deep: true }
  )

  const pushBusinessFields = () => {
    fields.value = [
      createFieldRow({
        name: 'name',
        type: 'VARCHAR',
        length: '100',
        nullable: false,
        comment: '名称'
      }),
      createFieldRow({
        name: 'code',
        type: 'VARCHAR',
        length: '100',
        nullable: true,
        comment: '编码',
        indexType: 'UNIQUE'
      })
    ]
  }

  const applyPreset = (preset: GeneratorPreset) => {
    if (preset === 'mapping') {
      Object.assign(generatorForm, {
        tableName: 'demo_mapping',
        tableComment: '示例中间表',
        moduleName: 'mapping',
        includePrimaryId: false,
        includeStatusField: false,
        includeRemarkField: false,
        includeAuditFields: false,
        includeDeletedField: false,
        includeDropStatement: false,
        includeAutoIncrementStatement: false
      })
      fields.value = [
        createFieldRow({
          name: 'left_id',
          type: 'INT',
          nullable: false,
          comment: '左侧关联ID',
          primary: true,
          unsigned: true
        }),
        createFieldRow({
          name: 'right_id',
          type: 'INT',
          nullable: false,
          comment: '右侧关联ID',
          primary: true,
          unsigned: true
        })
      ]
      return
    }

    Object.assign(generatorForm, {
      tableName: 'demo_entity',
      tableComment: '示例业务表',
      moduleName: 'demo',
      includePrimaryId: true,
      includeStatusField: true,
      includeRemarkField: true,
      includeAuditFields: true,
      includeDeletedField: false,
      includeDropStatement: false,
      includeAutoIncrementStatement: true
    })
    pushBusinessFields()
  }

  const handleResetAll = () => {
    Object.assign(generatorForm, {
      tableName: 'demo_entity',
      tableComment: '示例业务表',
      moduleName: 'demo',
      engine: 'InnoDB',
      charset: 'utf8mb4',
      collation: 'utf8mb4_general_ci',
      autoIncrementStart: 100000000,
      includePrimaryId: true,
      useUnsignedId: true,
      includeStatusField: true,
      includeRemarkField: true,
      includeAuditFields: true,
      includeDeletedField: false,
      includeDropStatement: false,
      includeAutoIncrementStatement: true
    })
    pushBusinessFields()
  }

  const handleAddField = () => fields.value.push(createFieldRow())

  const handleAddCommonNameField = (
    name: string,
    comment: string,
    indexType: SqlIndexType = 'NONE'
  ) => {
    fields.value.push(
      createFieldRow({
        name,
        type: 'VARCHAR',
        length: '100',
        nullable: name !== 'name',
        comment,
        indexType
      })
    )
  }

  const handleRemoveField = (index: number) => fields.value.splice(index, 1)

  const handleFieldTypeChange = (row: FieldRow) => {
    const meta = getFieldMeta(row.type)
    row.length = meta.supportLength ? (row.type === 'DECIMAL' ? '18,2' : '100') : ''
    if (!meta.allowAutoIncrement) row.autoIncrement = false
    if (!meta.allowUnsigned) row.unsigned = false
  }

  const escapeSqlComment = (value: string) => value.replace(/'/g, "''")
  const escapeSqlString = (value: string) => value.replace(/'/g, "''")
  const normalizedTableName = computed(() => generatorForm.tableName.trim())

  const runtimeFields = computed(() => {
    const result: FieldRow[] = []
    if (generatorForm.includePrimaryId) {
      result.push(
        createFieldRow({
          name: 'id',
          type: 'INT',
          nullable: false,
          comment: '主键',
          primary: true,
          autoIncrement: true,
          unsigned: generatorForm.useUnsignedId
        })
      )
    }

    result.push(...fields.value.map((item) => ({ ...item })))

    if (generatorForm.includeStatusField) {
      result.push(
        createFieldRow({
          name: 'status',
          type: 'TINYINT',
          nullable: true,
          defaultValue: '1',
          comment: '状态：0禁用 1启用',
          unsigned: true,
          indexType: 'INDEX'
        })
      )
    }
    if (generatorForm.includeDeletedField) {
      result.push(
        createFieldRow({
          name: 'deleted',
          type: 'TINYINT',
          nullable: true,
          defaultValue: '0',
          comment: '逻辑删除：0否 1是',
          unsigned: true
        })
      )
    }
    if (generatorForm.includeRemarkField) {
      result.push(
        createFieldRow({
          name: 'remark',
          type: 'VARCHAR',
          length: '200',
          nullable: true,
          comment: '备注'
        })
      )
    }
    if (generatorForm.includeAuditFields) {
      result.push(
        createFieldRow({
          name: 'created_by',
          type: 'INT',
          nullable: true,
          comment: '创建人ID',
          unsigned: true
        }),
        createFieldRow({
          name: 'created_at',
          type: 'DATETIME',
          nullable: true,
          defaultValue: 'CURRENT_TIMESTAMP',
          comment: '创建时间'
        }),
        createFieldRow({
          name: 'updated_by',
          type: 'INT',
          nullable: true,
          comment: '更新人ID',
          unsigned: true
        }),
        createFieldRow({
          name: 'updated_at',
          type: 'DATETIME',
          nullable: true,
          defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
          comment: '更新时间'
        })
      )
    }
    return result
  })

  const validationWarnings = computed(() => {
    const warnings: string[] = []
    if (!normalizedTableName.value) {
      warnings.push('请先填写表名，SQL 预览会以空表名占位。')
    }
    if (!fields.value.length) {
      warnings.push('当前还没有业务字段，建议至少补充一个实际字段。')
    }

    const names = runtimeFields.value.map((item) => item.name.trim()).filter(Boolean)
    const duplicateNames = names.filter((item, index) => names.indexOf(item) !== index)
    if (duplicateNames.length) {
      warnings.push(`存在重复字段名：${[...new Set(duplicateNames)].join('、')}`)
    }

    const primaryAutoIncrementCount = runtimeFields.value.filter(
      (item) => item.autoIncrement
    ).length
    if (primaryAutoIncrementCount > 1) {
      warnings.push('当前存在多个自增字段，MySQL 一般只建议保留一个自增列。')
    }
    if (generatorForm.includePrimaryId && fields.value.some((item) => item.primary)) {
      warnings.push(
        '你已开启内置 ID 主键，同时业务字段里还有主键勾选，请确认是否真的需要复合主键。'
      )
    }
    return warnings
  })

  const enabledOptions = computed(() => {
    const options: string[] = []
    if (generatorForm.includePrimaryId) options.push('内置主键ID')
    if (generatorForm.includeStatusField) options.push('状态字段')
    if (generatorForm.includeRemarkField) options.push('备注字段')
    if (generatorForm.includeAuditFields) options.push('审计字段')
    if (generatorForm.includeDeletedField) options.push('逻辑删除字段')
    if (generatorForm.includeDropStatement) options.push('DROP语句')
    if (generatorForm.includeAutoIncrementStatement) options.push('AUTO_INCREMENT设置')
    return options
  })

  const buildTypeSql = (field: FieldRow) => {
    const upperType = field.type.toUpperCase() as SqlFieldType
    const unsignedSql = field.unsigned && getFieldMeta(upperType).allowUnsigned ? ' UNSIGNED' : ''
    if (upperType === 'VARCHAR') return `VARCHAR(${field.length || '100'})`
    if (upperType === 'DECIMAL') return `DECIMAL(${field.length || '18,2'})${unsignedSql}`
    if (['INT', 'BIGINT', 'TINYINT'].includes(upperType)) return `${upperType}${unsignedSql}`
    return upperType
  }

  const formatDefaultClause = (field: FieldRow) => {
    const value = field.defaultValue.trim()
    if (!value) return field.nullable ? ' DEFAULT NULL' : ''
    if (
      field.type === 'DATETIME' &&
      value.toUpperCase() === 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    ) {
      return ' DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    }
    if (value.toUpperCase() === 'NULL') return ' DEFAULT NULL'
    if (value.toUpperCase() === 'CURRENT_TIMESTAMP') return ' DEFAULT CURRENT_TIMESTAMP'
    if (/^-?\d+(\.\d+)?$/.test(value)) return ` DEFAULT ${value}`
    return ` DEFAULT '${escapeSqlString(value)}'`
  }

  const buildColumnSql = (field: FieldRow) => {
    const nullableClause = field.nullable ? '' : ' NOT NULL'
    const defaultClause = formatDefaultClause(field)
    const autoIncrementClause = field.autoIncrement ? ' AUTO_INCREMENT' : ''
    const commentClause = field.comment ? ` COMMENT '${escapeSqlComment(field.comment)}'` : ''
    return `    \`${field.name}\` ${buildTypeSql(field)}${nullableClause}${defaultClause}${autoIncrementClause}${commentClause}`
  }

  const buildIndexSql = (tableName: string) => {
    const primaryFields = runtimeFields.value
      .filter((item) => item.primary)
      .map((item) => `\`${item.name}\``)
    const lines: string[] = []
    if (primaryFields.length) lines.push(`    PRIMARY KEY (${primaryFields.join(', ')})`)

    runtimeFields.value.forEach((field) => {
      if (!field.name.trim() || field.primary || field.indexType === 'NONE') return
      const safeName = field.name.trim()
      if (field.indexType === 'UNIQUE') {
        lines.push(`    UNIQUE KEY \`uk_${tableName}_${safeName}\` (\`${safeName}\`)`)
      }
      if (field.indexType === 'INDEX') {
        lines.push(`    KEY \`idx_${tableName}_${safeName}\` (\`${safeName}\`)`)
      }
    })
    return lines
  }

  const generatedSql = computed(() => {
    const tableName = normalizedTableName.value || 'your_table_name'
    const columns = runtimeFields.value
      .filter((item) => item.name.trim())
      .map((item) => buildColumnSql(item))
    const indexes = buildIndexSql(tableName)
    const tableComment = generatorForm.tableComment.trim() || '请补充表注释'
    const body = [...columns, ...indexes].join(',\n')
    const statements: string[] = []

    if (generatorForm.includeDropStatement) {
      statements.push(`DROP TABLE IF EXISTS \`${tableName}\`;`, '')
    }
    statements.push(
      `CREATE TABLE \`${tableName}\` (\n${body}\n) ENGINE=${generatorForm.engine} DEFAULT CHARSET=${generatorForm.charset} COLLATE=${generatorForm.collation} COMMENT='${escapeSqlComment(tableComment)}';`
    )
    if (generatorForm.includeAutoIncrementStatement && generatorForm.includePrimaryId) {
      statements.push(
        '',
        `ALTER TABLE \`${tableName}\` AUTO_INCREMENT = ${generatorForm.autoIncrementStart};`
      )
    }
    return statements.join('\n')
  })

  const handleGenerate = () => {
    previewVisible.value = true
  }

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(generatedSql.value)
      ElMessage.success('SQL 已复制到剪贴板')
    } catch {
      ElMessage.error('复制失败，请手动复制')
    }
  }

  const handleDownloadSql = () => {
    const tableName = normalizedTableName.value || 'generated_table'
    const blob = new Blob([generatedSql.value], { type: 'text/sql;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tableName}.sql`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  onMounted(pushBusinessFields)

  return {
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
  }
}
