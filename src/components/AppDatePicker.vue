<template>
  <div class="app-date-picker">
    <v-text-field
      ref="textFieldRef"
      :model-value="displayValue"
      :label="label"
      :placeholder="placeholder || 'dd/mm/yyyy'"
      :variant="variant"
      :density="density"
      :hide-details="hideDetails"
      :clearable="clearable"
      :bg-color="bgColor"
      :color="color"
      :theme="theme"
      :disabled="disabled"
      :readonly="readonly"
      :class="['date-text-input', customClass]"
      maxlength="10"
      persistent-placeholder
      @update:model-value="onTextInput"
      @click:clear="onClear"
      @blur="onBlur"
      @keydown="onKeyDown"
    >
      <template #prepend-inner>
        <v-icon icon="mdi-calendar-range" size="18" color="#1e3a8a" class="mr-1"></v-icon>
      </template>

      <template #append-inner>
        <div class="date-picker-icon-wrapper" :title="disabled ? '' : 'ជ្រើសរើសពីប្រតិទិន (Open Calendar)'">
          <v-icon
            icon="mdi-calendar-month-outline"
            size="20"
            color="#1e3a8a"
            class="picker-cal-icon"
          />
          <input
            ref="nativePickerRef"
            type="date"
            :value="modelValue || ''"
            :min="min || undefined"
            :max="max || undefined"
            :disabled="disabled || readonly"
            class="invisible-native-picker"
            tabindex="-1"
            aria-label="ជ្រើសរើសកាលបរិច្ឆេទ"
            @change="onNativePickerChange"
            @click="onNativePickerClick"
          />
        </div>
      </template>
    </v-text-field>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  label: {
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
    default: 'compact',
  },
  hideDetails: {
    type: Boolean,
    default: true,
  },
  clearable: {
    type: Boolean,
    default: true,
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
  min: {
    type: String,
    default: '',
  },
  max: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  customClass: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

const textFieldRef = ref(null)
const nativePickerRef = ref(null)
const displayValue = ref('')
let lastKeyWasBackspace = false

// Format YYYY-MM-DD -> DD/MM/YYYY
const formatIsoToDmy = (isoStr) => {
  if (!isoStr) return ''
  const parts = String(isoStr).trim().split('-')
  if (parts.length === 3 && parts[0].length === 4) {
    const [y, m, d] = parts
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`
  }
  return isoStr
}

// Convert DD/MM/YYYY -> YYYY-MM-DD
const parseDmyToIso = (dmyStr) => {
  if (!dmyStr) return ''
  const clean = String(dmyStr).trim()
  const parts = clean.split('/')
  if (parts.length === 3) {
    const d = parseInt(parts[0], 10)
    const m = parseInt(parts[1], 10)
    const y = parseInt(parts[2], 10)
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 1900 && y <= 2100) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    }
  }
  return ''
}

// Sync from prop modelValue
watch(
  () => props.modelValue,
  (newVal) => {
    const formatted = formatIsoToDmy(newVal)
    if (displayValue.value !== formatted) {
      displayValue.value = formatted
    }
  },
  { immediate: true }
)

const onKeyDown = (e) => {
  lastKeyWasBackspace = e.key === 'Backspace' || e.key === 'Delete'
}

// Handle typing in text input with smart auto-slashes
const onTextInput = (raw) => {
  if (!raw) {
    displayValue.value = ''
    emit('update:modelValue', '')
    emit('change', '')
    return
  }

  // If user pasted ISO format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    const iso = raw.trim()
    displayValue.value = formatIsoToDmy(iso)
    emit('update:modelValue', iso)
    emit('change', iso)
    return
  }

  // Filter only digits
  const digits = raw.replace(/\D/g, '').slice(0, 8)

  let formatted = ''
  if (digits.length > 0) {
    formatted = digits.slice(0, 2)
  }
  if (digits.length >= 3) {
    formatted += '/' + digits.slice(2, 4)
  } else if (digits.length === 2 && !lastKeyWasBackspace && raw.length > displayValue.value.length) {
    formatted += '/'
  }
  if (digits.length >= 5) {
    formatted += '/' + digits.slice(4, 8)
  } else if (digits.length === 4 && !lastKeyWasBackspace && raw.length > displayValue.value.length) {
    formatted += '/'
  }

  displayValue.value = formatted

  // When complete 8 digits entered (DD/MM/YYYY)
  if (digits.length === 8) {
    const iso = parseDmyToIso(formatted)
    if (iso) {
      emit('update:modelValue', iso)
      emit('change', iso)
      return
    }
  }

  // If incomplete
  if (props.modelValue && digits.length < 8) {
    emit('update:modelValue', '')
    emit('change', '')
  }
}

const onBlur = () => {
  // If user left field with valid date, format it properly
  if (displayValue.value) {
    const iso = parseDmyToIso(displayValue.value)
    if (iso) {
      displayValue.value = formatIsoToDmy(iso)
      if (props.modelValue !== iso) {
        emit('update:modelValue', iso)
        emit('change', iso)
      }
    } else if (displayValue.value.length < 10) {
      // Incomplete date entered, reset to prop value
      displayValue.value = formatIsoToDmy(props.modelValue)
    }
  }
}

const onClear = () => {
  displayValue.value = ''
  emit('update:modelValue', '')
  emit('change', '')
}

const onNativePickerClick = () => {
  if (nativePickerRef.value && typeof nativePickerRef.value.showPicker === 'function') {
    try {
      nativePickerRef.value.showPicker()
    } catch (e) {
      // Ignore
    }
  }
}

const onNativePickerChange = (e) => {
  const iso = e.target.value
  if (iso) {
    displayValue.value = formatIsoToDmy(iso)
    emit('update:modelValue', iso)
    emit('change', iso)
  } else {
    displayValue.value = ''
    emit('update:modelValue', '')
    emit('change', '')
  }
}
</script>

<style scoped>
.app-date-picker {
  position: relative;
  width: 100%;
}

.date-text-input :deep(input) {
  font-family: inherit;
  font-size: 0.85rem;
  letter-spacing: 0.02em;
}

.date-picker-icon-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  cursor: pointer;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.date-picker-icon-wrapper:hover {
  background-color: rgba(30, 58, 138, 0.08);
}

.picker-cal-icon {
  pointer-events: none;
}

.invisible-native-picker {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
}
</style>
