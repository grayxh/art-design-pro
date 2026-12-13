<template>
  <div>
    <div
      v-for="(field, fieldIndex) in fields"
      :key="field._key"
      class="mb-4 rounded-lg border border-solid border-g-200 p-4"
    >
      <div class="mb-3 flex items-center justify-between">
        <span class="text-sm font-medium text-g-700">字段 {{ fieldIndex + 1 }}</span>
        <ElButton
          v-if="!disabled"
          type="danger"
          :icon="Minus"
          circle
          plain
          size="small"
          @click="removeField(fieldIndex)"
        />
      </div>

      <ElRow :gutter="12">
        <ElCol :span="8">
          <ElFormItem label="标签" class="mb-2">
            <ElInput v-model="field.label" :placeholder="labelPlaceholder" :disabled="disabled" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="8">
          <ElFormItem label="字段名" class="mb-2">
            <ElInput v-model="field.name" :placeholder="namePlaceholder" :disabled="disabled" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="8">
          <ElFormItem label="类型" class="mb-2">
            <ElSelect v-model="field.type" class="w-full" :disabled="disabled">
              <ElOption label="文本" value="text" />
              <ElOption label="下拉选择" value="select" />
              <ElOption label="日期" value="date" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElRow :gutter="12">
        <ElCol :span="8">
          <ElFormItem label="占位符" class="mb-2">
            <ElInput v-model="field.placeholder" placeholder="输入提示" :disabled="disabled" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="4">
          <ElFormItem label="必填" class="mb-2">
            <ElSwitch v-model="field.required" :disabled="disabled" />
          </ElFormItem>
        </ElCol>
      </ElRow>

      <template v-if="field.type === 'select'">
        <ElDivider class="my-2" />
        <div class="mb-2 text-xs font-medium text-g-600">下拉选项</div>
        <div
          v-for="(option, optionIndex) in field.options"
          :key="optionIndex"
          class="mb-2 flex items-center gap-2"
        >
          <ElInput
            v-model="option.label"
            placeholder="显示文本"
            style="width: 140px"
            :disabled="disabled"
          />
          <ElInput
            v-model="option.value"
            placeholder="值"
            style="width: 140px"
            :disabled="disabled"
          />
          <ElButton
            v-if="!disabled"
            type="danger"
            :icon="Minus"
            circle
            plain
            size="small"
            @click="field.options.splice(optionIndex, 1)"
          />
        </div>
        <ElButton
          v-if="!disabled"
          type="primary"
          link
          size="small"
          @click="field.options.push({ label: '', value: '' })"
        >
          <ElIcon class="mr-1"><Plus /></ElIcon>
          添加选项
        </ElButton>
      </template>
    </div>

    <ElButton v-if="!disabled" type="primary" link @click="addField">
      <ElIcon class="mr-1"><Plus /></ElIcon>
      添加字段
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { Minus, Plus } from '@element-plus/icons-vue'
  import { createTemplateFieldRow } from './templateFields'
  import type { TemplateFieldRow } from './templateFields'

  defineOptions({ name: 'TemplateFieldEditor' })

  const fields = defineModel<TemplateFieldRow[]>({ required: true })
  withDefaults(
    defineProps<{
      disabled?: boolean
      labelPlaceholder?: string
      namePlaceholder?: string
    }>(),
    {
      disabled: false,
      labelPlaceholder: '如：姓名',
      namePlaceholder: '如：name'
    }
  )

  const addField = () => fields.value.push(createTemplateFieldRow())
  const removeField = (index: number) => fields.value.splice(index, 1)
</script>
