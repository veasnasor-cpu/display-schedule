<template>
  <div class="serc-top-management-page">
    <!-- Top Official Header -->
    <AdminHeader active-page="events" />

    <!-- Main Body Container -->
    <main class="main-workspace-container">
      <!-- 2. KPI Summary Stat Cards (identical to TopManagementSchedule) -->
      <section class="summary-kpi-section">
        <div class="kpi-header-row">
          <div class="kpi-title-flex">
            <span class="kpi-indicator-dot"></span>
            <h2 class="kpi-main-heading font-weight-bold">ទិដ្ឋភាពទូទៅនៃកម្មវិធី (Event Overview)</h2>
          </div>
          <span class="kpi-sub-heading">ស្ថិតិតាមដានសកម្មភាព និងកិច្ចប្រជុំនានា</span>
        </div>

        <div class="kpi-cards-grid">
          <div
            v-for="stat in statCards"
            :key="stat.title"
            class="kpi-stat-card"
          >
            <div>
              <div class="card-metric-title">{{ stat.title }}</div>
              <div class="card-metric-number">{{ stat.value }}</div>
              <div class="card-metric-sub">{{ stat.subtitle }}</div>
            </div>
            <div :class="['card-icon-box', stat.iconBoxClass]">
              <v-icon :icon="stat.icon" size="24"></v-icon>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Floating Filter & Action Sub-Bar (White Card) -->
      <div class="floating-filter-card" theme="light">
        <!-- Event Scope Nature Pills -->
        <div class="nature-pills-wrap d-flex align-center flex-wrap gap-2 mb-3 pb-2 border-b-slate">
          <span class="status-label mr-1">វិសាលភាពកម្មវិធី៖</span>
          <button
            type="button"
            :class="['nature-chip', { active: filters.nature === 'all' }]"
            @click="filters.nature = 'all'; onFilterChange()"
          >
            <v-icon icon="mdi-calendar-multiselect" size="14" class="mr-1"></v-icon>
            កម្មវិធីទាំងអស់ (All)
          </button>
          <button
            type="button"
            :class="['nature-chip', { active: filters.nature === 'general' }]"
            @click="filters.nature = 'general'; onFilterChange()"
          >
            <v-icon icon="mdi-office-building-outline" size="14" class="mr-1"></v-icon>
            កម្មវិធីទូទៅ (General)
          </button>
          <button
            type="button"
            :class="['nature-chip nature-chip-gold', { active: filters.nature === 'personal' }]"
            @click="filters.nature = 'personal'; onFilterChange()"
          >
            <v-icon icon="mdi-shield-star" size="14" class="mr-1"></v-icon>
            កាលវិភាគផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ (Leadership Personal)
          </button>
        </div>

        <!-- Row 1: Search, Official, Location (3 Columns) -->
        <v-row dense align="center" class="mb-2">
          <!-- Search -->
          <v-col cols="12" sm="4" md="4">
            <div class="search-input-wrap">
              <v-icon icon="mdi-magnify" size="18" class="search-icon"></v-icon>
              <input
                v-model="filters.search"
                type="text"
                placeholder="ស្វែងរកតាមចំណងជើង, លេខកូដ, ឬខ្លឹមសារ..."
                class="filter-input-text"
                @input="onSearchInput"
              />
              <button v-if="filters.search" class="clear-search-btn" @click="filters.search = ''; onFilterChange()">
                <v-icon icon="mdi-close" size="14"></v-icon>
              </button>
            </div>
          </v-col>

          <!-- Official Selector (Leadership) -->
          <v-col cols="12" sm="4" md="4">
            <v-select
              v-model="filters.official_id"
              :items="officialsList"
              item-title="full_name_kh"
              item-value="guid"
              label="ថ្នាក់ដឹកនាំ"
              placeholder="គ្រប់ថ្នាក់ដឹកនាំ"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              bg-color="#f8fafc"
              color="#d97706"
              theme="light"
              class="custom-v-select"
              @update:model-value="onFilterChange"
            />
          </v-col>

          <!-- Location Selector -->
          <v-col cols="12" sm="4" md="4">
            <v-select
              v-model="filters.location_id"
              :items="locationOptions"
              item-title="name"
              item-value="id"
              label="ទីតាំង / បន្ទប់ប្រជុំ"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              bg-color="#f8fafc"
              color="#1e3a8a"
              theme="light"
              class="custom-v-select"
              @update:model-value="onFilterChange"
            />
          </v-col>
        </v-row>

        <!-- Row 2: Event Type, Start Date, End Date + Reset Button (3 Columns) -->
        <v-row dense align="center">
          <!-- Event Type Selector -->
          <v-col cols="12" sm="4" md="4">
            <v-select
              v-model="filters.event_type_id"
              :items="eventTypeOptions"
              item-title="name"
              item-value="id"
              label="ប្រភេទកម្មវិធី"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              bg-color="#f8fafc"
              color="#1e3a8a"
              theme="light"
              class="custom-v-select"
              @update:model-value="onFilterChange"
            />
          </v-col>

          <!-- Start Date -->
          <v-col cols="12" sm="4" md="4">
            <AppDatePicker
              v-model="filters.start_date"
              label="ចាប់ពីថ្ងៃ (dd/mm/yyyy)"
              placeholder="dd/mm/yyyy"
              variant="outlined"
              density="compact"
              :hide-details="true"
              clearable
              bg-color="#f8fafc"
              color="#1e3a8a"
              theme="light"
              class="custom-v-date"
              @change="onFilterChange"
            />
          </v-col>

          <!-- End Date + Reset Button -->
          <v-col cols="12" sm="4" md="4">
            <div class="d-flex align-center gap-2">
              <AppDatePicker
                v-model="filters.end_date"
                label="ដល់ថ្ងៃ (dd/mm/yyyy)"
                placeholder="dd/mm/yyyy"
                variant="outlined"
                density="compact"
                :hide-details="true"
                clearable
                bg-color="#f8fafc"
                color="#1e3a8a"
                theme="light"
                class="custom-v-date flex-grow-1"
                :min="filters.start_date || undefined"
                @change="onFilterChange"
              />
              <button class="btn-reset-filters flex-shrink-0" @click="resetFilters" title="សម្អាតតម្រងទាំងអស់">
                <v-icon icon="mdi-filter-off" size="15" class="mr-1"></v-icon>
                សម្អាត
              </button>
            </div>
          </v-col>
        </v-row>

        <!-- Status Filter Pills -->
        <div class="status-pills-row mt-3 pt-3 border-t-slate">
          <span class="status-label mr-2">ស្ថានភាព៖</span>
          <button
            v-for="st in statusFilters"
            :key="st.code"
            :class="['status-filter-chip', { active: filters.status === st.code }]"
            :style="filters.status === st.code && st.color ? { backgroundColor: st.color, borderColor: st.color, color: '#ffffff' } : {}"
            @click="toggleStatusFilter(st.code)"
          >
            <span
              v-if="st.color && filters.status !== st.code"
              class="status-chip-dot"
              :style="{ backgroundColor: st.color }"
            ></span>
            {{ st.label }}
          </button>
        </div>
      </div>

      <!-- Assistant Guidance Banner -->
      <v-alert
        v-if="authStore.isAssistant"
        type="info"
        variant="tonal"
        color="#1e3a8a"
        class="mb-3 rounded-lg"
        density="comfortable"
      >
        <div class="d-flex align-center justify-space-between flex-wrap gap-2">
          <div class="text-caption font-weight-medium text-slate-800">
            <v-icon icon="mdi-shield-account" size="18" color="#d97706" class="mr-1"></v-icon>
            <strong>តួនាទីជំនួយការ (Assistant Mode)៖</strong>
            លោកអ្នកមានសិទ្ធិគ្រប់គ្រងកាលវិភាគផ្ទាល់ខ្លួនរបស់ថ្នាក់ដឹកនាំ។ ការគ្រប់គ្រងកម្មវិធីទូទៅរបស់អង្គភាពត្រូវបានកំណត់ត្រឹមមើលប៉ុណ្ណោះ។
          </div>
          <router-link to="/calendar" class="text-caption font-weight-bold text-decoration-underline text-blue-900">
            <v-icon icon="mdi-calendar-arrow-right" size="16" class="mr-1"></v-icon>
            ទៅកាន់ប្រតិទិនថ្នាក់ដឹកនាំ (Personal Calendar)
          </router-link>
        </div>
      </v-alert>

      <!-- 4. Main Event Table Card -->
      <div class="position-accordion-card">
        <!-- Table Top Bar with Gradient Accent Header -->
        <div class="accordion-header-bar header-bg-dg">
          <div class="header-left-wrap">
            <v-icon icon="mdi-calendar-multiselect" size="20" class="mr-2 text-amber"></v-icon>
            <span class="group-title-label font-weight-bold">
              តារាងបញ្ជីកម្មវិធី និងកិច្ចប្រជុំ (Event Schedule Directory)
            </span>
            <span class="badge-item-count ml-2">{{ pagination.total }} កម្មវិធី</span>
          </div>

          <div class="header-right-wrap">
            <button v-if="authStore.canManageSettings" class="btn-header-action mr-2" @click="$router.push('/settings')" title="ការកំណត់ទិន្នន័យគោល និងសិទ្ធិ (Settings)">
              <v-icon icon="mdi-cog" size="16" class="mr-1"></v-icon>
              ការកំណត់
            </button>
            <button class="btn-header-action mr-2" @click="loadData" :disabled="loading">
              <v-icon icon="mdi-refresh" size="16" class="mr-1"></v-icon>
              ផ្ទុកឡើងវិញ
            </button>
            <button v-if="authStore.canCreateGeneral" class="btn-create-event" @click="openCreateDialog">
              <v-icon icon="mdi-plus-circle" size="17" class="mr-1"></v-icon>
              បង្កើតកម្មវិធីថ្មី
            </button>
          </div>
        </div>

        <!-- Table Responsive Container -->
        <div class="table-responsive-container">
          <table class="serc-data-table">
            <thead>
              <tr>
                <th class="th-title">ឈ្មោះកម្មវិធី / Title</th>
                <th class="th-chair">ប្រធានអង្គប្រជុំ</th>
                <th class="th-type">ប្រភេទ</th>
                <th class="th-time">កាលបរិច្ឆេទ & ម៉ោង</th>
                <th class="th-location">ទីតាំង / បន្ទប់</th>
                <th class="th-status text-center">ស្ថានភាព</th>
                <th class="th-action text-center">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="text-center py-8">
                  <v-progress-circular indeterminate color="#1e3a8a" size="36" class="mb-2"></v-progress-circular>
                  <div class="text-caption text-slate-500 font-weight-medium">កំពុងផ្ទុកទិន្នន័យកម្មវិធី...</div>
                </td>
              </tr>

              <tr v-else-if="events.length === 0">
                <td colspan="7" class="text-center py-10">
                  <v-icon icon="mdi-calendar-remove" size="44" color="#94a3b8" class="mb-2"></v-icon>
                  <div class="text-body-1 text-slate-700 font-weight-bold">មិនមានទិន្នន័យកម្មវិធីទេ</div>
                  <div class="text-caption text-slate-400 mb-3">អ្នកអាចចាប់ផ្តើមបង្កើតកម្មវិធីថ្មីបាន</div>
                  <button v-if="authStore.canCreateGeneral" class="btn-create-event" @click="openCreateDialog">
                    បង្កើតកម្មវិធីដំបូង
                  </button>
                </td>
              </tr>

              <tr v-for="item in events" :key="item.id" class="schedule-data-row">
                <!-- Title & Description -->
                <td class="td-title">
                  <div class="d-flex align-center flex-wrap gap-1 mb-1" v-if="item.is_personal">
                    <span class="badge-personal-lead">
                      <v-icon icon="mdi-shield-star" size="13" class="mr-1"></v-icon>
                      កាលវិភាគផ្ទាល់ខ្លួន៖ {{ item.official?.full_name_kh || item.official?.name || item.leader_by || 'ថ្នាក់ដឹកនាំ' }}
                      <span v-if="item.official?.position_name" class="ml-1 opacity-80">({{ item.official.position_name }})</span>
                    </span>
                    <span v-if="item.is_private" class="badge-private-pill">
                      <v-icon icon="mdi-lock" size="11" class="mr-1"></v-icon>
                      សម្ងាត់
                    </span>
                  </div>
                  <div class="agenda-subject-title">{{ item.title }}</div>
                  <div class="agenda-subject-desc" v-if="item.description">
                    {{ item.description }}
                  </div>
                  <!-- Mini tags for quick overview of requirements and participants -->
                  <div class="d-flex align-center flex-wrap gap-1 mt-1" v-if="(item.requirements && item.requirements.length > 0) || (item.participants && item.participants.length > 0)">
                    <span
                      v-if="item.requirements && item.requirements.length > 0"
                      class="badge-mini-req"
                      :title="item.requirements.map(r => `${r.requirement?.name || 'តម្រូវការ'}: ${r.quantity} ${r.note ? '(' + r.note + ')' : ''}`).join('\n')"
                    >
                      <v-icon icon="mdi-tools" size="11" class="mr-1"></v-icon>
                      {{ item.requirements.length }} តម្រូវការ
                    </span>
                    <span
                      v-if="item.participants && item.participants.length > 0"
                      class="badge-mini-parts"
                      :title="item.participants.map(p => `${p.display_name || p.name} (${getRoleLabel(p.role)})`).join('\n')"
                    >
                      <v-icon icon="mdi-account-multiple-outline" size="11" class="mr-1"></v-icon>
                      {{ item.participants.length }} នាក់
                    </span>
                  </div>
                </td>

                <!-- Chairperson (ប្រធានអង្គប្រជុំ) -->
                <td class="td-chair">
                  <div v-if="getChairpersons(item).length > 0" class="d-flex flex-column gap-1">
                    <div
                      v-for="chair in getChairpersons(item)"
                      :key="chair.id || chair.name"
                      class="chairperson-badge-wrap"
                    >
                      <div class="d-flex align-center">
                        <v-icon icon="mdi-account-tie" size="16" color="#1e3a8a" class="mr-1 flex-shrink-0"></v-icon>
                        <span class="chairperson-name font-weight-bold">
                          {{ chair.display_name || chair.name }}
                        </span>
                      </div>
                      <div v-if="chair.display_position || chair.position" class="chairperson-position text-caption ml-5">
                        {{ chair.display_position || chair.position }}
                      </div>
                    </div>
                  </div>
                  <span v-else class="text-slate-400 text-caption italic">
                    - មិនទាន់កំណត់ -
                  </span>
                </td>

                <!-- Type & Department -->
                <td class="td-type">
                  <div>
                    <span class="role-tag-pill">
                      {{ item.event_type?.name || 'ទូទៅ' }}
                    </span>
                  </div>
                  <div class="dept-sub-text mt-1 text-truncate" :title="item.department?.name || 'នាយកដ្ឋានទូទៅ'">
                    <v-icon icon="mdi-office-building-outline" size="13" class="mr-1 text-slate-400 flex-shrink-0"></v-icon>
                    <span>{{ item.department?.name || 'នាយកដ្ឋានទូទៅ' }}</span>
                  </div>
                </td>

                <!-- Date & Time -->
                <td class="td-time">
                  <div class="d-flex align-center time-text font-weight-bold">
                    <v-icon icon="mdi-calendar" size="14" color="#1e3a8a" class="mr-1"></v-icon>
                    <span>{{ formatDate(item.start_at) }}</span>
                  </div>
                  <div class="time-sub text-slate-500">
                    {{ formatTime(item.start_at) }} - {{ formatTime(item.end_at) }}
                  </div>
                </td>

                <!-- Location -->
                <td class="td-location">
                  <div v-if="item.location || item.location_name" class="d-flex flex-column gap-0">
                    <div class="d-flex align-center">
                      <v-icon icon="mdi-map-marker" size="14" color="#ef4444" class="mr-1 flex-shrink-0"></v-icon>
                      <span class="text-slate-800 font-weight-medium text-truncate" :title="item.location?.name || item.location_name">
                        {{ item.location?.name || item.location_name }}
                      </span>
                      <a
                        v-if="item.map_link || item.location?.map_link"
                        :href="item.map_link || item.location?.map_link"
                        target="_blank"
                        class="ml-1 text-blue flex-shrink-0"
                        title="មើលផែនទី (Google Maps)"
                        @click.stop
                      >
                        <v-icon icon="mdi-google-maps" size="14" color="#ef4444"></v-icon>
                      </a>
                    </div>
                    <div v-if="item.room || item.location?.room" class="room-sub-text text-caption text-slate-500 ml-4">
                      {{ item.room || item.location?.room }}
                    </div>
                  </div>
                  <span v-else class="text-slate-400 text-caption">- មិនទាន់កំណត់ -</span>
                </td>

                <!-- Status Badge (Matching TopManagementSchedule) -->
                <td class="td-status text-center">
                  <span :class="['status-chip', getStatusBadgeClass(item.status)]" :style="getStatusBadgeStyle(item.status)">
                    <span class="dot-indicator" :style="getStatusDotStyle(item.status)"></span>
                    <span>{{ getStatusKhmer(item.status) }}</span>
                  </span>
                </td>

                <!-- Actions -->
                <td class="td-action text-center">
                  <div class="d-flex justify-center align-center gap-1">
                    <!-- Inspect Details -->
                    <button class="btn-action-icon text-blue" title="មើលលម្អិត" @click="openDetailDialog(item)">
                      <v-icon icon="mdi-eye" size="16"></v-icon>
                    </button>

                    <!-- Edit -->
                    <button v-if="authStore.canEditGeneral" class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditDialog(item)">
                      <v-icon icon="mdi-pencil" size="16"></v-icon>
                    </button>

                    <!-- Change Status -->
                    <button v-if="authStore.canApproveGeneral || authStore.canEditGeneral" class="btn-action-icon text-green" title="ប្តូរស្ថានភាព" @click="openStatusDialog(item)">
                      <v-icon icon="mdi-swap-horizontal-bold" size="16"></v-icon>
                    </button>

                    <!-- Delete -->
                    <button v-if="authStore.canDeleteGeneral" class="btn-action-icon text-red" title="លុប" @click="openDeleteDialog(item)">
                      <v-icon icon="mdi-delete" size="16"></v-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table Pagination Footer Bar -->
        <div class="table-pagination-bar px-4 py-3 d-flex align-center justify-space-between flex-wrap gap-3">
          <div class="pagination-info-text text-caption font-weight-medium text-slate-600">
            <template v-if="pagination.total > 0">
              បង្ហាញពី <strong class="text-blue-900">{{ pagination.from }}</strong> ដល់ <strong class="text-blue-900">{{ pagination.to }}</strong> នៃ <strong class="text-blue-900">{{ pagination.total }}</strong> កម្មវិធី
            </template>
            <template v-else>
              មិនមានទិន្នន័យ
            </template>
          </div>

          <div class="pagination-controls-wrap d-flex align-center flex-wrap gap-3">
            <!-- Per Page Selector -->
            <div class="d-flex align-center gap-2">
              <span class="text-caption text-slate-500 font-weight-medium">ទំព័រនីមួយៗ៖</span>
              <v-select
                v-model="pagination.per_page"
                :items="[10, 15, 25, 50]"
                variant="outlined"
                density="compact"
                hide-details
                theme="light"
                class="per-page-select"
                @update:model-value="onPerPageChange"
              />
            </div>

            <!-- Page Navigation -->
            <v-pagination
              v-model="pagination.page"
              :length="pagination.last_page"
              :total-visible="5"
              density="compact"
              rounded="circle"
              active-color="#1e3a8a"
              theme="light"
              class="custom-v-pagination"
              @update:model-value="onPageChange"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- ======================================================== -->
    <!-- Dialog: Create / Edit Event (Theme Light + Explicit Tabs)-->
    <!-- ======================================================== -->
    <v-dialog v-model="eventDialog" max-width="850" persistent>
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែព័ត៌មានកម្មវិធី (Edit Event)' : 'បង្កើតកម្មវិធីថ្មី (Create New Event)' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="eventDialog = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <!-- High-Contrast Tabs with visible text in both active & inactive states -->
        <v-tabs
          v-model="formTab"
          color="#1e3a8a"
          density="comfortable"
          class="custom-dialog-tabs px-4"
          theme="light"
        >
          <v-tab value="general" class="tab-item">
            <v-icon icon="mdi-information-outline" class="mr-1"></v-icon>
            <span class="tab-title">ព័ត៌មានទូទៅ</span>
          </v-tab>
          <v-tab value="requirements" class="tab-item">
            <v-icon icon="mdi-tools" class="mr-1"></v-icon>
            <span class="tab-title">តម្រូវការចាំបាច់ ({{ form.requirements.length }})</span>
          </v-tab>
          <v-tab value="participants" class="tab-item">
            <v-icon icon="mdi-account-group" class="mr-1"></v-icon>
            <span class="tab-title">អ្នកចូលរួម ({{ form.participants.length }})</span>
          </v-tab>
        </v-tabs>

        <v-card-text class="pa-6 dialog-body-content" style="max-height: 520px; overflow-y: auto;">
          <v-window v-model="formTab">
            <!-- TAB 1: General Info -->
            <v-window-item value="general">
              <v-row dense>
                <!-- Personal Event Toggle Banner -->
                <v-col cols="12" class="mb-2">
                  <div
                    class="pa-3 rounded-lg border d-flex align-center justify-space-between flex-wrap gap-2"
                    :class="form.is_personal ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'"
                  >
                    <div class="d-flex align-center gap-2">
                      <v-icon :icon="form.is_personal ? 'mdi-shield-star' : 'mdi-calendar-multiselect'" :color="form.is_personal ? '#d97706' : '#1e3a8a'" size="22"></v-icon>
                      <div>
                        <div class="text-caption font-weight-bold" :class="form.is_personal ? 'text-amber-900' : 'text-slate-800'">
                          {{ form.is_personal ? 'កម្មវិធីផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ (Personal Leadership Event)' : 'កម្មវិធីទូទៅរបស់អង្គភាព (General Event)' }}
                        </div>
                        <div class="text-caption text-slate-500" style="font-size: 0.72rem;">
                          {{ form.is_personal ? 'កម្មវិធីនេះនឹងត្រូវបានចាត់ជាកាលវិភាគផ្ទាល់ខ្លួនរបស់ថ្នាក់ដឹកនាំ (អគ្គនាយក, អគ្គនាយករង, ប្រធាននាយកដ្ឋាន)' : 'កម្មវិធីការងារ ឬកិច្ចប្រជុំទូទៅក្នុងនិយ័តករមូលបត្រកម្ពុជា' }}
                        </div>
                      </div>
                    </div>
                    <div class="d-flex align-center gap-3">
                      <v-switch
                        v-model="form.is_personal"
                        label="កាលវិភាគផ្ទាល់ខ្លួន"
                        color="#d97706"
                        hide-details
                        density="compact"
                        @update:model-value="onPersonalToggle"
                      />
                    </div>
                  </div>
                </v-col>

                <!-- If Personal Event: Official Selector & Private Toggle -->
                <v-col cols="12" md="8" v-if="form.is_personal">
                  <label class="form-field-label">ថ្នាក់ដឹកនាំសាមី (Official - Positions 3, 4, 5) <span class="text-danger">*</span></label>
                  <v-autocomplete
                    v-model="form.official_id"
                    :items="officialsList"
                    item-title="full_name_kh"
                    item-value="guid"
                    placeholder="ជ្រើសរើសថ្នាក់ដឹកនាំ (ឯ.ឧ អគ្គនាយក, អគ្គនាយករង, ប្រធាននាយកដ្ឋាន)..."
                    variant="outlined"
                    density="comfortable"
                    color="#d97706"
                    bg-color="#ffffff"
                    theme="light"
                    clearable
                    prepend-inner-icon="mdi-shield-star"
                    @update:model-value="onOfficialSelectChange"
                  >
                    <template #item="{ props, item }">
                      <v-list-item v-bind="props" :title="(item.raw || item).full_name_kh || (item.raw || item).display_name" :subtitle="`${(item.raw || item).position_name || ''} - ${(item.raw || item).department_name || ''}`">
                        <template #prepend>
                          <v-avatar size="28" :color="(item.raw || item).position_id === 3 ? '#fef3c7' : '#eff6ff'">
                            <v-icon :icon="(item.raw || item).position_id === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="(item.raw || item).position_id === 3 ? '#d97706' : '#1e3a8a'" size="16"></v-icon>
                          </v-avatar>
                        </template>
                      </v-list-item>
                    </template>
                  </v-autocomplete>
                </v-col>

                <v-col cols="12" md="4" v-if="form.is_personal">
                  <label class="form-field-label">កម្រិតភាពសម្ងាត់</label>
                  <div class="pa-2 rounded border bg-white d-flex align-center justify-space-between" style="height: 48px;">
                    <span class="text-caption d-flex align-center text-slate-700">
                      <v-icon :icon="form.is_private ? 'mdi-lock' : 'mdi-lock-open-outline'" :color="form.is_private ? '#ef4444' : '#64748b'" size="16" class="mr-1"></v-icon>
                      {{ form.is_private ? 'កម្មវិធីសម្ងាត់ (Private)' : 'សាធារណៈ' }}
                    </span>
                    <v-switch
                      v-model="form.is_private"
                      color="#ef4444"
                      hide-details
                      density="compact"
                    />
                  </div>
                </v-col>

                <v-col cols="12">
                  <label class="form-field-label">ឈ្មោះកម្មវិធី ឬកិច្ចប្រជុំ <span class="text-danger">*</span></label>
                  <v-text-field
                    v-model="form.title"
                    placeholder="ឧ. កិច្ចប្រជុំពិភាក្សាការងារផ្សព្វផ្សាយទីផ្សារមូលបត្រ"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                    required
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">ប្រធានអង្គប្រជុំ (Chairperson)</label>
                  <v-autocomplete
                    v-model="formChairpersonOfficer"
                    :items="usersList"
                    item-title="display_name"
                    item-value="guid"
                    placeholder="ជ្រើសរើសប្រធានអង្គប្រជុំ..."
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                    clearable
                    return-object
                    prepend-inner-icon="mdi-account-tie"
                    @update:model-value="onChairpersonChange"
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">ប្រភេទកម្មវិធី <span class="text-danger">*</span></label>
                  <v-select
                    v-model="form.event_type_id"
                    :items="eventTypeOptions"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">នាយកដ្ឋានស្នើសុំ / ទទួលខុសត្រូវ</label>
                  <v-select
                    v-model="form.department_id"
                    :items="departmentOptions"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>

                <!-- Location & Room Selector (Preset or Custom input) -->
                <v-col cols="12">
                  <div class="location-selection-box pa-3 rounded-lg border">
                    <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-2">
                      <label class="form-field-label mb-0 d-flex align-center text-slate-800 font-weight-bold">
                        <v-icon icon="mdi-map-marker-radius" size="18" color="#1e3a8a" class="mr-1"></v-icon>
                        ទីតាំង និងបន្ទប់ប្រជុំ (Location & Room)
                      </label>
                      <div class="d-flex align-center gap-1">
                        <button
                          type="button"
                          :class="['location-toggle-btn', { active: !form.is_custom_location }]"
                          @click="form.is_custom_location = false"
                        >
                          <v-icon icon="mdi-format-list-bulleted" size="14" class="mr-1"></v-icon>
                          ជ្រើសរើសពីបញ្ជី (Select)
                        </button>
                        <button
                          type="button"
                          :class="['location-toggle-btn', { active: form.is_custom_location }]"
                          @click="form.is_custom_location = true; form.location_id = null"
                        >
                          <v-icon icon="mdi-pencil-plus" size="14" class="mr-1"></v-icon>
                          បញ្ចូលទីតាំងផ្ទាល់ខ្លួន (Custom)
                        </button>
                      </div>
                    </div>

                    <!-- Mode 1: Select from Master Locations -->
                    <div v-if="!form.is_custom_location">
                      <v-row dense>
                        <v-col cols="12" md="6">
                          <label class="form-field-label">ជ្រើសរើសទីតាំង / អាគារ</label>
                          <v-select
                            v-model="form.location_id"
                            :items="locationOptions"
                            item-title="name"
                            item-value="id"
                            placeholder="ជ្រើសរើសទីតាំង / បន្ទប់ប្រជុំ..."
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            clearable
                          />
                        </v-col>
                        <v-col cols="12" md="6">
                          <label class="form-field-label">បន្ទប់ជាក់លាក់ (Room / Floor - Optional)</label>
                          <v-text-field
                            v-model="form.room"
                            placeholder="ឧ. បន្ទប់ ៤០១, ជាន់ទី ៤"
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            prepend-inner-icon="mdi-door"
                            clearable
                          />
                        </v-col>
                        <v-col cols="12">
                          <label class="form-field-label">តំណភ្ជាប់ផែនទី (Map Link / Google Map URL - Optional)</label>
                          <v-text-field
                            v-model="form.map_link"
                            placeholder="https://maps.google.com/?q=..."
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            prepend-inner-icon="mdi-google-maps"
                            clearable
                          >
                            <template #append-inner v-if="form.map_link">
                              <a :href="form.map_link" target="_blank" class="text-blue text-caption d-flex align-center text-decoration-none mr-1" title="បើកមើលផែនទី">
                                <v-icon icon="mdi-open-in-new" size="16"></v-icon>
                              </a>
                            </template>
                          </v-text-field>
                        </v-col>
                      </v-row>
                    </div>

                    <!-- Mode 2: Custom Location Name, Room, Link Map -->
                    <div v-else>
                      <v-row dense>
                        <v-col cols="12" md="6">
                          <label class="form-field-label">ឈ្មោះទីតាំង / ស្ថាប័ន / សណ្ឋាគារ <span class="text-danger">*</span></label>
                          <v-text-field
                            v-model="form.location_name"
                            placeholder="ឧ. សណ្ឋាគារ សូហ្វីតែល ភ្នំពេញ, ក្រសួងសេដ្ឋកិច្ច..."
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            prepend-inner-icon="mdi-map-marker"
                            clearable
                          />
                        </v-col>
                        <v-col cols="12" md="6">
                          <label class="form-field-label">បន្ទប់ / សាលប្រជុំ (Room / Hall)</label>
                          <v-text-field
                            v-model="form.room"
                            placeholder="ឧ. បន្ទប់ Grand Ballroom, បន្ទប់ ៣០២"
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            prepend-inner-icon="mdi-door"
                            clearable
                          />
                        </v-col>
                        <v-col cols="12">
                          <label class="form-field-label">តំណភ្ជាប់ផែនទី (Map Link / Google Map URL)</label>
                          <v-text-field
                            v-model="form.map_link"
                            placeholder="https://maps.google.com/?q=..."
                            variant="outlined"
                            density="comfortable"
                            color="#1e3a8a"
                            bg-color="#ffffff"
                            theme="light"
                            prepend-inner-icon="mdi-google-maps"
                            clearable
                          >
                            <template #append-inner v-if="form.map_link">
                              <a :href="form.map_link" target="_blank" class="text-blue text-caption d-flex align-center text-decoration-none mr-1" title="បើកមើលផែនទី">
                                <v-icon icon="mdi-open-in-new" size="16"></v-icon>
                              </a>
                            </template>
                          </v-text-field>
                        </v-col>
                      </v-row>
                    </div>
                  </div>
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">ស្ថានភាពកម្មវិធី</label>
                  <v-select
                    v-model="form.status"
                    :items="statusSelectOptions"
                    item-title="label"
                    item-value="code"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">ចាប់ផ្តើម (កាលបរិច្ឆេទ [dd/mm/yyyy] និងម៉ោង) <span class="text-danger">*</span></label>
                  <AppDateTimePicker
                    v-model="form.start_at"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <label class="form-field-label">បញ្ចប់ (កាលបរិច្ឆេទ [dd/mm/yyyy] និងម៉ោង) <span class="text-danger">*</span></label>
                  <AppDateTimePicker
                    v-model="form.end_at"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>

                <v-col cols="12">
                  <label class="form-field-label">ខ្លឹមសារសង្ខេប ឬកំណត់សម្គាល់</label>
                  <v-textarea
                    v-model="form.description"
                    placeholder="បញ្ចូលព័ត៌មានលម្អិតនៃកម្មវិធី..."
                    variant="outlined"
                    density="comfortable"
                    rows="3"
                    color="#1e3a8a"
                    bg-color="#f8fafc"
                    theme="light"
                  />
                </v-col>
              </v-row>
            </v-window-item>

            <!-- TAB 2: Requirements (High Contrast Text & Cards) -->
            <v-window-item value="requirements">
              <div class="mb-4">
                <div class="tab-subtitle-text mb-3">
                  ជ្រើសរើសតម្រូវការចាំបាច់សម្រាប់កម្មវិធីនេះ៖
                </div>
                <v-row dense>
                  <v-col cols="12" sm="6" v-for="masterReq in masterRequirementsList" :key="masterReq.id">
                    <div
                      class="req-choice-card pa-3"
                      :class="{ 'req-selected': isRequirementSelected(masterReq.id) }"
                      @click="toggleRequirement(masterReq)"
                    >
                      <div class="d-flex align-center justify-space-between">
                        <div class="d-flex align-center">
                          <v-checkbox-btn
                            :model-value="isRequirementSelected(masterReq.id)"
                            color="#1e3a8a"
                            class="mr-2"
                          />
                          <div>
                            <div class="req-card-title">{{ masterReq.name }}</div>
                            <div class="req-card-code">កូដ៖ {{ masterReq.code }}</div>
                          </div>
                        </div>
                      </div>

                      <!-- Sub inputs when selected -->
                      <div v-if="isRequirementSelected(masterReq.id)" class="mt-3 pt-2 border-t" @click.stop>
                        <v-row dense>
                          <v-col cols="4">
                            <v-text-field
                              v-model.number="getRequirementItem(masterReq.id).quantity"
                              type="number"
                              label="ចំនួន"
                              density="compact"
                              variant="outlined"
                              hide-details
                              color="#1e3a8a"
                              bg-color="#ffffff"
                              theme="light"
                            />
                          </v-col>
                          <v-col cols="8">
                            <v-text-field
                              v-model="getRequirementItem(masterReq.id).note"
                              label="កំណត់ចំណាំ (ឧ. ត្រជាក់)"
                              density="compact"
                              variant="outlined"
                              hide-details
                              color="#1e3a8a"
                              bg-color="#ffffff"
                              theme="light"
                            />
                          </v-col>
                        </v-row>
                      </div>
                    </div>
                  </v-col>
                </v-row>
              </div>
            </v-window-item>

            <!-- TAB 3: Participants -->
            <v-window-item value="participants">
              <!-- Add Internal Officer -->
              <div class="participant-add-box pa-4 mb-4">
                <div class="participant-add-title mb-2">បន្ថែមមន្ត្រី ន.ម.ក. (Internal User)</div>
                <v-row dense align="center">
                  <v-col cols="12" sm="6">
                    <v-autocomplete
                      v-model="selectedOfficer"
                      :items="usersList"
                      item-title="display_name"
                      item-value="guid"
                      label="ស្វែងរកឈ្មោះមន្ត្រី ន.ម.ក."
                      variant="outlined"
                      density="compact"
                      hide-details
                      return-object
                      color="#1e3a8a"
                      bg-color="#ffffff"
                      theme="light"
                    />
                  </v-col>
                  <v-col cols="8" sm="4">
                    <v-select
                      v-model="officerRole"
                      :items="roleOptions"
                      label="តួនាទីក្នុងកម្មវិធី"
                      variant="outlined"
                      density="compact"
                      hide-details
                      color="#1e3a8a"
                      bg-color="#ffffff"
                      theme="light"
                    />
                  </v-col>
                  <v-col cols="4" sm="2">
                    <button class="btn-dialog-submit w-100" @click="addInternalOfficer">
                      បន្ថែម
                    </button>
                  </v-col>
                </v-row>
              </div>

              <!-- Add External Guest -->
              <div class="participant-add-box pa-4 mb-4">
                <div class="participant-add-title mb-2">បន្ថែមភ្ញៀវខាងក្រៅ (External Guest)</div>
                <v-row dense align="center">
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="guestName" label="ឈ្មោះភ្ញៀវ" density="compact" variant="outlined" hide-details color="#1e3a8a" bg-color="#ffffff" theme="light" />
                  </v-col>
                  <v-col cols="6" sm="3">
                    <v-text-field v-model="guestPosition" label="តួនាទី" density="compact" variant="outlined" hide-details color="#1e3a8a" bg-color="#ffffff" theme="light" />
                  </v-col>
                  <v-col cols="6" sm="3">
                    <v-text-field v-model="guestOrg" label="ស្ថាប័ន / ក្រុមហ៊ុន" density="compact" variant="outlined" hide-details color="#1e3a8a" bg-color="#ffffff" theme="light" />
                  </v-col>
                  <v-col cols="12" sm="2">
                    <button class="btn-today w-100" @click="addExternalGuest">
                      បន្ថែមភ្ញៀវ
                    </button>
                  </v-col>
                </v-row>
              </div>

              <!-- Participant List Table -->
              <div class="tab-subtitle-text mb-2">
                បញ្ជីអ្នកចូលរួមដែលបានជ្រើសរើស ({{ form.participants.length }} នាក់)
              </div>
              <div class="border rounded-lg overflow-hidden bg-white">
                <table class="serc-data-table modal-inner-table">
                  <thead>
                    <tr>
                      <th>ឈ្មោះ</th>
                      <th>តួនាទី</th>
                      <th>ស្ថាប័ន</th>
                      <th>តួនាទីក្នុងកម្មវិធី</th>
                      <th class="text-center">សកម្មភាព</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="form.participants.length === 0">
                      <td colspan="5" class="text-center text-slate-500 py-3">មិនទាន់មានអ្នកចូលរួមនៅឡើយ</td>
                    </tr>
                    <tr v-for="(p, idx) in form.participants" :key="idx" class="participant-row">
                      <td class="font-weight-bold text-slate-900">{{ p.name }}</td>
                      <td class="text-slate-600 text-caption">{{ p.position || '-' }}</td>
                      <td class="text-slate-600 text-caption">{{ p.organization || 'ន.ម.ក.' }}</td>
                      <td>
                        <span class="role-tag-pill">{{ getRoleLabel(p.role) }}</span>
                      </td>
                      <td class="text-center">
                        <button class="btn-action-icon text-red" @click="removeParticipant(idx)">
                          <v-icon icon="mdi-close" size="14"></v-icon>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </v-window-item>
          </v-window>
        </v-card-text>

        <!-- Dialog Footer Actions -->
        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="eventDialog = false">បោះបង់ (Cancel)</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="saveEvent">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'បង្កើតកម្មវិធី' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- Dialog: View Event Details (Theme Light + High Contrast)-->
    <!-- ======================================================== -->
    <v-dialog v-model="detailDialog" max-width="750">
      <v-card v-if="selectedEvent" class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <span class="event-code-pill mr-2">{{ selectedEvent.event_code }}</span>
            <span class="dialog-title-text font-weight-bold text-truncate">{{ selectedEvent.title }}</span>
          </div>
          <button class="btn-close-dialog" @click="detailDialog = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-6" style="max-height: 520px; overflow-y: auto;">
          <!-- Top Info Grid -->
          <v-row class="mb-4">
            <v-col cols="6" sm="3">
              <div class="detail-meta-label">ស្ថានភាព</div>
              <span :class="['status-chip mt-1', getStatusBadgeClass(selectedEvent.status)]" :style="getStatusBadgeStyle(selectedEvent.status)">
                <span class="dot-indicator" :style="getStatusDotStyle(selectedEvent.status)"></span>
                <span>{{ getStatusKhmer(selectedEvent.status) }}</span>
              </span>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="detail-meta-label">ប្រភេទកម្មវិធី</div>
              <div class="detail-meta-value mt-1">{{ selectedEvent.event_type?.name || '-' }}</div>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="detail-meta-label">កាលបរិច្ឆេទ</div>
              <div class="detail-meta-value mt-1">{{ formatDate(selectedEvent.start_at) }}</div>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="detail-meta-label">ម៉ោង</div>
              <div class="detail-meta-value mt-1">
                {{ formatTime(selectedEvent.start_at) }} - {{ formatTime(selectedEvent.end_at) }}
              </div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="detail-meta-label">ទីតាំង / បន្ទប់ប្រជុំ</div>
              <div class="detail-meta-value mt-1">
                <div class="d-flex align-center flex-wrap gap-1">
                  <v-icon icon="mdi-map-marker" size="16" color="#ef4444"></v-icon>
                  <span>{{ selectedEvent.location?.name || selectedEvent.location_name || 'មិនទាន់កំណត់' }}</span>
                  <span class="text-caption text-slate-700 font-weight-bold" v-if="selectedEvent.room || selectedEvent.location?.room">
                    ({{ selectedEvent.room || selectedEvent.location?.room }})
                  </span>
                  <span class="text-caption text-slate-500" v-if="selectedEvent.location?.floor">
                    (ជាន់ទី {{ selectedEvent.location.floor }})
                  </span>
                </div>
                <div v-if="selectedEvent.map_link || selectedEvent.location?.map_link" class="mt-1">
                  <a
                    :href="selectedEvent.map_link || selectedEvent.location?.map_link"
                    target="_blank"
                    class="map-link-btn"
                  >
                    <v-icon icon="mdi-google-maps" size="15" class="mr-1" color="#ef4444"></v-icon>
                    មើលទីតាំងលើផែនទី (View on Map)
                    <v-icon icon="mdi-open-in-new" size="12" class="ml-1"></v-icon>
                  </a>
                </div>
              </div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="detail-meta-label">នាយកដ្ឋាន</div>
              <div class="detail-meta-value mt-1">{{ selectedEvent.department?.name || '-' }}</div>
            </v-col>
            <v-col cols="12">
              <div class="detail-meta-label">ប្រធានអង្គប្រជុំ (Chairperson)</div>
              <div class="detail-meta-value mt-1 d-flex align-center">
                <v-icon icon="mdi-account-tie" size="18" color="#1e3a8a" class="mr-1"></v-icon>
                <span v-if="getChairpersons(selectedEvent).length > 0" class="text-blue-900 font-weight-bold">
                  {{ getChairpersons(selectedEvent).map(c => `${c.display_name || c.name}${c.display_position || c.position ? ' (' + (c.display_position || c.position) + ')' : ''}`).join(', ') }}
                </span>
                <span v-else class="text-slate-400 font-weight-normal text-caption italic">
                  - មិនទាន់កំណត់ -
                </span>
              </div>
            </v-col>
          </v-row>

          <div v-if="selectedEvent.description" class="pa-3 mb-4 rounded-lg bg-slate-50 border">
            <div class="detail-meta-label mb-1">ខ្លឹមសារកម្មវិធី៖</div>
            <div class="text-body-2 text-slate-800">{{ selectedEvent.description }}</div>
          </div>

          <!-- Requirements Section -->
          <div class="mb-4">
            <div class="section-heading-blue font-weight-bold mb-2">
              <v-icon icon="mdi-tools" size="16" class="mr-1"></v-icon> តម្រូវការចាំបាច់ (Requirements)
            </div>
            <div v-if="selectedEvent.requirements && selectedEvent.requirements.length > 0" class="d-flex flex-wrap gap-2">
              <span
                v-for="r in selectedEvent.requirements"
                :key="r.id"
                class="req-tag-pill mr-2 mb-2"
              >
                {{ r.requirement?.name || `តម្រូវការ #${r.requirement_id}` }}:
                <strong class="ml-1 text-blue-900">{{ r.quantity }}</strong>
                <span v-if="r.note" class="text-caption text-slate-500 ml-1">({{ r.note }})</span>
              </span>
            </div>
            <div v-else class="text-caption text-slate-500">គ្មានតម្រូវការពិសេស</div>
          </div>

          <!-- Participants Section -->
          <div class="mb-4">
            <div class="section-heading-blue font-weight-bold mb-2">
              <v-icon icon="mdi-account-group" size="16" class="mr-1"></v-icon> អ្នកចូលរួម (Participants)
            </div>
            <div v-if="selectedEvent.participants && selectedEvent.participants.length > 0" class="d-flex flex-wrap gap-2">
              <span
                v-for="p in selectedEvent.participants"
                :key="p.id"
                class="participant-pill mr-2 mb-2"
              >
                <v-icon icon="mdi-account" size="14" class="mr-1 text-blue"></v-icon>
                {{ p.display_name || p.name }}
                <span class="text-caption text-amber ml-1 font-weight-bold">({{ getRoleLabel(p.role) }})</span>
              </span>
            </div>
            <div v-else class="text-caption text-slate-500">មិនទាន់មានអ្នកចូលរួម</div>
          </div>

          <!-- Notification History -->
          <div class="mb-4">
            <div class="section-heading-blue font-weight-bold mb-2">
              <v-icon icon="mdi-bell-ring" size="16" class="mr-1"></v-icon> ប្រវត្តិជូនដំណឹង (Notifications)
            </div>
            <div v-if="selectedEvent.notifications && selectedEvent.notifications.length > 0">
              <div v-for="notif in selectedEvent.notifications" :key="notif.id" class="notif-item-clean pa-2 mb-1 rounded">
                <div class="d-flex align-center justify-space-between">
                  <div class="font-weight-bold text-slate-900 text-caption">{{ notif.title }}</div>
                  <div class="text-caption text-slate-500">{{ formatDate(notif.created_at) }}</div>
                </div>
                <div class="text-caption text-slate-700" v-if="notif.message">{{ notif.message }}</div>
              </div>
            </div>
            <div v-else class="text-caption text-slate-500">គ្មានប្រវត្តិជូនដំណឹង</div>
          </div>

          <!-- Audit Trail Logs -->
          <div>
            <div class="section-heading-blue font-weight-bold mb-2">
              <v-icon icon="mdi-history" size="16" class="mr-1"></v-icon> កំណត់ហេតុសកម្មភាព (Audit Trail)
            </div>
            <div v-if="selectedEvent.activity_logs && selectedEvent.activity_logs.length > 0">
              <div v-for="log in selectedEvent.activity_logs" :key="log.id" class="log-item-clean pa-2 mb-1 rounded text-caption">
                <span class="text-slate-500 font-mono">{{ formatDateTime(log.created_at) || 'Recently' }}:</span>
                <strong class="text-blue-900 ml-1">{{ log.user_name || 'User' }}</strong>
                <span class="text-slate-800 ml-1">{{ formatActionText(log.action) }}</span>
              </div>
            </div>
            <div v-else class="text-caption text-slate-500">គ្មានកំណត់ហេតុ</div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- Dialog: Change Status (Theme Light)                      -->
    <!-- ======================================================== -->
    <v-dialog v-model="statusDialog" max-width="450">
      <v-card v-if="statusTargetEvent" class="dialog-rounded-card pa-5" theme="light">
        <div class="text-subtitle-1 font-weight-bold text-blue-900 mb-2">
          ប្តូរស្ថានភាពកម្មវិធី (Change Event Status)
        </div>
        <div class="text-caption text-slate-700 mb-4">
          កម្មវិធី៖ <strong class="text-slate-900">{{ statusTargetEvent.title }}</strong>
        </div>

        <v-select
          v-model="newStatusValue"
          :items="statusSelectOptions"
          item-title="label"
          item-value="code"
          label="ជ្រើសរើសស្ថានភាពថ្មី"
          variant="outlined"
          density="comfortable"
          color="#1e3a8a"
          bg-color="#f8fafc"
          theme="light"
          class="mb-3"
        />

        <v-textarea
          v-model="statusNote"
          label="កំណត់ចំណាំ / មូលហេតុ (Optional)"
          rows="2"
          variant="outlined"
          density="comfortable"
          color="#1e3a8a"
          bg-color="#f8fafc"
          theme="light"
          placeholder="ឧ. បានទទួលការឯកភាពពីឯកឧត្តមអគ្គនាយក"
          class="mb-4"
        />

        <div class="d-flex justify-end gap-2">
          <button class="btn-dialog-cancel" @click="statusDialog = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="updatingStatus" @click="submitStatusChange">
            បញ្ជាក់ការផ្លាស់ប្តូរ
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- Dialog: Delete Confirm (Theme Light)                     -->
    <!-- ======================================================== -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card v-if="deleteTargetEvent" class="dialog-rounded-card pa-5 text-center" theme="light">
        <v-icon icon="mdi-alert-circle" size="48" color="#ef4444" class="mx-auto mb-2"></v-icon>
        <div class="text-subtitle-1 font-weight-bold text-slate-900 mb-2">តើអ្នកពិតជាចង់លុបកម្មវិធីនេះមែនទេ?</div>
        <div class="text-caption text-slate-600 mb-4">{{ deleteTargetEvent.title }}</div>

        <div class="d-flex justify-center gap-2">
          <button class="btn-dialog-cancel" @click="deleteDialog = false">ទេ, មិនលុប</button>
          <button class="btn-delete-confirm" :disabled="deleting" @click="confirmDelete">
            បាទ/ចាស, លុបកម្មវិធី
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- Dialog: Logout Confirm (Theme Light)                     -->
    <!-- ======================================================== -->
    <v-dialog v-model="confirmLogout" max-width="380">
      <v-card class="dialog-rounded-card pa-5 text-center" theme="light">
        <v-icon icon="mdi-logout" size="40" color="#1e3a8a" class="mx-auto mb-2"></v-icon>
        <div class="text-subtitle-1 font-weight-bold text-slate-900 mb-2">ចាកចេញពីប្រព័ន្ធ?</div>
        <div class="text-caption text-slate-600 mb-4">តើអ្នកពិតជាចង់ចាកចេញពីគណនី Super User នេះមែនទេ?</div>
        <div class="d-flex justify-center gap-2">
          <button class="btn-dialog-cancel" @click="confirmLogout = false">បោះបង់</button>
          <button class="btn-delete-confirm" @click="handleLogout">ចាកចេញ</button>
        </div>
      </v-card>
    </v-dialog>

    <!-- Notification Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500" location="top right">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AdminHeader from '@/components/AdminHeader.vue'
