<template>
  <div class="serc-settings-page">
    <!-- Top Official White Header -->
    <AdminHeader
      active-page="settings"
      badge="System Settings"
      subtitle="ការកំណត់ទិន្នន័យគោល និងសិទ្ធិគ្រប់គ្រងកម្មវិធី (Master Data & Permissions)"
    />

    <!-- Main Workspace Container -->
    <main class="main-workspace-container">
      <!-- Breadcrumb and Page Header -->
      <div class="page-top-bar d-flex align-center justify-space-between flex-wrap gap-3">
        <div class="d-flex align-center">
          <router-link to="/events" class="btn-back-link mr-3" title="ត្រឡប់ទៅទំព័រគ្រប់គ្រងកម្មវិធី">
            <v-icon icon="mdi-arrow-left" size="18"></v-icon>
          </router-link>
          <div>
            <h1 class="page-main-title font-weight-bold">
              <v-icon icon="mdi-cog" size="24" color="#f59e0b" class="mr-1"></v-icon>
              ការកំណត់ទូទៅ (System Settings)
            </h1>
            <p class="page-sub-title">គ្រប់គ្រងប្រភេទកម្មវិធី, ស្ថានភាព, ទីតាំងបន្ទប់ប្រជុំ និងសិទ្ធិអ្នកប្រើប្រាស់</p>
          </div>
        </div>

        <!-- Master Data Action -->
        <div class="d-flex align-center gap-2">
          <button class="btn-refresh-all" @click="refreshActiveTab" :disabled="loading">
            <v-icon icon="mdi-refresh" size="16" class="mr-1" :class="{ 'spin-anim': loading }"></v-icon>
            ផ្ទុកឡើងវិញ
          </button>
        </div>
      </div>

      <!-- Settings Navigation Cards / Tabs Bar -->
      <div class="settings-tabs-wrapper">
        <div class="settings-nav-grid">
          <div
            v-for="t in tabsList"
            :key="t.key"
            :class="['settings-nav-card', { active: activeTab === t.key }]"
            @click="switchTab(t.key)"
          >
            <div class="nav-card-icon-wrap" :class="t.iconClass">
              <v-icon :icon="t.icon" size="22"></v-icon>
            </div>
            <div class="nav-card-info">
              <div class="nav-card-title font-weight-bold">{{ t.titleKh }}</div>
              <div class="nav-card-subtitle">{{ t.titleEn }}</div>
            </div>
            <div class="nav-card-badge">
              <span>{{ getTabItemCount(t.key) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Card for Active Tab -->
      <div class="settings-content-card">
        <!-- ======================================================== -->
        <!-- TAB 1: EVENT TYPES (ប្រភេទកម្មវិធី)                        -->
        <!-- ======================================================== -->
        <div v-if="activeTab === 'types'" class="tab-pane-container">
          <!-- Pane Top Subbar -->
          <div class="pane-header-bar">
            <div class="pane-header-left">
              <span class="pane-heading-title">បញ្ជីប្រភេទកម្មវិធី (Event Types)</span>
              <span class="item-count-badge ml-2">{{ filteredEventTypes.length }} ប្រភេទ</span>
            </div>
            <div class="pane-header-right d-flex align-center gap-2">
              <div class="search-box-wrap">
                <v-icon icon="mdi-magnify" size="16" class="search-box-icon"></v-icon>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="ស្វែងរកប្រភេទកម្មវិធី..."
                  class="search-box-input"
                />
              </div>
              <button class="btn-primary-action" @click="openCreateTypeDialog">
                <v-icon icon="mdi-plus-circle" size="16" class="mr-1"></v-icon>
                បន្ថែមប្រភេទថ្មី
              </button>
            </div>
          </div>

          <!-- Table -->
          <div class="table-responsive-container">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th style="width: 70px;">ល.រ</th>
                  <th>ឈ្មោះប្រភេទកម្មវិធី</th>
                  <th>កូដ (Code)</th>
                  <th>ចំណាត់ថ្នាក់ (Category)</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 130px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="6" class="text-center py-8">
                    <v-progress-circular indeterminate color="#1e3a8a" size="32" class="mb-2"></v-progress-circular>
                    <div class="text-caption text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</div>
                  </td>
                </tr>
                <tr v-else-if="filteredEventTypes.length === 0">
                  <td colspan="6" class="text-center py-8 text-slate-500">
                    <v-icon icon="mdi-format-list-bulleted-type" size="36" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនមានទិន្នន័យប្រភេទកម្មវិធីទេ</div>
                  </td>
                </tr>
                <tr v-for="(item, idx) in filteredEventTypes" :key="item.id" class="data-table-row">
                  <td class="font-mono text-slate-500">{{ idx + 1 }}</td>
                  <td>
                    <div class="font-weight-bold text-slate-900">{{ item.name }}</div>
                  </td>
                  <td>
                    <span class="code-pill font-mono">{{ item.code }}</span>
                  </td>
                  <td>
                    <span :class="['category-pill', getCategoryClass(item.category)]">
                      {{ getCategoryKhmer(item.category) }}
                    </span>
                  </td>
                  <td class="text-center">
                    <span :class="['status-chip', item.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ item.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex justify-center align-center gap-1">
                      <button class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditTypeDialog(item)">
                        <v-icon icon="mdi-pencil" size="15"></v-icon>
                      </button>
                      <button class="btn-action-icon text-red" title="លុប" @click="openDeleteDialog('type', item)">
                        <v-icon icon="mdi-delete" size="15"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ======================================================== -->
        <!-- TAB 2: EVENT STATUSES (ស្ថានភាពកម្មវិធី)                     -->
        <!-- ======================================================== -->
        <div v-if="activeTab === 'statuses'" class="tab-pane-container">
          <!-- Pane Top Subbar -->
          <div class="pane-header-bar">
            <div class="pane-header-left">
              <span class="pane-heading-title">បញ្ជីស្ថានភាពកម្មវិធី (Event Statuses)</span>
              <span class="item-count-badge ml-2">{{ filteredEventStatuses.length }} ស្ថានភាព</span>
            </div>
            <div class="pane-header-right d-flex align-center gap-2">
              <div class="search-box-wrap">
                <v-icon icon="mdi-magnify" size="16" class="search-box-icon"></v-icon>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="ស្វែងរកស្ថានភាព..."
                  class="search-box-input"
                />
              </div>
              <button class="btn-primary-action" @click="openCreateStatusDialog">
                <v-icon icon="mdi-plus-circle" size="16" class="mr-1"></v-icon>
                បន្ថែមស្ថានភាពថ្មី
              </button>
            </div>
          </div>

          <!-- Table -->
          <div class="table-responsive-container">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th style="width: 70px;">លំដាប់</th>
                  <th>កូដ (Code)</th>
                  <th>ឈ្មោះជាភាសាខ្មែរ</th>
                  <th>ឈ្មោះជាភាសាអង់គ្លេស</th>
                  <th class="text-center">គំរូ Badge</th>
                  <th class="text-center">ពណ៌ (Color)</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 130px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="8" class="text-center py-8">
                    <v-progress-circular indeterminate color="#1e3a8a" size="32" class="mb-2"></v-progress-circular>
                    <div class="text-caption text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</div>
                  </td>
                </tr>
                <tr v-else-if="filteredEventStatuses.length === 0">
                  <td colspan="8" class="text-center py-8 text-slate-500">
                    <v-icon icon="mdi-flag-outline" size="36" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនមានទិន្នន័យស្ថានភាពកម្មវិធីទេ</div>
                  </td>
                </tr>
                <tr v-for="item in filteredEventStatuses" :key="item.id" class="data-table-row">
                  <td class="font-mono font-weight-bold text-slate-600">#{{ item.order_num }}</td>
                  <td>
                    <span class="code-pill font-mono">{{ item.code }}</span>
                  </td>
                  <td>
                    <div class="font-weight-bold text-slate-900">{{ item.name_kh || item.name }}</div>
                  </td>
                  <td class="text-slate-600">{{ item.name }}</td>
                  <td class="text-center">
                    <span
                      class="custom-preview-badge"
                      :style="{
                        backgroundColor: getStatusBgLight(item.color || '#1e3a8a'),
                        color: item.color || '#1e3a8a',
                        borderColor: item.color || '#1e3a8a'
                      }"
                    >
                      <span class="dot-preview" :style="{ backgroundColor: item.color || '#1e3a8a' }"></span>
                      <span>{{ item.name_kh || item.name }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-inline-flex align-center gap-1 font-mono text-caption">
                      <span class="color-swatch-box" :style="{ backgroundColor: item.color || '#1e3a8a' }"></span>
                      <span>{{ item.color || '-' }}</span>
                    </div>
                  </td>
                  <td class="text-center">
                    <span :class="['status-chip', item.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ item.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex justify-center align-center gap-1">
                      <button class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditStatusDialog(item)">
                        <v-icon icon="mdi-pencil" size="15"></v-icon>
                      </button>
                      <button class="btn-action-icon text-red" title="លុប" @click="openDeleteDialog('status', item)">
                        <v-icon icon="mdi-delete" size="15"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ======================================================== -->
        <!-- TAB 3: LOCATIONS (ទីតាំង / បន្ទប់ប្រជុំ)                   -->
        <!-- ======================================================== -->
        <div v-if="activeTab === 'locations'" class="tab-pane-container">
          <!-- Pane Top Subbar -->
          <div class="pane-header-bar">
            <div class="pane-header-left">
              <span class="pane-heading-title">បញ្ជីទីតាំង & បន្ទប់ប្រជុំ (Meeting Rooms & Locations)</span>
              <span class="item-count-badge ml-2">{{ filteredLocations.length }} ទីតាំង</span>
            </div>
            <div class="pane-header-right d-flex align-center gap-2">
              <div class="search-box-wrap">
                <v-icon icon="mdi-magnify" size="16" class="search-box-icon"></v-icon>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="ស្វែងរកឈ្មោះបន្ទប់ ឬអគារ..."
                  class="search-box-input"
                />
              </div>
              <button class="btn-primary-action" @click="openCreateLocationDialog">
                <v-icon icon="mdi-plus-circle" size="16" class="mr-1"></v-icon>
                បន្ថែមទីតាំងថ្មី
              </button>
            </div>
          </div>

          <!-- Table -->
          <div class="table-responsive-container">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th style="width: 70px;">ល.រ</th>
                  <th>ឈ្មោះទីតាំង / បន្ទប់</th>
                  <th>អគារ & ជាន់</th>
                  <th>បន្ទប់ (Room)</th>
                  <th class="text-center">ចំណុះ (Capacity)</th>
                  <th>ការពិពណ៌នា / សម្ភារៈ</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 130px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="8" class="text-center py-8">
                    <v-progress-circular indeterminate color="#1e3a8a" size="32" class="mb-2"></v-progress-circular>
                    <div class="text-caption text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</div>
                  </td>
                </tr>
                <tr v-else-if="filteredLocations.length === 0">
                  <td colspan="8" class="text-center py-8 text-slate-500">
                    <v-icon icon="mdi-map-marker-off" size="36" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនមានទិន្នន័យទីតាំងទេ</div>
                  </td>
                </tr>
                <tr v-for="(item, idx) in filteredLocations" :key="item.id" class="data-table-row">
                  <td class="font-mono text-slate-500">{{ idx + 1 }}</td>
                  <td>
                    <div class="d-flex align-center">
                      <v-icon icon="mdi-map-marker" size="16" color="#ef4444" class="mr-1"></v-icon>
                      <span class="font-weight-bold text-slate-900">{{ item.name }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="text-slate-800">{{ item.building || 'អគារ ន.ម.ក.' }}</div>
                    <div class="text-caption text-slate-500" v-if="item.floor">ជាន់ទី {{ item.floor }}</div>
                  </td>
                  <td>
                    <span class="code-pill font-mono">{{ item.room || '-' }}</span>
                  </td>
                  <td class="text-center">
                    <span class="participant-count-badge" v-if="item.capacity">
                      <v-icon icon="mdi-account-group" size="13" class="mr-1"></v-icon>
                      {{ item.capacity }} នាក់
                    </span>
                    <span v-else class="text-slate-400 text-caption">-</span>
                  </td>
                  <td class="text-slate-600">
                    <div class="text-truncate-2">{{ item.description || '-' }}</div>
                  </td>
                  <td class="text-center">
                    <span :class="['status-chip', item.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ item.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex justify-center align-center gap-1">
                      <button class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditLocationDialog(item)">
                        <v-icon icon="mdi-pencil" size="15"></v-icon>
                      </button>
                      <button class="btn-action-icon text-red" title="លុប" @click="openDeleteDialog('location', item)">
                        <v-icon icon="mdi-delete" size="15"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ======================================================== -->
        <!-- TAB 4: USER PERMISSIONS (សិទ្ធិអ្នកប្រើប្រាស់)              -->
        <!-- ======================================================== -->
        <div v-if="activeTab === 'permissions'" class="tab-pane-container">
          <!-- Pane Top Subbar -->
          <div class="pane-header-bar">
            <div class="pane-header-left">
              <span class="pane-heading-title">បញ្ជីសិទ្ធិអ្នកប្រើប្រាស់ក្នុងប្រព័ន្ធកម្មវិធី (User Permissions)</span>
              <span class="item-count-badge ml-2">{{ filteredPermissions.length }} អ្នកប្រើប្រាស់</span>
            </div>
            <div class="pane-header-right d-flex align-center gap-2">
              <div class="search-box-wrap">
                <v-icon icon="mdi-magnify" size="16" class="search-box-icon"></v-icon>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="ស្វែងរកឈ្មោះ, អ៊ីមែល, ឬកូដ..."
                  class="search-box-input"
                />
              </div>
              <button class="btn-primary-action" @click="openCreatePermissionDialog">
                <v-icon icon="mdi-account-plus" size="16" class="mr-1"></v-icon>
                កំណត់សិទ្ធិមន្ត្រីថ្មី
              </button>
            </div>
          </div>

          <!-- Table -->
          <div class="table-responsive-container">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th style="width: 70px;">ល.រ</th>
                  <th>មន្ត្រី / អ្នកប្រើប្រាស់</th>
                  <th>តួនាទី & នាយកដ្ឋាន</th>
                  <th>តួនាទីក្នុងប្រព័ន្ធ (Role)</th>
                  <th class="text-center">សិទ្ធិប្រតិបត្តិការ (Permissions)</th>
                  <th>សម្គាល់ (Note)</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 130px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="8" class="text-center py-8">
                    <v-progress-circular indeterminate color="#1e3a8a" size="32" class="mb-2"></v-progress-circular>
                    <div class="text-caption text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</div>
                  </td>
                </tr>
                <tr v-else-if="filteredPermissions.length === 0">
                  <td colspan="8" class="text-center py-8 text-slate-500">
                    <v-icon icon="mdi-shield-account-outline" size="36" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនទាន់មានទិន្នន័យសិទ្ធិអ្នកប្រើប្រាស់នៅឡើយ</div>
                    <div class="text-caption text-slate-400 mt-1">អ្នកអាចចុច "កំណត់សិទ្ធិមន្ត្រីថ្មី" ដើម្បីបន្ថែម</div>
                  </td>
                </tr>
                <tr v-for="(item, idx) in filteredPermissions" :key="item.id" class="data-table-row">
                  <td class="font-mono text-slate-500">{{ idx + 1 }}</td>
                  <td>
                    <div class="d-flex align-center">
                      <v-avatar size="32" color="#eff6ff" class="mr-2">
                        <v-icon icon="mdi-account" color="#1e3a8a" size="18"></v-icon>
                      </v-avatar>
                      <div>
                        <div class="font-weight-bold text-slate-900">{{ item.user?.name || item.user_id }}</div>
                        <div class="text-caption text-slate-500 font-mono">{{ item.user?.user_code || item.user?.email || '-' }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="text-slate-800 text-caption font-weight-medium">{{ item.user?.position || '-' }}</div>
                    <div class="text-slate-500 text-caption">{{ getDepartmentName(item.department_id || item.user?.department_id) }}</div>
                  </td>
                  <td>
                    <span :class="['role-chip font-weight-bold', getRoleBadgeClass(item.role)]">
                      {{ getRoleKhmer(item.role) }}
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex flex-wrap justify-center gap-1">
                      <span v-if="item.can_create" class="perm-pill perm-green" title="អាចបង្កើតកម្មវិធី">បង្កើត</span>
                      <span v-if="item.can_edit" class="perm-pill perm-blue" title="អាចកែប្រែកម្មវិធី">កែប្រែ</span>
                      <span v-if="item.can_approve" class="perm-pill perm-amber" title="អាចអនុម័តកម្មវិធី">អនុម័ត</span>
                      <span v-if="item.can_delete" class="perm-pill perm-red" title="អាចលុបកម្មវិធី">លុប</span>
                    </div>
                  </td>
                  <td class="text-slate-600 text-caption">
                    {{ item.note || '-' }}
                  </td>
                  <td class="text-center">
                    <span :class="['status-chip', item.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ item.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex justify-center align-center gap-1">
                      <button class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditPermissionDialog(item)">
                        <v-icon icon="mdi-pencil" size="15"></v-icon>
                      </button>
                      <button class="btn-action-icon text-red" title="លុបសិទ្ធិ" @click="openDeleteDialog('permission', item)">
                        <v-icon icon="mdi-delete" size="15"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ======================================================== -->
        <!-- TAB 5: OFFICIAL DELEGATIONS / PERSONAL EVENT PERMISSIONS -->
        <!-- ======================================================== -->
        <div v-if="activeTab === 'personal_permissions'" class="tab-pane-container">
          <!-- Pane Top Subbar -->
          <div class="pane-header-bar">
            <div class="pane-header-left">
              <span class="pane-heading-title">សិទ្ធិគ្រប់គ្រងកាលវិភាគផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ (Official Delegations)</span>
              <span class="item-count-badge ml-2">{{ filteredPersonalPermissions.length }} សិទ្ធិ</span>
            </div>
            <div class="pane-header-right d-flex align-center gap-2">
              <div class="search-box-wrap">
                <v-icon icon="mdi-magnify" size="16" class="search-box-icon"></v-icon>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="ស្វែងរកតាមឈ្មោះមន្ត្រី ឬថ្នាក់ដឹកនាំ..."
                  class="search-box-input"
                />
              </div>
              <button class="btn-primary-action" @click="openCreatePersonalPermissionDialog">
                <v-icon icon="mdi-account-plus" size="16" class="mr-1"></v-icon>
                កំណត់សិទ្ធិថ្មី
              </button>
            </div>
          </div>

          <!-- Info banner -->
          <div class="pa-4 bg-amber-50 border-b border-amber-200 d-flex align-center gap-3">
            <v-icon icon="mdi-information-outline" color="#d97706" size="24" class="flex-shrink-0"></v-icon>
            <div class="text-caption text-amber-900">
              សិទ្ធិគ្រប់គ្រងកាលវិភាគផ្ទាល់ខ្លួន អនុញ្ញាតឱ្យអ្នកប្រើប្រាស់ (លេខាធិការដ្ឋាន ឬជំនួយការ) អាចបង្កើត កែប្រែ លុប និងមើលកម្មវិធីផ្ទាល់ខ្លួនជូន <strong>ឯ.ឧ អគ្គនាយក (DG)</strong>, <strong>អគ្គនាយករង (DDG)</strong> ឬ <strong>ប្រធាននាយកដ្ឋាន (Directors)</strong>។
            </div>
          </div>

          <!-- Table -->
          <div class="table-responsive-container">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th style="width: 70px;">ល.រ</th>
                  <th>អ្នកគ្រប់គ្រងកាលវិភាគ (Assigned Delegate)</th>
                  <th>ថ្នាក់ដឹកនាំគោលដៅ (Target Official / Scope)</th>
                  <th class="text-center">សិទ្ធិប្រតិបត្តិការ (Permissions)</th>
                  <th>កំណត់សម្គាល់ (Note)</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 130px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="7" class="text-center py-8">
                    <v-progress-circular indeterminate color="#1e3a8a" size="32" class="mb-2"></v-progress-circular>
                    <div class="text-caption text-slate-500">កំពុងផ្ទុកទិន្នន័យ...</div>
                  </td>
                </tr>
                <tr v-else-if="filteredPersonalPermissions.length === 0">
                  <td colspan="7" class="text-center py-8 text-slate-500">
                    <v-icon icon="mdi-card-account-details-star-outline" size="36" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនទាន់មានទិន្នន័យសិទ្ធិកាលវិភាគផ្ទាល់ខ្លួននៅឡើយ</div>
                    <div class="text-caption text-slate-400 mt-1">អ្នកអាចចុច "កំណត់សិទ្ធិថ្មី" ដើម្បីកំណត់អ្នកគ្រប់គ្រងកាលវិភាគជូនថ្នាក់ដឹកនាំ</div>
                  </td>
                </tr>
                <tr v-for="(item, idx) in filteredPersonalPermissions" :key="item.id" class="data-table-row">
                  <td class="font-mono text-slate-500">{{ idx + 1 }}</td>
                  <td>
                    <div class="d-flex align-center">
                      <v-avatar size="32" color="#eff6ff" class="mr-2">
                        <v-icon icon="mdi-account" color="#1e3a8a" size="18"></v-icon>
                      </v-avatar>
                      <div>
                        <div class="font-weight-bold text-slate-900">{{ item.user?.name || item.user_id }}</div>
                        <div class="text-caption text-slate-500 font-mono">{{ item.user?.email || item.user?.user_code || '-' }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div v-if="item.official" class="d-flex align-center">
                      <v-avatar size="28" color="#fef3c7" class="mr-2">
                        <v-icon icon="mdi-shield-star" color="#d97706" size="16"></v-icon>
                      </v-avatar>
                      <div>
                        <div class="font-weight-bold text-slate-900">
                          {{ item.official.Full_Name_Khmer || (item.official.FIRSTNAME_KH + ' ' + item.official.LASTNAME_KH) }}
                        </div>
                        <div class="text-caption text-amber-800 font-weight-medium">
                          {{ item.official.position?.NAME || getPositionNameById(item.official.POSITION) }}
                        </div>
                      </div>
                    </div>
                    <div v-else-if="item.position_id" class="d-flex align-center">
                      <v-avatar size="28" color="#f1f5f9" class="mr-2">
                        <v-icon icon="mdi-account-group" color="#475569" size="16"></v-icon>
                      </v-avatar>
                      <div>
                        <div class="font-weight-bold text-slate-800">
                          {{ item.position_category?.NAME || getPositionNameById(item.position_id) }} (ទាំងអស់)
                        </div>
                        <div class="text-caption text-slate-500">គ្រប់ថ្នាក់ដឹកនាំក្នុងតំណែងនេះ</div>
                      </div>
                    </div>
                    <div v-else class="text-slate-500 font-weight-medium">
                      គ្រប់ថ្នាក់ដឹកនាំទាំងអស់ (All Leadership)
                    </div>
                  </td>
                  <td class="text-center">
                    <div class="d-flex flex-wrap justify-center gap-1">
                      <span v-if="item.can_create" class="perm-pill perm-green" title="អាចបង្កើតកម្មវិធី">បង្កើត</span>
                      <span v-if="item.can_edit" class="perm-pill perm-blue" title="អាចកែប្រែកម្មវិធី">កែប្រែ</span>
                      <span v-if="item.can_delete" class="perm-pill perm-red" title="អាចលុបកម្មវិធី">លុប</span>
                      <span v-if="item.can_view_private" class="perm-pill perm-purple" title="អាចមើល/គ្រប់គ្រងកម្មវិធីសម្ងាត់">កម្មវិធីសម្ងាត់</span>
                    </div>
                  </td>
                  <td class="text-slate-600 text-caption">
                    {{ item.note || '-' }}
                  </td>
                  <td class="text-center">
                    <span :class="['status-chip', item.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ item.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <div class="d-flex justify-center align-center gap-1">
                      <button class="btn-action-icon text-amber" title="កែប្រែ" @click="openEditPersonalPermissionDialog(item)">
                        <v-icon icon="mdi-pencil" size="15"></v-icon>
                      </button>
                      <button class="btn-action-icon text-red" title="លុបសិទ្ធិ" @click="openDeleteDialog('personal_permission', item)">
                        <v-icon icon="mdi-delete" size="15"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>

    <!-- ======================================================== -->
    <!-- DIALOG: Event Type (Create / Edit)                       -->
    <!-- ======================================================== -->
    <v-dialog v-model="dialogs.type" max-width="520" persistent>
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែប្រភេទកម្មវិធី (Edit Event Type)' : 'បន្ថែមប្រភេទកម្មវិធីថ្មី (Add Event Type)' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="dialogs.type = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12">
              <label class="form-field-label">ឈ្មោះប្រភេទកម្មវិធី <span class="text-danger">*</span></label>
              <v-text-field
                v-model="typeForm.name"
                placeholder="ឧ. សិក្ខាសាលា / សន្និសីទ"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <label class="form-field-label">កូដសម្គាល់ (Code)</label>
              <v-text-field
                v-model="typeForm.code"
                placeholder="ឧ. WORKSHOP (ទុកទទេដើម្បីបង្កើតស្វ័យប្រវត្តិ)"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <label class="form-field-label">ចំណាត់ថ្នាក់ (Category)</label>
              <v-select
                v-model="typeForm.category"
                :items="categoryOptions"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="typeForm.is_active"
                label="ស្ថានភាពដំណើរការ (Active)"
                color="#1e3a8a"
                hide-details
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="dialogs.type = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="saveEventType">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'បង្កើតប្រភេទ' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG: Event Status (Create / Edit)                     -->
    <!-- ======================================================== -->
    <v-dialog v-model="dialogs.status" max-width="520" persistent>
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែស្ថានភាពកម្មវិធី (Edit Status)' : 'បន្ថែមស្ថានភាពថ្មី (Add Status)' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="dialogs.status = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12" sm="6">
              <label class="form-field-label">កូដសម្គាល់ (Code Key) <span class="text-danger">*</span></label>
              <v-text-field
                v-model="statusForm.code"
                placeholder="ឧ. postponed"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
                :disabled="isEditing"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <label class="form-field-label">លំដាប់បង្ហាញ (Order)</label>
              <v-text-field
                v-model.number="statusForm.order_num"
                type="number"
                placeholder="ឧ. 1"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <label class="form-field-label">ឈ្មោះជាភាសាខ្មែរ <span class="text-danger">*</span></label>
              <v-text-field
                v-model="statusForm.name_kh"
                placeholder="ឧ. បានពន្យារពេល"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <label class="form-field-label">ឈ្មោះជាភាសាអង់គ្លេស</label>
              <v-text-field
                v-model="statusForm.name"
                placeholder="ឧ. Postponed"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <label class="form-field-label">ពណ៌សម្គាល់ (Badge Color)</label>
              <div class="d-flex align-center gap-2 mb-2">
                <input
                  v-model="statusForm.color"
                  type="color"
                  class="color-picker-input"
                />
                <v-text-field
                  v-model="statusForm.color"
                  placeholder="#1e3a8a"
                  variant="outlined"
                  density="compact"
                  hide-details
                  color="#1e3a8a"
                  bg-color="#f8fafc"
                  theme="light"
                />
              </div>

              <!-- Quick preset swatches -->
              <div class="d-flex align-center gap-1 flex-wrap">
                <span class="text-caption text-slate-500 mr-1">ពណ៌គំរូ៖</span>
                <span
                  v-for="c in colorPresets"
                  :key="c"
                  class="preset-swatch"
                  :style="{ backgroundColor: c }"
                  @click="statusForm.color = c"
                ></span>
              </div>
            </v-col>

            <v-col cols="12" class="mt-2">
              <v-switch
                v-model="statusForm.is_active"
                label="ស្ថានភាពដំណើរការ (Active)"
                color="#1e3a8a"
                hide-details
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="dialogs.status = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="saveEventStatus">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'បង្កើតស្ថានភាព' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG: Location (Create / Edit)                         -->
    <!-- ======================================================== -->
    <v-dialog v-model="dialogs.location" max-width="580" persistent>
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែទីតាំង / បន្ទប់ប្រជុំ (Edit Location)' : 'បន្ថែមទីតាំងថ្មី (Add Location)' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="dialogs.location = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12">
              <label class="form-field-label">ឈ្មោះទីតាំង ឬបន្ទប់ប្រជុំ <span class="text-danger">*</span></label>
              <v-text-field
                v-model="locationForm.name"
                placeholder="ឧ. បន្ទប់ប្រជុំ 3A (Meeting Room 3A)"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <label class="form-field-label">អគារ (Building)</label>
              <v-text-field
                v-model="locationForm.building"
                placeholder="ឧ. អគារ ន.ម.ក."
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="6" sm="3">
              <label class="form-field-label">ជាន់ (Floor)</label>
              <v-text-field
                v-model="locationForm.floor"
                placeholder="ឧ. 3A ឬ 7"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="6" sm="3">
              <label class="form-field-label">លេខបន្ទប់ (Room)</label>
              <v-text-field
                v-model="locationForm.room"
                placeholder="ឧ. Room 302"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <label class="form-field-label">ចំណុះមនុស្ស (Capacity)</label>
              <v-text-field
                v-model.number="locationForm.capacity"
                type="number"
                placeholder="ឧ. 30"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <label class="form-field-label">ការពិពណ៌នា ឬសម្ភារៈក្នុងបន្ទប់</label>
              <v-textarea
                v-model="locationForm.description"
                placeholder="ឧ. បំពាក់ប្រព័ន្ធ Video Conference, Smart TV, Microphones..."
                rows="2"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="locationForm.is_active"
                label="ស្ថានភាពដំណើរការ (Active)"
                color="#1e3a8a"
                hide-details
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="dialogs.location = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="saveLocation">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'បង្កើតទីតាំង' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG: User Permission (Assign / Edit)                   -->
    <!-- ======================================================== -->
    <v-dialog v-model="dialogs.permission" max-width="600">
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-account-edit' : 'mdi-account-plus'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែសិទ្ធិមន្ត្រី (Edit User Permission)' : 'កំណត់សិទ្ធិមន្ត្រីថ្មី (Assign User Permission)' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="dialogs.permission = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-5">
          <v-row dense>
            <!-- Select User -->
            <v-col cols="12" v-if="!isEditing">
              <label class="form-field-label">ជ្រើសរើសមន្ត្រី ន.ម.ក. <span class="text-danger">*</span></label>
              <v-autocomplete
                v-model="permissionForm.user_id"
                :items="usersList"
                item-title="display_name"
                item-value="guid"
                placeholder="ស្វែងរកតាមឈ្មោះ ឬកូដមន្ត្រី..."
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#ffffff"
                theme="light"
                clearable
                :custom-filter="filterUserItem"
              >
                <template #selection="{ item }">
                  <div v-if="item" class="d-flex align-center gap-2">
                    <v-avatar size="22" color="#eff6ff">
                      <v-icon icon="mdi-account" color="#1e3a8a" size="13"></v-icon>
                    </v-avatar>
                    <span class="font-weight-bold text-slate-900">{{ getUserDisplayName(item) }}</span>
                  </div>
                </template>
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :title="getUserDisplayName(item)"
                    :subtitle="getUserSubtitle(item)"
                  >
                    <template #prepend>
                      <v-avatar size="28" color="#eff6ff" class="mr-2">
                        <v-icon icon="mdi-account" color="#1e3a8a" size="16"></v-icon>
                      </v-avatar>
                    </template>
                  </v-list-item>
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Display User if Editing -->
            <v-col cols="12" v-else>
              <label class="form-field-label">មន្ត្រី ន.ម.ក.</label>
              <div class="pa-3 rounded bg-slate-50 border mb-2 d-flex align-center">
                <v-avatar size="32" color="#eff6ff" class="mr-2">
                  <v-icon icon="mdi-account" color="#1e3a8a" size="18"></v-icon>
                </v-avatar>
                <div>
                  <div class="font-weight-bold text-slate-900">{{ currentEditingPermissionUser }}</div>
                  <div class="text-caption text-slate-500 font-mono">{{ permissionForm.user_id }}</div>
                </div>
              </div>
            </v-col>

            <!-- Role Selector -->
            <v-col cols="12" sm="6">
              <label class="form-field-label">តួនាទីក្នុងប្រព័ន្ធ (System Role) <span class="text-danger">*</span></label>
              <v-select
                v-model="permissionForm.role"
                :items="roleSelectOptions"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
                @update:model-value="onRoleChanged"
              />
            </v-col>

            <!-- Department Restriction (Optional) -->
            <v-col cols="12" sm="6">
              <label class="form-field-label">កម្រិតនាយកដ្ឋាន (Department)</label>
              <v-select
                v-model="permissionForm.department_id"
                :items="departmentOptions"
                item-title="name"
                item-value="id"
                clearable
                placeholder="គ្រប់នាយកដ្ឋានទាំងអស់ (All)"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <!-- Granular Permissions Checklist -->
            <v-col cols="12" class="mt-2">
              <label class="form-field-label mb-2">សិទ្ធិអនុញ្ញាតលម្អិត (Granular Permissions)</label>
              <div class="pa-3 rounded-lg border bg-slate-50">
                <v-row dense>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="permissionForm.can_create"
                      label="បង្កើតកម្មវិធី (Create Events)"
                      color="#1e3a8a"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="permissionForm.can_edit"
                      label="កែប្រែកម្មវិធី (Edit Events)"
                      color="#1e3a8a"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="permissionForm.can_approve"
                      label="អនុម័តកម្មវិធី (Approve Events)"
                      color="#1e3a8a"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="permissionForm.can_delete"
                      label="លុបកម្មវិធី (Delete Events)"
                      color="#ef4444"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                </v-row>
              </div>
            </v-col>

            <!-- Remarks -->
            <v-col cols="12" class="mt-2">
              <label class="form-field-label">កំណត់ចំណាំ (Remarks)</label>
              <v-text-field
                v-model="permissionForm.note"
                placeholder="ឧ. មន្ត្រីសម្របសម្រួលប្រចាំនាយកដ្ឋាន"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="permissionForm.is_active"
                label="ស្ថានភាពដំណើរការ (Active)"
                color="#1e3a8a"
                hide-details
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="dialogs.permission = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="saveUserPermission">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'កំណត់សិទ្ធិ' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG: Personal Permission / Official Delegation        -->
    <!-- ======================================================== -->
    <v-dialog v-model="dialogs.personalPermission" max-width="600">
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែសិទ្ធិកាលវិភាគផ្ទាល់ខ្លួន' : 'កំណត់សិទ្ធិកាលវិភាគផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ' }}
            </span>
          </div>
          <button class="btn-close-dialog" @click="dialogs.personalPermission = false">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-5">
          <v-row dense>
            <!-- User Selector -->
            <v-col cols="12">
              <label class="form-field-label">អ្នកគ្រប់គ្រងកាលវិភាគ (User / Delegate) <span class="text-danger">*</span></label>
              <v-autocomplete
                v-model="personalPermissionForm.user_id"
                :items="usersList"
                item-title="display_name"
                item-value="guid"
                placeholder="ជ្រើសរើសមន្ត្រី ឬលេខា..."
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#ffffff"
                theme="light"
                :disabled="isEditing"
                clearable
                :custom-filter="filterUserItem"
              >
                <template #selection="{ item }">
                  <div v-if="item" class="d-flex align-center gap-2">
                    <v-avatar size="22" color="#eff6ff">
                      <v-icon icon="mdi-account" color="#1e3a8a" size="13"></v-icon>
                    </v-avatar>
                    <span class="font-weight-bold text-slate-900">{{ getUserDisplayName(item) }}</span>
                  </div>
                </template>
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :title="getUserDisplayName(item)"
                    :subtitle="getUserSubtitle(item)"
                  >
                    <template #prepend>
                      <v-avatar size="28" color="#eff6ff" class="mr-2">
                        <v-icon icon="mdi-account" color="#1e3a8a" size="16"></v-icon>
                      </v-avatar>
                    </template>
                  </v-list-item>
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Target Scope Mode -->
            <v-col cols="12">
              <label class="form-field-label">វិសាលភាពថ្នាក់ដឹកនាំ (Target Scope) <span class="text-danger">*</span></label>
              <v-radio-group v-model="delegationScopeType" inline density="compact" hide-details class="mb-2">
                <v-radio label="ថ្នាក់ដឹកនាំជាក់លាក់ (Specific Official)" value="official" color="#1e3a8a"></v-radio>
                <v-radio label="តាមកម្រិតតំណែង (Position Level)" value="position" color="#1e3a8a"></v-radio>
              </v-radio-group>
            </v-col>

            <!-- Specific Official Selection -->
            <v-col cols="12" v-if="delegationScopeType === 'official'">
              <label class="form-field-label">ជ្រើសរើសថ្នាក់ដឹកនាំ (Official - Positions 3, 4, 5) <span class="text-danger">*</span></label>
              <v-autocomplete
                v-model="personalPermissionForm.official_id"
                :items="officialsList"
                item-title="display_name"
                item-value="guid"
                placeholder="ជ្រើសរើសថ្នាក់ដឹកនាំ..."
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#ffffff"
                theme="light"
                clearable
              >
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :title="getOfficialDisplayName(item)"
                    :subtitle="getOfficialSubtitle(item)"
                  >
                    <template #prepend>
                      <v-avatar size="28" color="#fef3c7" class="mr-2">
                        <v-icon icon="mdi-shield-star" color="#d97706" size="16"></v-icon>
                      </v-avatar>
                    </template>
                  </v-list-item>
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Position Level Selection -->
            <v-col cols="12" v-if="delegationScopeType === 'position'">
              <label class="form-field-label">ជ្រើសរើសកម្រិតតំណែង (Position Category) <span class="text-danger">*</span></label>
              <v-select
                v-model="personalPermissionForm.position_id"
                :items="officialPositionOptions"
                item-title="label"
                item-value="value"
                placeholder="ជ្រើសរើសកម្រិតតំណែង..."
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
                clearable
              />
            </v-col>

            <!-- Permissions Checklist -->
            <v-col cols="12" class="mt-2">
              <label class="form-field-label mb-2">សិទ្ធិប្រតិបត្តិការអនុញ្ញាត (Delegated Permissions)</label>
              <div class="pa-3 rounded-lg border bg-slate-50">
                <v-row dense>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="personalPermissionForm.can_create"
                      label="បង្កើតកម្មវិធី (Can Create)"
                      color="#1e3a8a"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="personalPermissionForm.can_edit"
                      label="កែប្រែកម្មវិធី (Can Edit)"
                      color="#1e3a8a"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="personalPermissionForm.can_delete"
                      label="លុបកម្មវិធី (Can Delete)"
                      color="#ef4444"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-checkbox
                      v-model="personalPermissionForm.can_view_private"
                      label="មើលកម្មវិធីសម្ងាត់ (View Private)"
                      color="#7c3aed"
                      hide-details
                      density="compact"
                    />
                  </v-col>
                </v-row>
              </div>
            </v-col>

            <!-- Remarks -->
            <v-col cols="12" class="mt-2">
              <label class="form-field-label">កំណត់ចំណាំ (Note)</label>
              <v-text-field
                v-model="personalPermissionForm.note"
                placeholder="ឧ. ជំនួយការផ្ទាល់ ឬលេខាធិការដ្ឋាន"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="personalPermissionForm.is_active"
                label="ស្ថានភាពដំណើរការ (Active)"
                color="#1e3a8a"
                hide-details
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button class="btn-dialog-cancel" @click="dialogs.personalPermission = false">បោះបង់</button>
          <button class="btn-dialog-submit" :disabled="saving" @click="savePersonalPermission">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'កំណត់សិទ្ធិ' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG: Delete Confirmation                              -->
    <!-- ======================================================== -->
    <v-dialog v-model="deleteConfirmDialog" max-width="400">
      <v-card class="dialog-rounded-card pa-5 text-center" theme="light">
        <v-icon icon="mdi-alert-circle" size="48" color="#ef4444" class="mx-auto mb-2"></v-icon>
        <div class="text-subtitle-1 font-weight-bold text-slate-900 mb-2">តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?</div>
        <div class="text-caption text-slate-600 mb-4">{{ deleteItemTitle }}</div>

        <div class="d-flex justify-center gap-2">
          <button class="btn-dialog-cancel" @click="deleteConfirmDialog = false">ទេ, មិនលុប</button>
          <button class="btn-delete-confirm" :disabled="deleting" @click="confirmDelete">
            បាទ/ចាស, លុបចេញ
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- Logout Confirm -->
    <v-dialog v-model="confirmLogout" max-width="380">
      <v-card class="dialog-rounded-card pa-5 text-center" theme="light">
        <v-icon icon="mdi-logout" size="40" color="#1e3a8a" class="mx-auto mb-2"></v-icon>
        <div class="text-subtitle-1 font-weight-bold text-slate-900 mb-2">ចាកចេញពីប្រព័ន្ធ?</div>
        <div class="text-caption text-slate-600 mb-4">តើអ្នកពិតជាចង់ចាកចេញពីគណនីនេះមែនទេ?</div>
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
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AdminHeader from '@/components/AdminHeader.vue'
import logoUrl from '@/assets/logo.png'
import useAuthStore from '@/stores/auth'
import eventApi from '@/services/api'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// State
const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const currentDateTime = ref('')
const searchQuery = ref('')
const confirmLogout = ref(false)

// Active Tab
const activeTab = ref('types')

// Master Data Collections
const eventTypes = ref([])
const eventStatuses = ref([])
const locations = ref([])
const permissions = ref([])
const personalPermissions = ref([])
const officialsList = ref([])
const usersList = ref([])
const departmentOptions = ref([])

// Dialog states
const dialogs = reactive({
  type: false,
  status: false,
  location: false,
  permission: false,
  personalPermission: false,
})
const isEditing = ref(false)

// Item Display Helpers (Vuetify 4 compatible)
const getUserDisplayName = (item) => {
  if (!item) return ''
  const u = item.raw || item
  return u.display_name || u.full_name_kh || u.name || ''
}

const getUserSubtitle = (item) => {
  if (!item) return ''
  const u = item.raw || item
  const code = u.user_code || ''
  const email = u.email ? ` - ${u.email}` : ''
  const pos = u.position_name ? ` (${u.position_name})` : ''
  return `${code}${email}${pos}`
}

const getOfficialDisplayName = (item) => {
  if (!item) return ''
  const o = item.raw || item
  return o.full_name_kh || o.display_name || o.name || ''
}

const getOfficialSubtitle = (item) => {
  if (!item) return ''
  const o = item.raw || item
  const pos = o.position_name || ''
  const dept = o.department_name ? ` - ${o.department_name}` : ''
  return `${pos}${dept}`
}

const filterUserItem = (itemTitle, queryText, item) => {
  if (!queryText) return true
  const q = String(queryText).toLowerCase().trim()
  if (!q) return true
  const u = (item && item.raw) ? item.raw : (item || {})
  const title = String(itemTitle || '').toLowerCase()
  if (title.includes(q)) return true
  const searchStr = `${u.display_name || ''} ${u.full_name_kh || ''} ${u.first_name_kh || ''} ${u.last_name_kh || ''} ${u.first_name || ''} ${u.last_name || ''} ${u.user_code || ''} ${u.email || ''} ${u.position_name || ''}`.toLowerCase()
  return searchStr.includes(q)
}
const editingId = ref(null)
const currentEditingPermissionUser = ref('')
const delegationScopeType = ref('official')

// Delete tracking
const deleteConfirmDialog = ref(false)
const deleteType = ref('')
const deleteTargetItem = ref(null)
const deleteItemTitle = ref('')

// Forms
const typeForm = reactive({
  name: '',
  code: '',
  category: 'internal',
  is_active: true,
})

const statusForm = reactive({
  code: '',
  name: '',
  name_kh: '',
  color: '#1e3a8a',
  order_num: 0,
  is_active: true,
})

const locationForm = reactive({
  name: '',
  building: 'អគារ ន.ម.ក.',
  floor: '',
  room: '',
  capacity: null,
  description: '',
  is_active: true,
})

const permissionForm = reactive({
  user_id: '',
  role: 'manager',
  can_create: true,
  can_edit: true,
  can_delete: false,
  can_approve: false,
  department_id: null,
  is_active: true,
  note: '',
})

const personalPermissionForm = reactive({
  user_id: '',
  official_id: null,
  position_id: null,
  can_create: true,
  can_edit: true,
  can_delete: false,
  can_view_private: true,
  is_active: true,
  note: '',
})

// Options
const tabsList = [
  { key: 'types', titleKh: 'ប្រភេទកម្មវិធី', titleEn: 'Event Types', icon: 'mdi-format-list-bulleted-type', iconClass: 'icon-box-blue' },
  { key: 'statuses', titleKh: 'ស្ថានភាពកម្មវិធី', titleEn: 'Event Statuses', icon: 'mdi-flag-variant-outline', iconClass: 'icon-box-amber' },
  { key: 'locations', titleKh: 'ទីតាំង & បន្ទប់ប្រជុំ', titleEn: 'Meeting Locations', icon: 'mdi-map-marker-multiple-outline', iconClass: 'icon-box-emerald' },
  { key: 'permissions', titleKh: 'សិទ្ធិអ្នកប្រើប្រាស់', titleEn: 'User Permissions', icon: 'mdi-shield-account-outline', iconClass: 'icon-box-indigo' },
  { key: 'personal_permissions', titleKh: 'សិទ្ធិកាលវិភាគផ្ទាល់ខ្លួន', titleEn: 'Official Delegations', icon: 'mdi-card-account-details-star-outline', iconClass: 'icon-box-rose' },
]

const officialPositionOptions = [
  { label: 'ឯ.ឧ អគ្គនាយក (Director General - Pos 3)', value: 3 },
  { label: 'អគ្គនាយករងទាំងអស់ (Deputy Director General - Pos 4)', value: 4 },
  { label: 'ប្រធាននាយកដ្ឋានទាំងអស់ (Department Directors - Pos 5)', value: 5 },
]

const getPositionNameById = (posId) => {
  if (posId == 3) return 'អគ្គនាយក'
  if (posId == 4) return 'អគ្គនាយករង'
  if (posId == 5) return 'ប្រធាននាយកដ្ឋាន'
  return `តំណែងលេខ ${posId}`
}

const categoryOptions = [
  { label: 'ផ្ទៃក្នុង (Internal)', value: 'internal' },
  { label: 'ខាងក្រៅ (External)', value: 'external' },
  { label: 'ផ្លូវការ (Official)', value: 'official' },
  { label: 'ផ្សេងៗ (Other)', value: 'other' },
]

const colorPresets = [
  '#3B82F6', '#1E3A8A', '#10B981', '#059669', '#F59E0B', '#D97706', '#EF4444', '#DC2626', '#6B7280', '#6366F1'
]

const roleSelectOptions = [
  { label: 'Super Admin (គ្រប់គ្រងប្រព័ន្ធទាំងអស់)', value: 'admin' },
  { label: 'Event Manager (បង្កើត និងរៀបចំកម្មវិធី)', value: 'manager' },
  { label: 'Approver (មានសិទ្ធិអនុម័តកម្មវិធី)', value: 'approver' },
  { label: 'Editor (កែប្រែព័ត៌មាន)', value: 'editor' },
  { label: 'Viewer (មើលកាលវិភាគប៉ុណ្ណោះ)', value: 'viewer' },
]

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

// Item Counts
const getTabItemCount = (key) => {
  switch (key) {
    case 'types': return eventTypes.value.length
    case 'statuses': return eventStatuses.value.length
    case 'locations': return locations.value.length
    case 'permissions': return permissions.value.length
    case 'personal_permissions': return personalPermissions.value.length
    default: return 0
  }
}

// Filtered Lists
const filteredEventTypes = computed(() => {
  if (!searchQuery.value) return eventTypes.value
  const q = searchQuery.value.toLowerCase()
  return eventTypes.value.filter(t =>
    (t.name && t.name.toLowerCase().includes(q)) ||
    (t.code && t.code.toLowerCase().includes(q))
  )
})

const filteredEventStatuses = computed(() => {
  if (!searchQuery.value) return eventStatuses.value
  const q = searchQuery.value.toLowerCase()
  return eventStatuses.value.filter(s =>
    (s.name && s.name.toLowerCase().includes(q)) ||
    (s.name_kh && s.name_kh.toLowerCase().includes(q)) ||
    (s.code && s.code.toLowerCase().includes(q))
  )
})

const filteredLocations = computed(() => {
  if (!searchQuery.value) return locations.value
  const q = searchQuery.value.toLowerCase()
  return locations.value.filter(l =>
    (l.name && l.name.toLowerCase().includes(q)) ||
    (l.building && l.building.toLowerCase().includes(q)) ||
    (l.room && l.room.toLowerCase().includes(q))
  )
})

const filteredPermissions = computed(() => {
  if (!searchQuery.value) return permissions.value
  const q = searchQuery.value.toLowerCase()
  return permissions.value.filter(p =>
    (p.user?.name && p.user.name.toLowerCase().includes(q)) ||
    (p.user?.email && p.user.email.toLowerCase().includes(q)) ||
    (p.user?.user_code && p.user.user_code.toLowerCase().includes(q)) ||
    (p.role && p.role.toLowerCase().includes(q))
  )
})

const filteredPersonalPermissions = computed(() => {
  if (!searchQuery.value) return personalPermissions.value
  const q = searchQuery.value.toLowerCase()
  return personalPermissions.value.filter(p => {
    const userName = (p.user?.name || '').toLowerCase()
    const userEmail = (p.user?.email || '').toLowerCase()
    const offName = (p.official?.Full_Name_Khmer || (p.official?.FIRSTNAME_KH + ' ' + p.official?.LASTNAME_KH) || '').toLowerCase()
    const posName = (p.position_category?.NAME || getPositionNameById(p.position_id) || '').toLowerCase()
    const note = (p.note || '').toLowerCase()
    return userName.includes(q) || userEmail.includes(q) || offName.includes(q) || posName.includes(q) || note.includes(q)
  })
})

// Tab Switch
const switchTab = (tabKey) => {
  activeTab.value = tabKey
  searchQuery.value = ''
  router.replace({ query: { ...route.query, tab: tabKey } })
}

// Helpers
const getCategoryClass = (cat) => {
  switch (cat) {
    case 'official': return 'cat-official'
    case 'external': return 'cat-external'
    case 'other': return 'cat-other'
    case 'internal': default: return 'cat-internal'
  }
}

const getCategoryKhmer = (cat) => {
  switch (cat) {
    case 'official': return 'ផ្លូវការ'
    case 'external': return 'ខាងក្រៅ'
    case 'other': return 'ផ្សេងៗ'
    case 'internal': default: return 'ផ្ទៃក្នុង'
  }
}

const getStatusBgLight = (hex) => {
  return hex ? `${hex}1a` : '#eff6ff'
}

const getDepartmentName = (deptId) => {
  if (!deptId) return 'គ្រប់នាយកដ្ឋាន'
  const dept = departmentOptions.value.find(d => d.id === deptId)
  return dept ? dept.name : `នាយកដ្ឋាន #${deptId}`
}

const getRoleKhmer = (role) => {
  switch (role) {
    case 'admin': return 'Super Admin'
    case 'manager': return 'Event Manager'
    case 'approver': return 'Approver'
    case 'editor': return 'Editor'
    case 'viewer': return 'Viewer'
    default: return role
  }
}

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin': return 'role-badge-admin'
    case 'manager': return 'role-badge-manager'
    case 'approver': return 'role-badge-approver'
    case 'editor': return 'role-badge-editor'
    case 'viewer': default: return 'role-badge-viewer'
  }
}

const onRoleChanged = (newRole) => {
  if (newRole === 'admin') {
    permissionForm.can_create = true
    permissionForm.can_edit = true
    permissionForm.can_delete = true
    permissionForm.can_approve = true
  } else if (newRole === 'manager') {
    permissionForm.can_create = true
    permissionForm.can_edit = true
    permissionForm.can_delete = false
    permissionForm.can_approve = false
  } else if (newRole === 'approver') {
    permissionForm.can_create = true
    permissionForm.can_edit = true
    permissionForm.can_delete = false
    permissionForm.can_approve = true
  } else if (newRole === 'editor') {
    permissionForm.can_create = false
    permissionForm.can_edit = true
    permissionForm.can_delete = false
    permissionForm.can_approve = false
  } else if (newRole === 'viewer') {
    permissionForm.can_create = false
    permissionForm.can_edit = false
    permissionForm.can_delete = false
    permissionForm.can_approve = false
  }
}

// Data Fetching
const fetchEventTypes = async () => {
  try {
    const res = await eventApi.getEventTypes(true)
    eventTypes.value = res.data || []
  } catch (err) {
    console.error('Failed to load event types:', err)
  }
}

const fetchEventStatuses = async () => {
  try {
    const res = await eventApi.getEventStatuses(true)
    eventStatuses.value = res.data || []
  } catch (err) {
    console.error('Failed to load event statuses:', err)
  }
}

const fetchLocations = async () => {
  try {
    const res = await eventApi.getLocations(true)
    locations.value = res.data || []
  } catch (err) {
    console.error('Failed to load locations:', err)
  }
}

const fetchPermissions = async () => {
  try {
    const res = await eventApi.getEventPermissions()
    permissions.value = res.data || []
  } catch (err) {
    console.error('Failed to load permissions:', err)
  }
}

const fetchPersonalPermissions = async () => {
  try {
    const res = await eventApi.getPersonalPermissions()
    personalPermissions.value = res.data || []
  } catch (err) {
    console.error('Failed to load personal permissions:', err)
  }
}

const fetchOfficials = async () => {
  try {
    const res = await eventApi.getOfficials()
    officialsList.value = res.data || []
  } catch (err) {
    console.error('Failed to load officials:', err)
  }
}

const fetchLookups = async () => {
  try {
    const [usersRes, deptsRes] = await Promise.all([
      eventApi.getUsers().catch(() => ({ data: [] })),
      eventApi.getDepartments().catch(() => ({ data: [] })),
    ])
    usersList.value = usersRes.data || []
    departmentOptions.value = deptsRes.data || []
  } catch (err) {
    console.error('Failed to load lookups:', err)
  }
}

const loadAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchEventTypes(),
      fetchEventStatuses(),
      fetchLocations(),
      fetchPermissions(),
      fetchPersonalPermissions(),
      fetchOfficials(),
      fetchLookups(),
    ])
  } finally {
    loading.value = false
  }
}

