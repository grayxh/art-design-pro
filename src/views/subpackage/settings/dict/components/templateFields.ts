export type TemplateFieldDef = NonNullable<
  NonNullable<Api.SystemManage.DictTypeItem['formTemplate']>['fields']
>[number]

export interface TemplateFieldRow extends TemplateFieldDef {
  _key: string
  options: Array<{ label: string; value: string }>
}

let keySeed = 0

export const createTemplateFieldRow = (init?: Partial<TemplateFieldRow>): TemplateFieldRow => ({
  _key: `tpl_${++keySeed}`,
  label: init?.label ?? '',
  name: init?.name ?? '',
  type: init?.type ?? 'text',
  required: init?.required ?? false,
  placeholder: init?.placeholder ?? '',
  options: init?.options ? init.options.map((option) => ({ ...option })) : []
})

export const parseTemplateToFields = (
  formTemplate: Api.SystemManage.DictTypeItem['formTemplate']
): TemplateFieldRow[] => {
  if (!formTemplate?.fields?.length) return []

  return formTemplate.fields.map((field) =>
    createTemplateFieldRow({
      label: field.label,
      name: field.name,
      type: field.type,
      required: field.required,
      placeholder: field.placeholder,
      options: field.options
    })
  )
}

export const buildFormTemplate = (
  fields: TemplateFieldRow[]
): Api.SystemManage.DictTypeItem['formTemplate'] => {
  const validFields = fields.filter((field) => field.label.trim() && field.name.trim())
  if (!validFields.length) return null

  return {
    fields: validFields.map((field) => {
      const result: TemplateFieldDef = {
        label: field.label.trim(),
        name: field.name.trim(),
        type: field.type
      }
      if (field.required) result.required = true
      if (field.placeholder?.trim()) result.placeholder = field.placeholder.trim()
      if (field.type === 'select' && field.options.length > 0) {
        result.options = field.options.filter(
          (option) => option.label.trim() && option.value.trim()
        )
      }
      return result
    })
  }
}