import AppDatePicker from '@/components/AppDatePicker.vue'
import AppDateTimePicker from '@/components/AppDateTimePicker.vue'
import logoUrl from '@/assets/logo.png'
import useAuthStore from '@/stores/auth'
import eventApi from '@/services/api'

const router = useRouter()
const authStore = useAuthStore()

// State
const loading = ref(false)
const saving = ref(false)
const updatingStatus = ref(false)
const deleting = ref(false)
const events = ref([])
const eventTypeOptions = ref([])
const locationOptions = ref([])
const departmentOptions = ref([])
const masterRequirementsList = ref([])
const usersList = ref([])
const officialsList = ref([])
const statusList = ref([])

const currentDateTime = ref('')

// Filters
const filters = reactive({
  search: '',
  nature: 'all',
  official_id: null,
  location_id: null,
  event_type_id: null,
  status: '',
  start_date: '',
  end_date: '',
})

// Pagination & KPI Summary
const pagination = reactive({
  page: 1,
  per_page: 15,
  total: 0,
  last_page: 1,
  from: 0,
  to: 0,
})

const stats = reactive({
  total: 0,
  today: 0,
})

// Dialogs
const eventDialog = ref(false)
const isEditing = ref(false)
const formTab = ref('general')
const detailDialog = ref(false)
const selectedEvent = ref(null)
const statusDialog = ref(false)
const statusTargetEvent = ref(null)
const newStatusValue = ref('approved')
const statusNote = ref('')
const deleteDialog = ref(false)
const deleteTargetEvent = ref(null)
const confirmLogout = ref(false)