const refreshActiveTab = () => {
  switch (activeTab.value) {
    case 'types': fetchEventTypes(); break
    case 'statuses': fetchEventStatuses(); break
    case 'locations': fetchLocations(); break
    case 'permissions': fetchPermissions(); break
    case 'personal_permissions': fetchPersonalPermissions(); break
  }
}

// Event Type Actions
const openCreateTypeDialog = () => {
  isEditing.value = false
  editingId.value = null
  typeForm.name = ''
  typeForm.code = ''
  typeForm.category = 'internal'
  typeForm.is_active = true
  dialogs.type = true
}

const openEditTypeDialog = (item) => {
  isEditing.value = true
  editingId.value = item.id
  typeForm.name = item.name
  typeForm.code = item.code
  typeForm.category = item.category || 'internal'
  typeForm.is_active = Boolean(item.is_active)
  dialogs.type = true
}

const saveEventType = async () => {
  if (!typeForm.name) {
    showToast('សូមបញ្ចូលឈ្មោះប្រភេទកម្មវិធី!', 'error')
    return
  }
  saving.value = true
  try {
    if (isEditing.value && editingId.value) {
      await eventApi.updateEventType(editingId.value, typeForm)
      showToast('បានកែប្រែប្រភេទកម្មវិធីដោយជោគជ័យ!')
    } else {
      await eventApi.createEventType(typeForm)
      showToast('បានបង្កើតប្រភេទកម្មវិធីថ្មីដោយជោគជ័យ!')
    }
    dialogs.type = false
    fetchEventTypes()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Event Status Actions
const openCreateStatusDialog = () => {
  isEditing.value = false
  editingId.value = null
  statusForm.code = ''
  statusForm.name = ''
  statusForm.name_kh = ''
  statusForm.color = '#1e3a8a'
  statusForm.order_num = (eventStatuses.value.length || 0) + 1
  statusForm.is_active = true
  dialogs.status = true
}

const openEditStatusDialog = (item) => {
  isEditing.value = true
  editingId.value = item.id
  statusForm.code = item.code
  statusForm.name = item.name
  statusForm.name_kh = item.name_kh || item.name
  statusForm.color = item.color || '#1e3a8a'
  statusForm.order_num = item.order_num || 0
  statusForm.is_active = Boolean(item.is_active)
  dialogs.status = true
}

const saveEventStatus = async () => {
  if (!statusForm.code || !statusForm.name_kh) {
    showToast('សូមបញ្ចូលកូដ និងឈ្មោះស្ថានភាពជាភាសាខ្មែរ!', 'error')
    return
  }
  saving.value = true
  try {
    const payload = {
      code: statusForm.code,
      name: statusForm.name || statusForm.name_kh,
      name_kh: statusForm.name_kh,
      color: statusForm.color,
      order_num: statusForm.order_num,
      is_active: statusForm.is_active,
    }

    if (isEditing.value && editingId.value) {
      await eventApi.updateEventStatus(editingId.value, payload)
      showToast('បានកែប្រែស្ថានភាពកម្មវិធីដោយជោគជ័យ!')
    } else {
      await eventApi.createEventStatus(payload)
      showToast('បានបង្កើតស្ថានភាពកម្មវិធីថ្មីដោយជោគជ័យ!')
    }
    dialogs.status = false
    fetchEventStatuses()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Location Actions
const openCreateLocationDialog = () => {
  isEditing.value = false
  editingId.value = null
  locationForm.name = ''
  locationForm.building = 'អគារ ន.ម.ក.'
  locationForm.floor = ''
  locationForm.room = ''
  locationForm.capacity = 20
  locationForm.description = ''
  locationForm.is_active = true
  dialogs.location = true
}

const openEditLocationDialog = (item) => {
  isEditing.value = true
  editingId.value = item.id
  locationForm.name = item.name
  locationForm.building = item.building || 'អគារ ន.ម.ក.'
  locationForm.floor = item.floor || ''
  locationForm.room = item.room || ''
  locationForm.capacity = item.capacity || null
  locationForm.description = item.description || ''
  locationForm.is_active = Boolean(item.is_active)
  dialogs.location = true
}

const saveLocation = async () => {
  if (!locationForm.name) {
    showToast('សូមបញ្ចូលឈ្មោះទីតាំង / បន្ទប់ប្រជុំ!', 'error')
    return
  }
  saving.value = true
  try {
    if (isEditing.value && editingId.value) {
      await eventApi.updateLocation(editingId.value, locationForm)
      showToast('បានកែប្រែទីតាំងដោយជោគជ័យ!')
    } else {
      await eventApi.createLocation(locationForm)
      showToast('បានបន្ថែមទីតាំងថ្មីដោយជោគជ័យ!')
    }
    dialogs.location = false
    fetchLocations()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// User Permission Actions
const openCreatePermissionDialog = () => {
  isEditing.value = false
  editingId.value = null
  currentEditingPermissionUser.value = ''
  permissionForm.user_id = ''
  permissionForm.role = 'manager'
  permissionForm.can_create = true
  permissionForm.can_edit = true
  permissionForm.can_delete = false
  permissionForm.can_approve = false
  permissionForm.department_id = null
  permissionForm.is_active = true
  permissionForm.note = ''
  dialogs.permission = true
}

const openEditPermissionDialog = (item) => {
  isEditing.value = true
  editingId.value = item.id
  currentEditingPermissionUser.value = item.user?.name || item.user_id
  permissionForm.user_id = item.user_id
  permissionForm.role = item.role || 'manager'
  permissionForm.can_create = Boolean(item.can_create)
  permissionForm.can_edit = Boolean(item.can_edit)
  permissionForm.can_delete = Boolean(item.can_delete)
  permissionForm.can_approve = Boolean(item.can_approve)
  permissionForm.department_id = item.department_id || null
  permissionForm.is_active = Boolean(item.is_active)
  permissionForm.note = item.note || ''
  dialogs.permission = true
}

const saveUserPermission = async () => {
  if (!permissionForm.user_id) {
    showToast('សូមជ្រើសរើសមន្ត្រី!', 'error')
    return
  }
  saving.value = true
  try {
    if (isEditing.value && editingId.value) {
      await eventApi.updateEventPermission(editingId.value, permissionForm)
      showToast('បានកែប្រែសិទ្ធិមន្ត្រីដោយជោគជ័យ!')
    } else {
      await eventApi.createEventPermission(permissionForm)
      showToast('បានកំណត់សិទ្ធិមន្ត្រីថ្មីដោយជោគជ័យ!')
    }
    dialogs.permission = false
    fetchPermissions()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Personal Permission Actions
const openCreatePersonalPermissionDialog = () => {
  isEditing.value = false
  editingId.value = null
  delegationScopeType.value = 'official'
  personalPermissionForm.user_id = ''
  personalPermissionForm.official_id = null
  personalPermissionForm.position_id = null
  personalPermissionForm.can_create = true
  personalPermissionForm.can_edit = true
  personalPermissionForm.can_delete = false
  personalPermissionForm.can_view_private = true
  personalPermissionForm.is_active = true
  personalPermissionForm.note = ''
  dialogs.personalPermission = true
}

const openEditPersonalPermissionDialog = (item) => {
  isEditing.value = true
  editingId.value = item.id
  delegationScopeType.value = item.official_id ? 'official' : 'position'
  personalPermissionForm.user_id = item.user_id
  personalPermissionForm.official_id = item.official_id || null
  personalPermissionForm.position_id = item.position_id ? Number(item.position_id) : null
  personalPermissionForm.can_create = Boolean(item.can_create)
  personalPermissionForm.can_edit = Boolean(item.can_edit)
  personalPermissionForm.can_delete = Boolean(item.can_delete)
  personalPermissionForm.can_view_private = Boolean(item.can_view_private)
  personalPermissionForm.is_active = Boolean(item.is_active)
  personalPermissionForm.note = item.note || ''
  dialogs.personalPermission = true
}

const savePersonalPermission = async () => {
  if (!personalPermissionForm.user_id) {
    showToast('សូមជ្រើសរើសមន្ត្រី / អ្នកគ្រប់គ្រង!', 'error')
    return
  }
  if (delegationScopeType.value === 'official' && !personalPermissionForm.official_id) {
    showToast('សូមជ្រើសរើសថ្នាក់ដឹកនាំគោលដៅ!', 'error')
    return
  }
  if (delegationScopeType.value === 'position' && !personalPermissionForm.position_id) {
    showToast('សូមជ្រើសរើសកម្រិតតំណែង!', 'error')
    return
  }

  saving.value = true
  try {
    const payload = {
      user_id: personalPermissionForm.user_id,
      official_id: delegationScopeType.value === 'official' ? personalPermissionForm.official_id : null,
      position_id: delegationScopeType.value === 'position' ? personalPermissionForm.position_id : null,
      can_create: personalPermissionForm.can_create,
      can_edit: personalPermissionForm.can_edit,
      can_delete: personalPermissionForm.can_delete,
      can_view_private: personalPermissionForm.can_view_private,
      is_active: personalPermissionForm.is_active,
      note: personalPermissionForm.note,
    }

    if (isEditing.value && editingId.value) {
      await eventApi.updatePersonalPermission(editingId.value, payload)
      showToast('បានកែប្រែសិទ្ធិកាលវិភាគផ្ទាល់ខ្លួនដោយជោគជ័យ!')
    } else {
      await eventApi.createPersonalPermission(payload)
      showToast('បានកំណត់សិទ្ធិកាលវិភាគផ្ទាល់ខ្លួនថ្មីដោយជោគជ័យ!')
    }
    dialogs.personalPermission = false
    fetchPersonalPermissions()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Delete Confirmation
const openDeleteDialog = (type, item) => {
  deleteType.value = type
  deleteTargetItem.value = item
  if (type === 'type') {
    deleteItemTitle.value = `ប្រភេទ៖ ${item.name}`
  } else if (type === 'status') {
    deleteItemTitle.value = `ស្ថានភាព៖ ${item.name_kh || item.name}`
  } else if (type === 'location') {
    deleteItemTitle.value = `ទីតាំង៖ ${item.name}`
  } else if (type === 'permission') {
    deleteItemTitle.value = `សិទ្ធិរបស់មន្ត្រី៖ ${item.user?.name || item.user_id}`
  } else if (type === 'personal_permission') {
    deleteItemTitle.value = `សិទ្ធិកាលវិភាគផ្ទាល់ខ្លួនរបស់មន្ត្រី៖ ${item.user?.name || item.user_id}`
  }
  deleteConfirmDialog.value = true
}

const confirmDelete = async () => {
  if (!deleteTargetItem.value) return
  deleting.value = true
  try {
    const id = deleteTargetItem.value.id
    if (deleteType.value === 'type') {
      await eventApi.deleteEventType(id)
      fetchEventTypes()
    } else if (deleteType.value === 'status') {
      await eventApi.deleteEventStatus(id)
      fetchEventStatuses()
    } else if (deleteType.value === 'location') {
      await eventApi.deleteLocation(id)
      fetchLocations()
    } else if (deleteType.value === 'permission') {
      await eventApi.deleteEventPermission(id)
      fetchPermissions()
    } else if (deleteType.value === 'personal_permission') {
      await eventApi.deletePersonalPermission(id)
      fetchPersonalPermissions()
    }
    showToast('បានលុបទិន្នន័យដោយជោគជ័យ!')
    deleteConfirmDialog.value = false
  } catch (err) {
    showToast(err.message || 'ការលុបបរាជ័យ', 'error')
  } finally {
    deleting.value = false
  }
}

// Logout
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

// Watch Route Query to initialize Tab
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab && ['types', 'statuses', 'locations', 'permissions', 'personal_permissions'].includes(newTab)) {
      activeTab.value = newTab
    }
  },
  { immediate: true }
)

// Clock Timer & Init
onMounted(async () => {
  if (authStore.isAuthenticated && !authStore.permissions) {
    try {
      await authStore.fetchMyPermissions()
    } catch (e) {
      console.warn('Failed to load permissions in SettingsPage:', e)
    }
  }

  if (authStore.isAuthenticated && !authStore.canManageSettings && !authStore.isAdmin) {
    showToast('លោកអ្នកមិនមានសិទ្ធិចូលកាន់ការកំណត់ប្រព័ន្ធទេ', 'error')
    router.replace('/calendar')
    return
  }

  loadAllData()

  const updateClock = () => {
    const now = new Date()
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }
    currentDateTime.value = now.toLocaleDateString('km-KH', options)
  }
  updateClock()
  setInterval(updateClock, 1000)
})
</script>

<style scoped>
.serc-settings-page {
  background-color: #2f3191 !important;
  color: #0f172a;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', sans-serif !important;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* Header */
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

.nav-header-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.75rem;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e3a8a !important;
  text-decoration: none;
  transition: all 0.15s ease;
}

.nav-header-link:hover {
  background-color: #dbeafe;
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

/* Workspace */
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

/* Page Top Bar */
.page-top-bar {
  padding: 0.5rem 0;
}

.btn-back-link {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #ffffff !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  text-decoration: none;
}

.btn-back-link:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-3px);
}

.page-main-title {
  font-size: 1.25rem;
  color: #ffffff !important;
  margin: 0;
  line-height: 1.3;
}

.page-sub-title {
  font-size: 0.78rem;
  color: #bfdbfe !important;
  margin: 0.1rem 0 0;
}

.btn-refresh-all {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.95rem;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-refresh-all:hover {
  background: rgba(255, 255, 255, 0.26);
}

.spin-anim {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Settings Nav Cards Grid */
.settings-tabs-wrapper {
  margin-bottom: 0.25rem;
}

.settings-nav-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.settings-nav-card {
  background: #ffffff !important;
  border: 2px solid transparent;
  border-radius: 16px;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  cursor: pointer;
  box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.08);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.settings-nav-card:hover {
  transform: translateY(-2px);
  border-color: #93c5fd;
  box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.15);
}

.settings-nav-card.active {
  border-color: #f59e0b;
  background: #ffffff !important;
  box-shadow: 0 8px 24px -4px rgba(245, 158, 11, 0.25);
}

.settings-nav-card.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 20%;
  right: 20%;
  height: 4px;
  background-color: #f59e0b;
  border-radius: 4px 4px 0 0;
}

.nav-card-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-box-blue {
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe !important;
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

.icon-box-indigo {
  background-color: #eef2ff !important;
  color: #3730a3 !important;
  border: 1px solid #c7d2fe !important;
}

.nav-card-info {
  flex: 1;
  min-width: 0;
}

.nav-card-title {
  font-size: 0.88rem;
  color: #172554 !important;
  line-height: 1.3;
}

.nav-card-subtitle {
  font-size: 0.72rem;
  color: #64748b !important;
}

.nav-card-badge {
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e3a8a;
}

.settings-nav-card.active .nav-card-badge {
  background-color: #fef3c7;
  border-color: #fde68a;
  color: #92400e;
}

/* Settings Content Card */
.settings-content-card {
  background: #ffffff !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 6px 24px -4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.tab-pane-container {
  display: flex;
  flex-direction: column;
}

.pane-header-bar {
  padding: 1rem 1.35rem;
  background: linear-gradient(90deg, #091024 0%, #172554 45%, #1e3a8a 100%) !important;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.85rem;
}

.pane-heading-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #ffffff !important;
}

.item-count-badge {
  padding: 0.2rem 0.65rem;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.search-box-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.search-box-icon {
  position: absolute;
  left: 0.65rem;
  color: #94a3b8;
  pointer-events: none;
}

.search-box-input {
  padding: 0.4rem 1rem 0.4rem 2rem;
  font-size: 0.78rem;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #0f172a;
  outline: none;
  font-family: inherit;
  width: 220px;
  transition: all 0.2s ease;
}

.search-box-input:focus {
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.25);
}

.btn-primary-action {
  display: inline-flex;
  align-items: center;
  padding: 0.42rem 0.9rem;
  background-color: #f59e0b !important;
  color: #ffffff !important;
  font-size: 0.76rem;
  font-weight: 700;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.35);
  transition: background-color 0.15s ease;
}

.btn-primary-action:hover {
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

.data-table-row {
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.15s ease;
  background: #ffffff;
}

.data-table-row:hover {
  background-color: rgba(239, 246, 255, 0.6) !important;
}

.code-pill {
  padding: 0.2rem 0.55rem;
  background-color: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #334155;
}

.category-pill {
  padding: 0.18rem 0.55rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  border: 1px solid transparent;
}

.cat-internal {
  background-color: #eff6ff;
  color: #1e3a8a;
  border-color: #bfdbfe;
}

.cat-external {
  background-color: #fef3c7;
  color: #b45309;
  border-color: #fde68a;
}

.cat-official {
  background-color: #f0fdf4;
  color: #15803d;
  border-color: #bbf7d0;
}

.cat-other {
  background-color: #f1f5f9;
  color: #475569;
  border-color: #cbd5e1;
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

/* Status Chips */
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

.badge-completed {
  background-color: #f1f5f9 !important;
  color: #475569 !important;
  border-color: #e2e8f0 !important;
}
.badge-completed .dot-indicator {
  background-color: #64748b;
}

/* Custom Preview Badge */
.custom-preview-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.6875rem;
  font-weight: 700;
  border: 1px solid;
}

.dot-preview {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
}

.color-swatch-box {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  display: inline-block;
}

/* Roles and Permissions Badges */
.role-chip {
  padding: 0.2rem 0.6rem;
  border-radius: 8px;
  font-size: 0.72rem;
  display: inline-block;
}

.role-badge-admin {
  background-color: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.role-badge-manager {
  background-color: #eff6ff;
  color: #1e3a8a;
  border: 1px solid #bfdbfe;
}

.role-badge-approver {
  background-color: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
}

.role-badge-editor {
  background-color: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.role-badge-viewer {
  background-color: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.perm-pill {
  padding: 0.12rem 0.45rem;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 700;
}

.perm-green { background-color: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
.perm-blue { background-color: #eff6ff; color: #1e3a8a; border: 1px solid #bfdbfe; }
.perm-amber { background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
.perm-red { background-color: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
.perm-purple { background-color: #f3e8ff; color: #6b21a8; border: 1px solid #e9d5ff; }

.icon-box-rose {
  background-color: #fff1f2 !important;
  color: #be123c !important;
  border: 1px solid #fecdd3 !important;
}

/* Actions */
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
  transform: scale(1.08);
}

.text-amber { color: #d97706; }
.text-red { color: #ef4444; }

/* Dialog Styles */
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

.form-field-label {
  display: block;
  font-size: 0.8rem;
  color: #1e293b !important;
  font-weight: 700;
  margin-bottom: 5px;
}

.text-danger { color: #ef4444; }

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

.color-picker-input {
  width: 44px;
  height: 40px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  cursor: pointer;
  padding: 2px;
  background: #ffffff;
}

.preset-swatch {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid rgba(0, 0, 0, 0.2);
  transition: transform 0.15s ease;
}

.preset-swatch:hover {
  transform: scale(1.2);
}

.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
