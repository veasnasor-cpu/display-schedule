<template>
  <div class="app-datetime-picker">
    <div class="d-flex align-center gap-2">
      <!-- Date Part (dd/mm/yyyy) -->
      <div class="flex-grow-1">
        <AppDatePicker
          :model-value="datePart"
          :placeholder="placeholder || 'dd/mm/yyyy'"
          :variant="variant"
          :density="density"
          :bg-color="bgColor"
          :color="color"
          :theme="theme"
          :disabled="disabled"
          :clearable="clearable"
          :min="minDate"
          :max="maxDate"
          @update:model-value="onDateChange"
        />
      </div>

      <!-- Time Part (HH:mm) -->
      <div class="time-field-wrap">
        <v-text-field
          :model-value="timePart"
          type="time"
          :variant="variant"
          :density="density"
          :bg-color="bgColor"
          :color="color"
          :theme="theme"
          :disabled="disabled"
          :hide-details="true"
          prepend-inner-icon="mdi-clock-outline"
          class="time-picker-input"
          @update:model-value="onTimeChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppDatePicker from '@/components/AppDatePicker.vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: 'dd/mm/yyyy',
  },
  variant: {
    type: String,
    default: 'outlined',
  },
  density: {
    type: String,
    default: 'comfortable',
  },
  bgColor: {
    type: String,
    default: '#f8fafc',
  },
  color: {
    type: String,
    default: '#1e3a8a',
  },
  theme: {
    type: String,
    default: 'light',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  minDate: {
    type: String,
    default: '',
  },
  maxDate: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

// Parse modelValue into date and time
const datePart = computed(() => {
  if (!props.modelValue) return ''
  const val = props.modelValue.replace(' ', 'T')
  return val.split('T')[0] || ''
})

const timePart = computed(() => {
  if (!props.modelValue) return '09:00'
  const val = props.modelValue.replace(' ', 'T')
  const time = val.split('T')[1]
  if (!time) return '09:00'
  return time.slice(0, 5)
})

const onDateChange = (newDate) => {
  if (!newDate) {
    emit('update:modelValue', '')
    emit('change', '')
    return
  }
  const time = timePart.value || '09:00'
  const combined = `${newDate}T${time}`
  emit('update:modelValue', combined)
  emit('change', combined)
}

const onTimeChange = (newTime) => {
  const time = newTime || '09:00'
  const date = datePart.value || new Date().toISOString().slice(0, 10)
  const combined = `${date}T${time}`
  emit('update:modelValue', combined)
  emit('change', combined)
}
</script>

<style scoped>
.app-datetime-picker {
  width: 100%;
}

.time-field-wrap {
  width: 140px;
  flex-shrink: 0;
}

.time-picker-input :deep(input) {
  font-family: inherit;
  font-size: 0.85rem;
  letter-spacing: 0.02em;
}
</style>