// Form State
const form = reactive({
  id: null,
  title: '',
  description: '',
  event_type_id: null,
  department_id: null,
  location_id: null,
  location_name: '',
  room: '',
  map_link: '',
  is_custom_location: false,
  is_personal: false,
  official_id: null,
  is_private: false,
  start_at: '',
  end_at: '',
  status: 'pending',
  requirements: [],
  participants: [],
})

// Temp Participant add fields
const selectedOfficer = ref(null)
const officerRole = ref('participant')
const guestName = ref('')
const guestPosition = ref('')
const guestOrg = ref('')

const roleOptions = [
  { title: 'អ្នករៀបចំ (Organizer)', value: 'organizer' },
  { title: 'ប្រធានអង្គប្រជុំ (Chairperson)', value: 'chairperson' },
  { title: 'អ្នកចូលរួម (Participant)', value: 'participant' },
  { title: 'វាគ្មិន (Speaker)', value: 'speaker' },
  { title: 'លេខាធិការ (Secretary)', value: 'secretary' },
  { title: 'ភ្ញៀវកិត្តិយស (Guest)', value: 'guest' },
]

const getRoleLabel = (role) => {
  const found = roleOptions.find(r => r.value === role)
  if (found) {
    return found.title.split(' ')[0]
  }
  return role || 'អ្នកចូលរួម'
}

// Chairperson helper & state
const formChairpersonOfficer = ref(null)

const getChairpersons = (item) => {
  if (!item || !item.participants || !Array.isArray(item.participants)) return []
  return item.participants.filter(p => p.role === 'chairperson')
}

const onChairpersonChange = (officer) => {
  const existingIdx = form.participants.findIndex(p => p.role === 'chairperson')
  if (officer) {
    let off = officer
    if (typeof off === 'string') {
      off = usersList.value.find(u => u.guid === off) || { guid: off }
    }
    const name = off.display_name || off.full_name_kh || off.full_name || 'ប្រធានអង្គប្រជុំ'
    const position = off.position_name || (off.position ? off.position.NAME : '') || ''
    const guid = off.guid || off.GUID || null

    const chairObj = {
      user_id: guid,
      name: name,
      position: position,
      organization: 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
      role: 'chairperson',
      attendance_status: 'confirmed',
    }

    if (existingIdx >= 0) {
      form.participants[existingIdx] = chairObj
    } else {
      form.participants.unshift(chairObj)
    }
  } else {
    if (existingIdx >= 0) {
      form.participants.splice(existingIdx, 1)
    }
  }
}

// Personal event helpers
const onPersonalToggle = (val) => {
  if (!val) {
    form.official_id = null
    form.is_private = false
  } else if (!form.official_id && officialsList.value.length > 0) {
    // Default to first official or current user if match
    form.official_id = officialsList.value[0].guid
    onOfficialSelectChange(form.official_id)
  }
}

const onOfficialSelectChange = (officialGuid) => {
  if (!officialGuid) return
  const off = officialsList.value.find(o => o.guid === officialGuid)
  if (off) {
    const chairObj = {
      user_id: off.guid,
      name: off.full_name_kh || off.name,
      position: off.position_name,
      organization: 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
      role: 'chairperson',
      attendance_status: 'confirmed',
    }
    const existingIdx = form.participants.findIndex(p => p.role === 'chairperson')
    if (existingIdx >= 0) {
      form.participants[existingIdx] = chairObj
    } else {
      form.participants.unshift(chairObj)
    }
    formChairpersonOfficer.value = {
      guid: off.guid,
      display_name: off.full_name_kh,
      position_name: off.position_name,
    }
  }
}

// Snackbar
const snackbar = reactive({
  show: false,
  text: '',
  color: 'success',
})

const showToast = (text, color = 'success') => {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

// Dynamic Status dictionary & filters
const defaultStatusFilters = [
  { code: '', label: 'ទាំងអស់ (All)', color: null },
  { code: 'pending', label: 'កំពុងរង់ចាំ', color: '#F59E0B' },
  { code: 'approved', label: 'បានអនុម័ត', color: '#3B82F6' },
  { code: 'confirmed', label: 'បានបញ្ជាក់', color: '#6366F1' },
  { code: 'completed', label: 'បានបញ្ចប់', color: '#10B981' },
  { code: 'draft', label: 'សេចក្តីព្រាង', color: '#6B7280' },
  { code: 'cancelled', label: 'បានបោះបង់', color: '#EF4444' },
]

const statusFilters = computed(() => {
  if (!statusList.value || statusList.value.length === 0) {
    return defaultStatusFilters
  }

  const dynamicItems = statusList.value
    .filter(s => s.is_active !== false && s.is_active !== 0)
    .sort((a, b) => (a.order_num ?? 99) - (b.order_num ?? 99))
    .map(s => ({
      code: s.code,
      label: s.name_kh || s.name || s.code,
      color: s.color || null,
    }))

  return [
    { code: '', label: 'ទាំងអស់ (All)', color: null },
    ...dynamicItems,
  ]
})

const defaultStatusSelectOptions = [
  { code: 'draft', label: 'សេចក្តីព្រាង (Draft)' },
  { code: 'pending', label: 'កំពុងរង់ចាំ (Pending)' },
  { code: 'approved', label: 'បានអនុម័ត (Approved)' },
  { code: 'confirmed', label: 'បានបញ្ជាក់ (Confirmed)' },
  { code: 'completed', label: 'បានបញ្ចប់ (Completed)' },
  { code: 'cancelled', label: 'បានបោះបង់ (Cancelled)' },
]

const statusSelectOptions = computed(() => {
  if (!statusList.value || statusList.value.length === 0) {
    return defaultStatusSelectOptions
  }

  return statusList.value
    .filter(s => s.is_active !== false && s.is_active !== 0)
    .sort((a, b) => (a.order_num ?? 99) - (b.order_num ?? 99))
    .map(s => ({
      code: s.code,
      label: s.name_kh && s.name ? `${s.name_kh} (${s.name})` : (s.name_kh || s.name || s.code),
      color: s.color || null,
    }))
})

// Stats Cards Computation with TopManagementSchedule classes
const statCards = computed(() => {
  return [
    { title: 'កម្មវិធីសរុប', value: stats.total, subtitle: 'កម្មវិធីក្នុងប្រព័ន្ធ', icon: 'mdi-calendar-multiselect', iconBoxClass: 'icon-box-blue' },
    { title: 'កម្មវិធីថ្ងៃនេះ', value: stats.today, subtitle: 'កាលវិភាគថ្ងៃនេះ', icon: 'mdi-calendar-today', iconBoxClass: 'icon-box-amber' },
  ]
})

// Helpers for badges matching TopManagementSchedule
const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'approved':
    case 'confirmed':
      return 'badge-confirmed'
    case 'pending':
      return 'badge-pending'
    case 'completed':
      return 'badge-completed'
    case 'cancelled':
      return 'badge-postponed'
    case 'draft':
      return 'badge-draft'
    default:
      return 'badge-completed'
  }
}

const getStatusBadgeStyle = (status) => {
  const found = statusList.value.find(s => s.code === status)
  if (found && found.color && !['approved', 'confirmed', 'pending', 'completed', 'cancelled', 'draft'].includes(status)) {
    return {
      backgroundColor: `${found.color}18`,
      color: found.color,
      borderColor: `${found.color}44`,
    }
  }
  return {}
}

const getStatusDotStyle = (status) => {
  const found = statusList.value.find(s => s.code === status)
  if (found && found.color && !['approved', 'confirmed', 'pending', 'completed', 'cancelled', 'draft'].includes(status)) {
    return {
      backgroundColor: found.color,
    }
  }
  return {}
}

const getStatusKhmer = (status) => {
  if (!status) return '-'
  const found = statusList.value.find(s => s.code === status)
  if (found) {
    return found.name_kh || found.name || status
  }
  switch (status) {
    case 'approved': return 'បានអនុម័ត'
    case 'confirmed': return 'បានបញ្ជាក់'
    case 'completed': return 'បានបញ្ចប់'
    case 'cancelled': return 'បានបោះបង់'
    case 'pending': return 'កំពុងរង់ចាំ'
    case 'draft': return 'សេចក្តីព្រាង'
    default: return status
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${day}/${month}/${year} ${hours}:${minutes}`
}

const formatTime = (dateStr) => {
  if (!dateStr) return '--:--'
  const d = new Date(dateStr)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const formatActionText = (action) => {
  switch (action) {
    case 'created_event': return 'បានបង្កើតកម្មវិធី'
    case 'updated_event': return 'បានកែប្រែព័ត៌មានកម្មវិធី'
    case 'changed_location': return 'បានប្តូរទីតាំងកម្មវិធី'
    case 'rescheduled_event': return 'បានប្តូរកាលបរិច្ឆេទ/ម៉ោង'
    case 'status_changed_to_approved': return 'បានអនុម័តកម្មវិធី'
    case 'status_changed_to_confirmed': return 'បានបញ្ជាក់កម្មវិធី'
    case 'status_changed_to_completed': return 'បានបញ្ចប់កម្មវិធី'
    case 'status_changed_to_cancelled': return 'បានបោះបង់កម្មវិធី'
    case 'added_requirement': return 'បានបន្ថែមតម្រូវការចាំបាច់'
    case 'added_participant': return 'បានបន្ថែមអ្នកចូលរួម'
    default: return action
  }
}

let searchDebounceTimer = null
const onSearchInput = () => {
  clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    loadData(true)
  }, 350)
}

const onPageChange = (newPage) => {
  pagination.page = newPage
  loadData(false)
}

const onPerPageChange = (newPerPage) => {
  pagination.per_page = Number(newPerPage)
  loadData(true)
}

// Data Fetching with Pagination
const loadData = async (resetPage = false) => {
  if (resetPage) {
    pagination.page = 1
  }
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      per_page: pagination.per_page,
    }
    if (filters.search) params.search = filters.search
    if (filters.location_id) params.location_id = filters.location_id
    if (filters.event_type_id) params.event_type_id = filters.event_type_id
    if (filters.status) params.status = filters.status
    if (filters.start_date) params.start_date = filters.start_date
    if (filters.end_date) params.end_date = filters.end_date

    // Filter by nature
    if (filters.nature === 'personal') {
      params.is_personal = 1
    } else if (filters.nature === 'general') {
      params.is_personal = 0
    }
    if (filters.official_id) {
      params.official_id = filters.official_id
    }

    const res = await eventApi.getEvents(params)
    events.value = res.data || []

    if (res.pagination) {
      pagination.total = res.pagination.total ?? 0
      pagination.last_page = res.pagination.last_page ?? 1
      pagination.page = res.pagination.current_page ?? pagination.page
      pagination.from = res.pagination.from ?? (events.value.length > 0 ? (pagination.page - 1) * pagination.per_page + 1 : 0)
      pagination.to = res.pagination.to ?? Math.min(pagination.page * pagination.per_page, pagination.total)
    } else if (res.total !== undefined) {
      pagination.total = res.total
      pagination.last_page = Math.ceil(res.total / pagination.per_page) || 1
      pagination.from = events.value.length > 0 ? (pagination.page - 1) * pagination.per_page + 1 : 0
      pagination.to = Math.min(pagination.page * pagination.per_page, pagination.total)
    } else {
      pagination.total = events.value.length
      pagination.last_page = 1
      pagination.from = events.value.length > 0 ? 1 : 0
      pagination.to = events.value.length
    }

    // Update KPI summary stats
    if (res.summary) {
      stats.total = res.summary.total ?? pagination.total
      stats.today = res.summary.total_today ?? 0
    } else {
      stats.total = pagination.total
      const todayStr = new Date().toISOString().slice(0, 10)
      stats.today = events.value.filter(e => e.start_at && e.start_at.startsWith(todayStr)).length
    }
  } catch (err) {
    showToast(err.message || 'បរាជ័យក្នុងការទាញយកទិន្នន័យ', 'error')
  } finally {
    loading.value = false
  }
}

const loadMasterData = async () => {
  try {
    const [typesRes, locsRes, deptsRes, reqsRes, usersRes, statusesRes, officialsRes] = await Promise.all([
      eventApi.getEventTypes().catch(() => ({ data: [] })),
      eventApi.getLocations().catch(() => ({ data: [] })),
      eventApi.getDepartments().catch(() => ({ data: [] })),
      eventApi.getMasterRequirements().catch(() => ({ data: [] })),
      eventApi.getUsers().catch(() => ({ data: [] })),
      eventApi.getEventStatuses().catch(() => ({ data: [] })),
      eventApi.getOfficials().catch(() => ({ data: [] })),
    ])

    eventTypeOptions.value = typesRes.data || []
    locationOptions.value = locsRes.data || []
    departmentOptions.value = deptsRes.data || []
    masterRequirementsList.value = reqsRes.data || []
    usersList.value = usersRes.data || []
    statusList.value = statusesRes.data || []
    officialsList.value = officialsRes.data || []
  } catch (e) {
    console.error('Master data loading error:', e)
  }
}

const onFilterChange = () => {
  loadData(true)
}

const toggleStatusFilter = (code) => {
  if (filters.status === code) {
    filters.status = ''
  } else {
    filters.status = code
  }
  loadData(true)
}

const resetFilters = () => {
  filters.search = ''
  filters.nature = 'all'
  filters.official_id = null
  filters.location_id = null
  filters.event_type_id = null
  filters.status = ''
  filters.start_date = ''
  filters.end_date = ''
  loadData(true)
}

// Requirements helpers
const isRequirementSelected = (reqId) => {
  return form.requirements.some(r => Number(r.requirement_id) === Number(reqId))
}

const getRequirementItem = (reqId) => {
  let item = form.requirements.find(r => Number(r.requirement_id) === Number(reqId))
  if (!item) {
    item = { requirement_id: Number(reqId), quantity: 1, note: '', status: 'requested' }
    form.requirements.push(item)
  }
  return item
}

const toggleRequirement = (masterReq) => {
  const reqId = Number(masterReq.id)
  const index = form.requirements.findIndex(r => Number(r.requirement_id) === reqId)
  if (index >= 0) {
    form.requirements.splice(index, 1)
  } else {
    form.requirements.push({
      requirement_id: reqId,
      quantity: 1,
      note: '',
      status: 'requested',
    })
  }
}

// Participants helpers
const addInternalOfficer = () => {
  if (!selectedOfficer.value) return
  let officer = selectedOfficer.value
  if (typeof officer === 'string') {
    officer = usersList.value.find(u => u.guid === officer) || { guid: officer }
  }
  const name = officer.display_name || officer.full_name_kh || officer.full_name || 'មន្ត្រី ន.ម.ក.'
  const position = officer.position_name || (officer.position ? officer.position.NAME : '') || ''
  const guid = officer.guid || officer.GUID || null

  const newP = {
    user_id: guid,
    name: name,
    position: position,
    organization: 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
    role: officerRole.value || 'participant',
    attendance_status: 'confirmed',
  }

  // If user selected chairperson role, update formChairpersonOfficer and replace existing chair if any
  if (newP.role === 'chairperson') {
    const existingIdx = form.participants.findIndex(p => p.role === 'chairperson')
    if (existingIdx >= 0) {
      form.participants.splice(existingIdx, 1)
    }
    formChairpersonOfficer.value = officer
  }

  form.participants.push(newP)
  selectedOfficer.value = null
}

const addExternalGuest = () => {
  if (!guestName.value) return
  form.participants.push({
    user_id: null,
    name: guestName.value,
    position: guestPosition.value || '',
    organization: guestOrg.value || 'ដៃគូសហការ',
    role: 'guest',
    attendance_status: 'invited',
  })
  guestName.value = ''
  guestPosition.value = ''
  guestOrg.value = ''
}

const removeParticipant = (index) => {
  const removed = form.participants[index]
  if (removed && removed.role === 'chairperson') {
    formChairpersonOfficer.value = null
  }
  form.participants.splice(index, 1)
}

// Create / Edit Dialog
const openCreateDialog = () => {
  isEditing.value = false
  formTab.value = 'general'
  form.id = null
  form.title = ''
  form.description = ''
  form.event_type_id = eventTypeOptions.value[0]?.id || 1
  form.department_id = departmentOptions.value[0]?.id || 26
  form.location_id = locationOptions.value[0]?.id || 1
  form.location_name = ''
  form.room = ''
  form.map_link = ''
  form.is_custom_location = false
  form.is_personal = filters.nature === 'personal'
  form.official_id = filters.official_id || null
  form.is_private = false

  const now = new Date()
  const start = new Date(now.getTime() + 60 * 60 * 1000)
  const end = new Date(now.getTime() + 3 * 60 * 60 * 1000)
  form.start_at = start.toISOString().slice(0, 16)
  form.end_at = end.toISOString().slice(0, 16)
  form.status = 'pending'
  form.requirements = []
  form.participants = []
  formChairpersonOfficer.value = null

  if (form.is_personal && form.official_id) {
    onOfficialSelectChange(form.official_id)
  }

  eventDialog.value = true
}

const openEditDialog = async (item) => {
  isEditing.value = true
  formTab.value = 'general'
  form.id = item.id
  form.title = item.title
  form.description = item.description || ''
  form.event_type_id = item.event_type_id
  form.department_id = item.department_id
  form.location_id = item.location_id || null
  form.location_name = item.location_name || (!item.location_id && item.location?.name ? item.location.name : '')
  form.room = item.room || item.location?.room || ''
  form.map_link = item.map_link || item.location?.map_link || ''
  form.is_custom_location = Boolean(!item.location_id && (item.location_name || item.room || item.map_link))
  form.is_personal = Boolean(item.is_personal)
  form.official_id = item.official_id || null
  form.is_private = Boolean(item.is_private)
  form.start_at = item.start_at ? item.start_at.slice(0, 16).replace(' ', 'T') : ''
  form.end_at = item.end_at ? item.end_at.slice(0, 16).replace(' ', 'T') : ''
  form.status = item.status || 'pending'

  // Pre-fill immediately from item
  form.requirements = (item.requirements || []).map(r => ({
    requirement_id: Number(r.requirement_id),
    quantity: Number(r.quantity) || 1,
    note: r.note || '',
    status: r.status || 'requested',
  }))

  form.participants = (item.participants || []).map(p => ({
    user_id: p.user_id || null,
    name: p.display_name || p.name || '',
    position: p.display_position || p.position || '',
    organization: p.organization || 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
    role: p.role || 'participant',
    attendance_status: p.attendance_status || 'confirmed',
  }))

  // Look for chairperson in item.participants
  const chairP = (item.participants || []).find(p => p.role === 'chairperson')
  if (chairP) {
    const matched = usersList.value.find(u => u.guid === chairP.user_id)
    formChairpersonOfficer.value = matched || {
      guid: chairP.user_id,
      display_name: chairP.display_name || chairP.name,
      position_name: chairP.display_position || chairP.position,
    }
  } else {
    formChairpersonOfficer.value = null
  }

  eventDialog.value = true

  // Also fetch single event detail to guarantee latest relations
  try {
    const res = await eventApi.getEvent(item.id)
    const fresh = res.data || res
    if (fresh && form.id === item.id) {
      if (fresh.location_id !== undefined) form.location_id = fresh.location_id
      if (fresh.location_name !== undefined) form.location_name = fresh.location_name || ''
      if (fresh.room !== undefined) form.room = fresh.room || ''
      if (fresh.map_link !== undefined) form.map_link = fresh.map_link || ''
      if (!fresh.location_id && (fresh.location_name || fresh.room || fresh.map_link)) {
        form.is_custom_location = true
      }
      if (Array.isArray(fresh.requirements)) {
        form.requirements = fresh.requirements.map(r => ({
          requirement_id: Number(r.requirement_id),
          quantity: Number(r.quantity) || 1,
          note: r.note || '',
          status: r.status || 'requested',
        }))
      }
      if (Array.isArray(fresh.participants)) {
        form.participants = fresh.participants.map(p => ({
          user_id: p.user_id || null,
          name: p.display_name || p.name || '',
          position: p.display_position || p.position || '',
          organization: p.organization || 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
          role: p.role || 'participant',
          attendance_status: p.attendance_status || 'confirmed',
        }))
        const freshChair = fresh.participants.find(p => p.role === 'chairperson')
        if (freshChair) {
          const matched = usersList.value.find(u => u.guid === freshChair.user_id)
          formChairpersonOfficer.value = matched || {
            guid: freshChair.user_id,
            display_name: freshChair.display_name || freshChair.name,
            position_name: freshChair.display_position || freshChair.position,
          }
        } else {
          formChairpersonOfficer.value = null
        }
      }
    }
  } catch (e) {
    console.warn('Could not re-fetch event detail:', e)
  }
}

const saveEvent = async () => {
  if (!form.title) {
    showToast('សូមបញ្ចូលឈ្មោះកម្មវិធី!', 'error')
    formTab.value = 'general'
    return
  }

  if (form.is_custom_location && !form.location_name && !form.room) {
    showToast('សូមបញ្ចូលឈ្មោះទីតាំង ឬបន្ទប់!', 'error')
    formTab.value = 'general'
    return
  }

  saving.value = true
  try {
    const payload = {
      title: form.title,
      description: form.description,
      event_type_id: form.event_type_id,
      department_id: form.department_id,
      location_id: form.is_custom_location ? null : form.location_id,
      location_name: form.is_custom_location ? (form.location_name || null) : null,
      room: form.room || null,
      map_link: form.map_link || null,
      is_personal: Boolean(form.is_personal),
      official_id: form.is_personal ? form.official_id : null,
      is_private: form.is_personal ? Boolean(form.is_private) : false,
      start_at: form.start_at.replace('T', ' '),
      end_at: form.end_at.replace('T', ' '),
      status: form.status,
      participant_count: form.participants.length,
      requirements: form.requirements.map(r => ({
        requirement_id: Number(r.requirement_id),
        quantity: Number(r.quantity) || 1,
        note: r.note || '',
        status: r.status || 'requested',
      })),
      participants: form.participants.map(p => ({
        user_id: p.user_id || null,
        name: p.name || p.display_name || '',
        position: p.position || '',
        organization: p.organization || 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
        role: p.role || 'participant',
        attendance_status: p.attendance_status || 'confirmed',
      })),
    }

    if (isEditing.value && form.id) {
      await eventApi.updateEvent(form.id, payload)
      showToast('បានកែប្រែកម្មវិធីដោយជោគជ័យ!')
      eventDialog.value = false
      loadData(false)
    } else {
      await eventApi.createEvent(payload)
      showToast('បានបង្កើតកម្មវិធីថ្មីដោយជោគជ័យ!')
      eventDialog.value = false
      loadData(true)
    }
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Details Dialog
const openDetailDialog = async (item) => {
  selectedEvent.value = item
  detailDialog.value = true
  try {
    const res = await eventApi.getEvent(item.id)
    selectedEvent.value = res.data || res || item
  } catch {
    // Already set to item
  }
}

// Status Dialog
const openStatusDialog = (item) => {
  statusTargetEvent.value = item
  newStatusValue.value = item.status
  statusNote.value = ''
  statusDialog.value = true
}

const submitStatusChange = async () => {
  if (!statusTargetEvent.value) return
  updatingStatus.value = true
  try {
    await eventApi.changeStatus(statusTargetEvent.value.id, newStatusValue.value, statusNote.value)
    showToast(`បានផ្លាស់ប្តូរស្ថានភាពទៅជា "${getStatusKhmer(newStatusValue.value)}"`)
    statusDialog.value = false
    loadData(false)
  } catch (err) {
    showToast(err.message || 'បរាជ័យក្នុងការផ្លាស់ប្តូរស្ថានភាព', 'error')
  } finally {
    updatingStatus.value = false
  }
}

// Delete Dialog
const openDeleteDialog = (item) => {
  deleteTargetEvent.value = item
  deleteDialog.value = true
}

const confirmDelete = async () => {
  if (!deleteTargetEvent.value) return
  deleting.value = true
  try {
    await eventApi.deleteEvent(deleteTargetEvent.value.id)
    showToast('បានលុបកម្មវិធីដោយជោគជ័យ!')
    deleteDialog.value = false
    if (events.value.length === 1 && pagination.page > 1) {
      pagination.page -= 1
    }
    loadData(false)
  } catch (err) {
    showToast(err.message || 'បរាជ័យក្នុងការលុបកម្មវិធី', 'error')
  } finally {
    deleting.value = false
  }
}

// Logout
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

// Clock Timer
onMounted(() => {
  loadMasterData()
  loadData()

  const updateClock = () => {
    const now = new Date()
    const day = String(now.getDate()).padStart(2, '0')
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const year = now.getFullYear()
    const dmy = `${day}/${month}/${year}`
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    const khmerWeekdays = ['ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍']
    const weekday = khmerWeekdays[now.getDay()]
    currentDateTime.value = `${weekday}, ${dmy}, ${timeStr}`
  }
  updateClock()
  setInterval(updateClock, 1000)
})
</script>

<style scoped>
/* Base Page Container from TopManagementSchedule */
.serc-top-management-page {
  background-color: #2f3191 !important;
  color: #0f172a;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', sans-serif !important;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* 1. Official White Top Header */
.official-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: #ffffff !important;
  border-bottom: 1px solid rgba(30, 58, 138, 0.1);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(12px);
}

.header-inner {
  max-width: 1680px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
}

.header-brand-block {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.logo-container {
  padding: 4px;
  border-radius: 12px;
  background-color: #ffffff;
  border: 1px solid rgba(30, 58, 138, 0.15);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.logo-container:hover {
  transform: scale(1.05);
}

.serc-logo-img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.header-titles-col {
  display: flex;
  flex-direction: column;
}

.title-top-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.khmer-agency-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: #172554 !important;
  letter-spacing: 0.02em;
}

.font-moul {
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
}

.gold-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: #f59e0b;
}

.official-badge {
  font-size: 0.6875rem;
  font-weight: 700;
  color: #92400e !important;
  background-color: #fef3c7 !important;
  border: 1px solid rgba(245, 158, 11, 0.35);
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
}

.english-agency-name {
  font-size: 0.74rem;
  font-weight: 700;
  color: #1e3a8a !important;
  letter-spacing: 0.02em;
  line-height: 1.25;
  margin: 0.1rem 0 0;
}

.subtitle-text {
  font-size: 0.7rem;
  font-weight: 500;
  color: #64748b !important;
  margin: 0.1rem 0 0;
}

.header-actions-block {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.live-clock-badge {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.clock-text {
  font-size: 0.75rem;
  font-weight: 600;
  color: #334155;
}

.public-display-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.75rem;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e3a8a !important;
  text-decoration: none;
  transition: all 0.15s ease;
}

.public-display-link:hover {
  background-color: #e2e8f0;
}

.btn-header-settings {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.42rem 0.75rem;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e3a8a !important;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-header-settings:hover {
  background-color: #dbeafe;
  border-color: #93c5fd;
}

.settings-menu-list {
  border-radius: 12px !important;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.admin-profile-badge {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.admin-name {
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e293b;
}

.admin-role {
  font-size: 0.65rem;
  color: #d97706;
  font-weight: 700;
  text-transform: uppercase;
}

.decorative-royal-stripe {
  height: 4px;
  width: 100%;
  background: linear-gradient(90deg, #172554 0%, #f59e0b 50%, #172554 100%);
}

/* 2. Main Workspace */
.main-workspace-container {
  max-width: 1680px;
  width: 100%;
  margin: 0 auto;
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-sizing: border-box;
}

/* 3. KPI Section */
.summary-kpi-section {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.kpi-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.kpi-title-flex {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.kpi-indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background-color: #f59e0b;
}

.kpi-main-heading {
  font-size: 0.88rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #ffffff !important;
  margin: 0;
}

.kpi-sub-heading {
  font-size: 0.75rem;
  font-weight: 500;
  color: #bfdbfe !important;
}

.kpi-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
}

.kpi-stat-card {
  background: #ffffff !important;
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 18px;
  padding: 1.15rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.kpi-stat-card:hover {
  transform: translateY(-2px);
  border-color: #93c5fd;
  box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.12);
}

.card-metric-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: #64748b !important;
}

.card-metric-number {
  font-weight: 800;
  font-size: 1.85rem;
  color: #172554 !important;
  line-height: 1.15;
  margin-top: 0.2rem;
}

.card-metric-sub {
  font-size: 0.7rem;
  color: #64748b !important;
  margin-top: 0.15rem;
}

.card-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-box-blue {
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe !important;
}

.icon-box-indigo {
  background-color: #eef2ff !important;
  color: #3730a3 !important;
  border: 1px solid #c7d2fe !important;
}

.icon-box-amber {
  background-color: #fffbeb !important;
  color: #b45309 !important;
  border: 1px solid #fde68a !important;
}

.icon-box-emerald {
  background-color: #f0fdf4 !important;
  color: #15803d !important;
  border: 1px solid #bbf7d0 !important;
}

/* 4. Floating Filter Card */
.floating-filter-card {
  background-color: #ffffff !important;
  border-radius: 16px;
  padding: 1rem 1.25rem;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  color: #94a3b8;
  pointer-events: none;
}

.filter-input-text {
  width: 100%;
  height: 40px;
  padding: 0.45rem 2rem 0.45rem 2.25rem;
  font-size: 0.78rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #0f172a !important;
  outline: none;
  font-family: inherit;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.custom-v-select :deep(.v-field__input),
.custom-v-date :deep(.v-field__input) {
  font-size: 0.78rem !important;
  font-family: inherit !important;
  min-height: 40px !important;
}

.custom-v-select :deep(.v-field-label),
.custom-v-date :deep(.v-field-label) {
  font-size: 0.75rem !important;
  color: #64748b !important;
}

.filter-input-text:focus {
  border-color: #1e3a8a;
  background-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(30, 58, 138, 0.12);
}

.clear-search-btn {
  position: absolute;
  right: 0.5rem;
  color: #94a3b8;
  background: transparent;
  border: none;
  cursor: pointer;
}

.btn-reset-filters {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
  cursor: pointer;
  padding: 0 0.85rem;
  height: 40px;
  border-radius: 8px;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.btn-reset-filters:hover {
  color: #1e3a8a;
  background-color: #eff6ff;
  border-color: #bfdbfe;
}

.border-t-slate {
  border-top: 1px solid #f1f5f9;
}

.status-label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 600;
}

.status-pills-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.status-filter-chip {
  padding: 0.25rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.15s ease;
}

.status-filter-chip:hover {
  background: #eff6ff;
  color: #1e3a8a;
}

.status-filter-chip.active {
  background: #1e3a8a;
  color: #ffffff !important;
  border-color: #1e3a8a;
}

/* Nature Scope Chips */
.nature-pills-wrap {
  overflow-x: auto;
}

.nature-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.nature-chip:hover {
  background: #eff6ff;
  color: #1e3a8a;
}

.nature-chip.active {
  background: #1e3a8a;
  color: #ffffff !important;
  border-color: #1e3a8a;
}

.nature-chip-gold.active {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%) !important;
  color: #ffffff !important;
  border-color: #b45309 !important;
  box-shadow: 0 2px 6px rgba(217, 119, 6, 0.35);
}

.badge-personal-lead {
  display: inline-flex;
  align-items: center;
  padding: 0.18rem 0.55rem;
  border-radius: 6px;
  background: #fef3c7 !important;
  color: #92400e !important;
  border: 1px solid #fde68a !important;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.3;
}

.badge-private-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
  background: #fee2e2 !important;
  color: #991b1b !important;
  border: 1px solid #fecaca !important;
  font-size: 0.68rem;
  font-weight: 700;
}

.status-chip-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  margin-right: 5px;
  vertical-align: middle;
}

/* 5. Position Accordion Card & Table */
.position-accordion-card {
  background: #ffffff !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 6px 24px -4px rgba(0, 0, 0, 0.1);
}

.accordion-header-bar {
  padding: 0.95rem 1.25rem;
  color: #ffffff !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(15, 23, 42, 0.2);
}

.header-bg-dg {
  background: linear-gradient(90deg, #091024 0%, #172554 45%, #1e3a8a 100%) !important;
}

.header-left-wrap {
  display: flex;
  align-items: center;
}

.group-title-label {
  font-size: 0.92rem;
  color: #ffffff !important;
}

.text-amber {
  color: #f59e0b !important;
}

.badge-item-count {
  padding: 0.2rem 0.65rem;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.header-right-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-header-action {
  display: inline-flex;
  align-items: center;
  padding: 0.38rem 0.75rem;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-header-action:hover {
  background: rgba(255, 255, 255, 0.24);
}

.btn-create-event {
  display: inline-flex;
  align-items: center;
  padding: 0.42rem 0.85rem;
  background-color: #f59e0b !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.35);
  transition: background-color 0.15s ease;
}

.btn-create-event:hover {
  background-color: #d97706 !important;
}

/* Data Table */
.table-responsive-container {
  overflow-x: auto;
  background: #ffffff !important;
}

.serc-data-table {
  width: 100%;
  text-align: left;
  font-size: 0.78rem;
  border-collapse: collapse;
  background: #ffffff !important;
}

.serc-data-table thead tr {
  background-color: #f8fafc !important;
  color: #334155 !important;
  font-weight: 700;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid #e2e8f0;
}

.serc-data-table th,
.serc-data-table td {
  padding: 0.85rem 1rem;
}

.serc-data-table td {
  vertical-align: middle;
}

.schedule-data-row {
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.15s ease;
  background: #ffffff;
}

.schedule-data-row:hover {
  background-color: rgba(239, 246, 255, 0.6) !important;
}

.event-code-pill {
  padding: 0.2rem 0.55rem;
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 6px;
}

.agenda-subject-title {
  font-weight: 700;
  color: #172554 !important;
}

.agenda-subject-desc {
  font-size: 0.72rem;
  color: #64748b !important;
  margin-top: 0.15rem;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.role-tag-pill {
  padding: 0.15rem 0.5rem;
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe;
  font-size: 0.7rem;
  font-weight: 700;
  border-radius: 6px;
}

.time-text {
  color: #172554;
}

.time-sub {
  font-size: 0.7rem;
}

.participant-count-badge {
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  background-color: #eff6ff;
  color: #1e3a8a;
  border: 1px solid #bfdbfe;
  font-size: 0.72rem;
  font-weight: 700;
}

/* Status Chips from TopManagementSchedule */
.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.6875rem;
  font-weight: 700;
  border: 1px solid transparent;
}

.dot-indicator {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
}

.badge-confirmed {
  background-color: #dcfce7 !important;
  color: #15803d !important;
  border-color: #bbf7d0 !important;
}
.badge-confirmed .dot-indicator {
  background-color: #15803d;
}

.badge-pending {
  background-color: #fef3c7 !important;
  color: #b45309 !important;
  border-color: #fde68a !important;
}
.badge-pending .dot-indicator {
  background-color: #d97706;
}

.badge-completed {
  background-color: #f1f5f9 !important;
  color: #475569 !important;
  border-color: #e2e8f0 !important;
}
.badge-completed .dot-indicator {
  background-color: #64748b;
}

.badge-postponed {
  background-color: #fee2e2 !important;
  color: #991b1b !important;
  border-color: #fecaca !important;
}
.badge-postponed .dot-indicator {
  background-color: #dc2626;
}

.badge-draft {
  background-color: #f3f4f6 !important;
  color: #4b5563 !important;
  border-color: #e5e7eb !important;
}
.badge-draft .dot-indicator {
  background-color: #6b7280;
}

/* Action Icons */
.btn-action-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-action-icon:hover {
  background: #eff6ff;
  transform: scale(1.06);
}

.text-blue { color: #1e3a8a; }
.text-green { color: #15803d; }
.text-red { color: #ef4444; }

/* Dialog Styles from TopManagementSchedule */
.dialog-rounded-card {
  background: #ffffff !important;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
  border: 1px solid rgba(30, 58, 138, 0.15) !important;
  color: #0f172a !important;
}

.dialog-header-gradient {
  background: linear-gradient(90deg, #091024 0%, #172554 45%, #1e3a8a 100%) !important;
  color: #ffffff;
}

.dialog-title-text {
  font-size: 0.88rem;
  color: #ffffff;
}

.btn-close-dialog {
  color: rgba(255, 255, 255, 0.8);
  background: transparent;
  border: none;
  cursor: pointer;
}
.btn-close-dialog:hover {
  color: #ffffff;
}

/* ======================================================== */
/* High Contrast Tabs Styling (FIX FOR INVISIBLE TABS)      */
/* ======================================================== */
.custom-dialog-tabs {
  background-color: #f1f5f9 !important;
  border-bottom: 2px solid #e2e8f0 !important;
}

.custom-dialog-tabs :deep(.v-tab) {
  color: #475569 !important;
  font-size: 0.82rem !important;
  font-weight: 600 !important;
  letter-spacing: 0.01em !important;
  text-transform: none !important;
  opacity: 1 !important;
  transition: all 0.2s ease !important;
}

.custom-dialog-tabs :deep(.v-tab .v-icon) {
  color: #64748b !important;
  opacity: 1 !important;
}

.custom-dialog-tabs :deep(.v-tab--selected) {
  color: #1e3a8a !important;
  font-weight: 700 !important;
  background-color: #ffffff !important;
  border-top-left-radius: 8px !important;
  border-top-right-radius: 8px !important;
}

.custom-dialog-tabs :deep(.v-tab--selected .v-icon) {
  color: #1e3a8a !important;
}

.custom-dialog-tabs :deep(.v-tab__slider) {
  background-color: #1e3a8a !important;
  height: 3px !important;
}

.tab-item {
  min-height: 44px;
}

.tab-title {
  font-size: 0.82rem;
}

.dialog-body-content {
  background: #ffffff !important;
  color: #0f172a !important;
}

.tab-subtitle-text {
  font-size: 0.8rem;
  color: #334155 !important;
  font-weight: 700;
}

.form-field-label {
  display: block;
  font-size: 0.8rem;
  color: #1e293b !important;
  font-weight: 700;
  margin-bottom: 5px;
}

/* ======================================================== */
/* Requirement Cards (FIX FOR FAINT/WASHED-OUT CARDS)       */
/* ======================================================== */
.req-choice-card {
  background: #ffffff !important;
  border: 1.5px solid #cbd5e1 !important;
  border-radius: 10px;
  cursor: pointer;
  color: #0f172a !important;
  transition: all 0.2s ease;
}

.req-choice-card:hover {
  border-color: #93c5fd !important;
  background-color: #f8fafc !important;
}

.req-choice-card.req-selected {
  border-color: #1e3a8a !important;
  background-color: #eff6ff !important;
  box-shadow: 0 2px 8px rgba(30, 58, 138, 0.12) !important;
}

.req-card-title {
  font-weight: 700 !important;
  color: #0f172a !important;
  font-size: 0.85rem !important;
  line-height: 1.35;
}

.req-card-code {
  color: #64748b !important;
  font-size: 0.72rem !important;
  font-weight: 500;
}

/* Participant Form & Table */
.participant-add-box {
  background: #f8fafc !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 12px;
  color: #0f172a !important;
}

.participant-add-title {
  color: #1e3a8a !important;
  font-weight: 700;
  font-size: 0.82rem;
}

.modal-inner-table {
  background: #ffffff !important;
}

.modal-inner-table thead tr th {
  background: #f1f5f9 !important;
  color: #334155 !important;
  font-weight: 700;
  border-bottom: 1px solid #cbd5e1;
}

.participant-row {
  border-bottom: 1px solid #f1f5f9;
}

/* Dialog Footer Bar */
.dialog-footer-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 1rem 1.35rem;
  background: #f8fafc !important;
  border-top: 1px solid #e2e8f0;
}

.btn-dialog-cancel {
  padding: 0.45rem 1rem;
  border-radius: 8px;
  background: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  color: #475569 !important;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  margin-right: 0.65rem;
  transition: all 0.15s ease;
}

.btn-dialog-cancel:hover {
  background-color: #f1f5f9 !important;
}

.btn-dialog-submit {
  display: inline-flex;
  align-items: center;
  padding: 0.48rem 1.25rem;
  border-radius: 8px;
  background: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(30, 58, 138, 0.25);
  transition: background-color 0.15s ease;
}

.btn-dialog-submit:hover {
  background-color: #172554 !important;
}

.btn-delete-confirm {
  padding: 0.48rem 1.25rem;
  border-radius: 8px;
  background: #ef4444 !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-delete-confirm:hover {
  background-color: #dc2626 !important;
}

.btn-today {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.42rem 0.85rem;
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

/* Detail View Info Elements */
.detail-meta-label {
  font-size: 0.75rem;
  color: #64748b !important;
  font-weight: 700;
}

.detail-meta-value {
  font-size: 0.88rem;
  color: #0f172a !important;
  font-weight: 700;
}

.section-heading-blue {
  font-size: 0.85rem;
  color: #1e3a8a !important;
  font-weight: 700;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 6px;
}

.req-tag-pill {
  padding: 0.25rem 0.75rem;
  background-color: #eff6ff !important;
  border: 1px solid #bfdbfe !important;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #1e3a8a !important;
  font-weight: 600;
}

.participant-pill {
  padding: 0.25rem 0.75rem;
  background-color: #f8fafc !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #0f172a !important;
  font-weight: 600;
}

.notif-item-clean {
  background-color: #f8fafc !important;
  border: 1px solid #e2e8f0;
  border-left: 3.5px solid #10b981 !important;
  color: #0f172a !important;
}

.log-item-clean {
  background-color: #f8fafc !important;
  border: 1px solid #e2e8f0;
  border-left: 3.5px solid #1e3a8a !important;
  color: #0f172a !important;
}

.badge-mini-req {
  display: inline-flex;
  align-items: center;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
  background-color: #fffbeb !important;
  color: #b45309 !important;
  border: 1px solid #fde68a !important;
}

.badge-mini-parts {
  display: inline-flex;
  align-items: center;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe !important;
}

.requirement-count-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  background-color: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
  font-size: 0.72rem;
  font-weight: 700;
}

/* Column Widths & Fitted Display */
.th-title,
.td-title {
  min-width: 260px;
}

.th-chair,
.td-chair {
  width: 180px;
  min-width: 170px;
  max-width: 220px;
}

.th-type,
.td-type {
  width: 160px;
  min-width: 150px;
  max-width: 190px;
}

.th-time,
.td-time {
  width: 145px;
  min-width: 140px;
  white-space: nowrap;
}

.th-location,
.td-location {
  width: 150px;
  min-width: 135px;
}

.th-status,
.td-status {
  width: 125px;
  min-width: 115px;
  white-space: nowrap;
}

.th-action,
.td-action {
  width: 140px;
  min-width: 135px;
  white-space: nowrap;
}

.chairperson-name {
  color: #172554 !important;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.3;
}

.chairperson-position {
  color: #64748b !important;
  font-size: 0.68rem;
  font-weight: 500;
  line-height: 1.25;
}

.chairperson-badge-wrap {
  padding: 0.25rem 0.5rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  display: inline-block;
  max-width: 100%;
}

.dept-sub-text {
  display: flex;
  align-items: center;
  font-size: 0.72rem;
  color: #475569;
  line-height: 1.3;
  max-width: 160px;
}

.table-pagination-bar {
  background-color: #ffffff;
  border-top: 1px solid #e2e8f0;
}

.per-page-select {
  width: 95px;
}

.per-page-select :deep(.v-field__input) {
  min-height: 34px !important;
  padding: 2px 8px !important;
  font-size: 0.78rem !important;
}

.custom-v-pagination :deep(.v-btn) {
  font-size: 0.78rem !important;
  color: #334155;
}

.custom-v-pagination :deep(.v-btn--active) {
  color: #ffffff !important;
  font-weight: 700;
}

.location-selection-box {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.location-toggle-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: 6px;
  font-size: 0.73rem;
  font-weight: 600;
  color: #64748b;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  cursor: pointer;
  transition: all 0.15s ease;
}

.location-toggle-btn:hover {
  color: #1e3a8a;
  border-color: #93c5fd;
  background-color: #eff6ff;
}

.location-toggle-btn.active {
  color: #ffffff !important;
  background-color: #1e3a8a !important;
  border-color: #1e3a8a !important;
  box-shadow: 0 1px 3px rgba(30, 58, 138, 0.2);
}

.map-link-btn {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e3a8a;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.15s ease;
}

.map-link-btn:hover {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.room-sub-text {
  font-size: 0.7rem;
  color: #64748b;
  line-height: 1.25;
}

.text-danger { color: #ef4444; }
</style>