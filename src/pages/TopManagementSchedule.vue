<template>
  <div class="serc-top-management-page">
    <!-- TOP HEADER (SERC OFFICIAL BRANDING) -->
    <header class="official-header">
      <div class="header-inner">
        <!-- Left: SERC Logo + Khmer & Official Titles -->
        <div class="header-brand-block">
          <div class="logo-container">
            <img :src="logoUrl" alt="និយ័តករមូលបត្រកម្ពុជា (SERC)" class="serc-logo-img" />
          </div>
          <div class="header-titles-col">
            <div class="title-top-row">
              <span class="khmer-agency-name">និយ័តករមូលបត្រកម្ពុជា</span>
            </div>
            <h1 class="english-agency-name hidden-xs">
              SECURITIES AND EXCHANGE REGULATOR OF CAMBODIA
            </h1>
            <p class="subtitle-text hidden-xs hidden-tablet">
              ទិដ្ឋភាពទូទៅនៃកាលវិភាគថ្នាក់ដឹកនាំជាន់ខ្ពស់ និងអគ្គនាយក
            </p>
          </div>
        </div>

        <!-- Right: Search, Actions, Notifications & Admin Badge -->
        <div class="header-actions-block">
          <!-- Quick Action Search Bar -->
          <div class="header-search-box">
            <span class="material-symbols-outlined search-icon">search</span>
            <input
              v-model="searchQuery"
              type="text"
              class="header-search-input"
              placeholder="ស្វែងរកពិធីការ, របៀបវារៈ, ព័ត៌មានកិច្ចប្រជុំ..."
            />
            <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
              <span class="material-symbols-outlined text-sm">close</span>
            </button>
          </div>

          <!-- Action Button: Add Schedule (Desktop & Tablet) -->
          <button class="add-schedule-btn hidden-xs" @click="openAddDialog">
            <span class="material-symbols-outlined text-sm text-amber-400">add_circle</span>
            <span class="hidden-tablet">បន្ថែមកម្មវិធី / ពិធីការថ្មី</span>
            <span class="tablet-only">កម្មវិធីថ្មី</span>
          </button>

          <!-- Mobile Action Button: Add Schedule -->
          <button class="add-schedule-btn-mobile xs-only" title="បន្ថែមកម្មវិធីថ្មី" @click="openAddDialog">
            <span class="material-symbols-outlined text-base text-amber-400">add</span>
          </button>

          <!-- Notification Bell with Counter -->
          <v-menu location="bottom end" offset="8">
            <template #activator="{ props }">
              <button class="notif-btn" v-bind="props" title="ការជូនដំណឹង">
                <span class="material-symbols-outlined text-xl text-blue-950">notifications</span>
                <span class="notif-badge">៣</span>
              </button>
            </template>
            <v-card class="notification-popover" elevation="4">
              <div class="popover-header">
                <span class="popover-title font-bold">ការជូនដំណឹងលេខាធិការដ្ឋាន</span>
                <span class="popover-badge">៣ ថ្មី</span>
              </div>
              <v-list density="compact" class="py-1">
                <v-list-item
                  v-for="notif in notifications"
                  :key="notif.id"
                  class="notif-list-item"
                  :subtitle="notif.time"
                >
                  <template #prepend>
                    <span
                      class="material-symbols-outlined text-base mr-2"
                      :class="notif.type === 'urgent' ? 'text-amber-600' : 'text-blue-700'"
                    >
                      {{ notif.icon }}
                    </span>
                  </template>
                  <v-list-item-title class="text-xs font-bold text-slate-800">
                    {{ notif.title }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-card>
          </v-menu>

          <div class="v-separator hidden-xs"></div>

          <!-- Quick Link to Public Display -->
          <router-link to="/" class="public-display-link" title="បើកអេក្រង់ផ្សាយផ្ទាល់សាធារណៈ">
            <span class="material-symbols-outlined text-base text-blue-800">tv</span>
            <span class="hidden-xs hidden-tablet-sm">អេក្រង់ផ្សាយផ្ទាល់</span>
          </router-link>

          <!-- SERC Admin Profile Badge -->
          <v-menu location="bottom end" offset="8">
            <template #activator="{ props }">
              <div class="admin-profile-badge" v-bind="props">
                <img
                  :src="defaultAvatar"
                  alt="រូបតំណាងអ្នកគ្រប់គ្រង"
                  class="admin-avatar-img"
                />
                <div class="admin-meta hidden-xs hidden-tablet-sm">
                  <span class="admin-name">អ្នកគ្រប់គ្រង ន.ម.ក.</span>
                </div>
                <span class="material-symbols-outlined text-slate-400 text-base">expand_more</span>
              </div>
            </template>
            <v-card class="admin-dropdown-menu" elevation="4">
              <div class="px-4 py-3 border-b border-slate-100">
                <div class="text-xs font-bold text-blue-950">ការិយាល័យអគ្គនាយក</div>
                <div class="text-[11px] text-slate-500 font-medium">លេខាធិការដ្ឋានខុទ្ទកាល័យ ន.ម.ក.</div>
              </div>
              <v-list density="compact">
                <v-list-item prepend-icon="mdi-account-circle" title="គណនីអ្នកគ្រប់គ្រង" />
                <v-list-item prepend-icon="mdi-shield-check" title="កម្រិតសុវត្ថិភាពពិធីការ" />
                <v-divider />
                <v-list-item
                  prepend-icon="mdi-tv"
                  title="ប្តូរទៅអេក្រង់ផ្សាយផ្ទាល់"
                  @click="$router.push('/')"
                />
              </v-list>
            </v-card>
          </v-menu>
        </div>
      </div>
      <!-- Decorative Royal Gold & Blue Border Stripe -->
      <div class="decorative-royal-stripe"></div>
    </header>

    <!-- SUB-BAR: DATE & POSITION FILTER BAR -->
    <section class="floating-sub-bar">
      <div class="sub-bar-inner">
        <!-- Date Section: [ 📅 ១០ កញ្ញា ២០២៦ ] [ ថ្ងៃនេះ ] [ < ] [ > ] -->
        <div class="date-controls-group">
          <div class="date-chip">
            <span class="material-symbols-outlined text-blue-800 text-base">calendar_today</span>
            <span class="date-chip-text">{{ activeDateFormatted }}</span>
          </div>

          <button class="btn-today" @click="resetToToday">
            <span class="today-dot"></span>
            <span>ថ្ងៃនេះ</span>
          </button>

          <div class="nav-arrows-box">
            <button class="arrow-btn" title="ថ្ងៃមុន" @click="changeDate(-1)">
              <span class="material-symbols-outlined text-base">chevron_left</span>
            </button>
            <button class="arrow-btn" title="ថ្ងៃបន្ទាប់" @click="changeDate(1)">
              <span class="material-symbols-outlined text-base">chevron_right</span>
            </button>
          </div>

          <span class="sync-info-text hidden-lg">
            {{ activeDayOfWeekKhmer }} · កាលវិភាគព្រឹក/ថ្ងៃ ស្របតាមពិធីការលេខាធិការដ្ឋាន ន.ម.ក.
          </span>
        </div>

        <!-- Position Selector & View Toggles & Actions -->
        <div class="filter-actions-group">
          <!-- Position Filter Dropdown -->
          <div class="position-dropdown-wrap">
            <select
              v-model="selectedPosition"
              class="position-select-input"
            >
              <option value="all">គ្រប់តួនាទីទាំងអស់ ▼</option>
              <option value="dg">ឯ.ឧ អគ្គនាយក (DG)</option>
              <option value="ddg">ឯ.ឧ អគ្គនាយករង (DDG)</option>
              <option value="dir">ប្រធាននាយកដ្ឋាន (Directors)</option>
              <option value="heads">ប្រធានអង្គភាព/ការិយាល័យ</option>
            </select>
          </div>

          <!-- Quick View Toggles -->
          <div class="view-toggles-box">
            <button
              class="view-toggle-item"
              :class="{ active: currentView === 'group' }"
              @click="currentView = 'group'"
            >
              <span class="material-symbols-outlined text-sm text-blue-800">account_tree</span>
              <span class="hidden-xs hidden-tablet">ក្រុមតាមតួនាទី</span>
              <span class="tablet-only">តួនាទី</span>
              <span class="xs-only">តួនាទី</span>
            </button>
            <button
              class="view-toggle-item"
              :class="{ active: currentView === 'timeline' }"
              @click="currentView = 'timeline'"
            >
              <span class="material-symbols-outlined text-sm text-blue-800">timeline</span>
              <span class="hidden-xs hidden-tablet">បន្ទាត់ពេលវេលាប្រចាំថ្ងៃ</span>
              <span class="tablet-only">ពេលវេលា</span>
              <span class="xs-only">ពេលវេលា</span>
            </button>
            <button
              class="view-toggle-item"
              :class="{ active: currentView === 'list' }"
              @click="currentView = 'list'"
            >
              <span class="material-symbols-outlined text-sm text-blue-800">view_list</span>
              <span class="hidden-xs hidden-tablet">ទិដ្ឋភាពបញ្ជី</span>
              <span class="tablet-only">បញ្ជី</span>
              <span class="xs-only">បញ្ជី</span>
            </button>
          </div>

          <!-- Export Button -->
          <button class="export-pdf-btn hidden-xs" @click="triggerPrintProtocol">
            <span class="material-symbols-outlined text-sm text-red-600">picture_as_pdf</span>
            <span class="hidden-tablet">នាំចេញរបាយការណ៍សង្ខេប (PDF)</span>
            <span class="tablet-only">PDF</span>
          </button>
        </div>
      </div>
    </section>

    <!-- MAIN WORKSPACE -->
    <main class="main-workspace-container">
      <!-- 3. SUMMARY SECTION (KPI STAT CARDS) -->
      <section class="summary-kpi-section">
        <div class="kpi-header-row">
          <div class="kpi-title-flex">
            <span class="kpi-indicator-dot"></span>
            <h2 class="kpi-main-heading font-headline font-bold">សេចក្តីសង្ខេបកាលវិភាគថ្នាក់ដឹកនាំ</h2>
          </div>
          <span class="kpi-sub-heading">
            បញ្ជីកាលវិភាគផ្លូវការ និងពិធីការថ្នាក់ដឹកនាំជាន់ខ្ពស់តាមពេលវេលាជាក់ស្តែង
          </span>
        </div>

        <!-- 4 Prominent Stat Cards -->
        <div class="kpi-cards-grid">
          <!-- 1. Total Schedules -->
          <div class="kpi-stat-card">
            <div>
              <div class="card-metric-title">កាលវិភាគសរុប</div>
              <div class="card-metric-number">{{ toKhmer(12) }}</div>
              <div class="card-metric-trend trend-emerald">
                <span class="material-symbols-outlined text-xs">trending_up</span>
                <span>+{{ toKhmer(2) }} ធៀបនឹងម្សិលមិញ</span>
              </div>
            </div>
            <div class="card-icon-box icon-box-blue">
              <span class="material-symbols-outlined text-2xl">calendar_month</span>
            </div>
          </div>

          <!-- 2. Meetings -->
          <div class="kpi-stat-card">
            <div>
              <div class="card-metric-title">កិច្ចប្រជុំថ្នាក់ដឹកនាំ</div>
              <div class="card-metric-number">{{ toKhmer(meetingCount) }}</div>
              <div class="card-metric-sub">កិច្ចប្រជុំផ្ទៃក្នុង និងទ្វេភាគី</div>
            </div>
            <div class="card-icon-box icon-box-indigo">
              <span class="material-symbols-outlined text-2xl">groups</span>
            </div>
          </div>

          <!-- 3. Official Events -->
          <div class="kpi-stat-card">
            <div>
              <div class="card-metric-title">ព្រឹត្តិការណ៍ផ្លូវការ</div>
              <div class="card-metric-number">{{ toKhmer(eventCount) }}</div>
              <div class="card-metric-sub trend-amber">ពិធីការ និងពិធីផ្លូវការ</div>
            </div>
            <div class="card-icon-box icon-box-amber">
              <span class="material-symbols-outlined text-2xl">handshake</span>
            </div>
          </div>

          <!-- 4. Other Activities -->
          <div class="kpi-stat-card">
            <div>
              <div class="card-metric-title">សកម្មភាពផ្សេងៗ</div>
              <div class="card-metric-number">{{ toKhmer(otherCount) }}</div>
              <div class="card-metric-sub trend-emerald">ការចុះបេសកកម្ម និងការត្រួតពិនិត្យ</div>
            </div>
            <div class="card-icon-box icon-box-emerald">
              <span class="material-symbols-outlined text-2xl">assignment</span>
            </div>
          </div>
        </div>
      </section>

      <!-- TWO-COLUMN WORKSPACE: SCHEDULE BY POSITION TABLE (LEFT) + ACTIVE DOSSIER DRAWER (RIGHT) -->
      <div class="workspace-split-grid">
        <!-- 4. SCHEDULE BY POSITION (THE CORE TABULAR LAYOUT) -->
        <section class="schedule-column-left">
          <div class="table-section-header">
            <div class="header-tag-flex">
              <h2 class="table-main-title font-headline font-bold">កាលវិភាគតាមតួនាទី</h2>
              <span class="activity-counter-tag">{{ toKhmer(filteredSchedulesList.length) }} សកម្មភាពថ្ងៃនេះ</span>
            </div>
            <button
              v-if="currentView === 'group'"
              class="btn-toggle-all"
              @click="toggleAllGroups"
            >
              <span class="material-symbols-outlined text-sm">unfold_more</span>
              <span>{{ allGroupsCollapsed ? 'ពង្រីកទាំងអស់' : 'បង្រួមទាំងអស់' }}</span>
            </button>
          </div>

          <!-- VIEW MODE 1: GROUP BY POSITION (DEFAULT) -->
          <div v-if="currentView === 'group'" class="position-groups-stack">
            <!-- Empty Search State -->
            <div v-if="filteredGroupList.length === 0" class="empty-results-box">
              <span class="material-symbols-outlined text-4xl text-blue-300">search_off</span>
              <p class="empty-state-title font-bold mt-2">ពុំមានកាលវិភាគដែលត្រូវគ្នានឹងការស្វែងរកនេះទេ</p>
              <p class="empty-state-sub">សូមសាកល្បងផ្លាស់ប្តូរពាក្យគន្លឹះ ឬជ្រើសរើសតួនាទីផ្សេង</p>
            </div>

            <!-- Group Cards -->
            <div
              v-for="group in filteredGroupList"
              :key="group.key"
              class="position-accordion-card"
            >
              <!-- Accordion Header with High-Contrast Gradient -->
              <div
                class="accordion-header-bar"
                :class="group.headerClass"
                @click="toggleGroup(group.key)"
              >
                <div class="header-left-wrap">
                  <span
                    class="material-symbols-outlined text-lg transition-transform text-amber-400"
                    :class="{ 'rotate-minus-90': collapsedGroups[group.key] }"
                  >
                    expand_more
                  </span>
                  <span class="group-title-label font-headline font-bold">
                    <span>{{ group.title }}</span>
                    <span v-if="group.agencyTag" class="agency-tag ml-1.5">{{ group.agencyTag }}</span>
                  </span>
                  <span v-if="group.subtitle" class="group-sub-label hidden-xs">
                    {{ group.subtitle }}
                  </span>
                </div>
                <div class="header-right-wrap">
                  <span class="badge-item-count">{{ toKhmer(group.items.length) }} កម្មវិធី</span>
                </div>
              </div>

              <!-- Tabular Content (Desktop & Tablet) -->
              <div v-show="!collapsedGroups[group.key]" class="table-responsive-container custom-scrollbar hidden-xs">
                <table class="serc-data-table">
                  <thead>
                    <tr>
                      <th class="th-time">ម៉ោង / ពេលវេលា</th>
                      <th class="th-officer">ថ្នាក់ដឹកនាំ</th>
                      <th class="th-agenda">កម្មវិធី / ខ្លឹមសារ</th>
                      <th class="th-location">ទីតាំង</th>
                      <th class="th-status text-center">ស្ថានភាព</th>
                      <th class="th-action text-right">សកម្មភាព</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="item in group.items"
                      :key="item.id"
                      class="schedule-data-row"
                      :class="{ 'active-selected-row': selectedSchedule && selectedSchedule.id === item.id }"
                      @click="selectSchedule(item)"
                    >
                      <td class="td-time font-tabular">{{ item.timeDisplay || item.time }}</td>
                      <td class="td-officer font-moul">{{ item.person }}</td>
                      <td class="td-agenda">
                        <div class="agenda-subject-title">{{ item.title }}</div>
                        <div class="agenda-subject-desc">{{ item.desc }}</div>
                      </td>
                      <td class="td-location">{{ item.location }}</td>
                      <td class="td-status text-center">
                        <span class="status-chip" :class="getStatusBadgeClass(item.statusType)">
                          <span class="dot-indicator"></span>
                          <span>{{ item.status }}</span>
                        </span>
                      </td>
                      <td class="td-action text-right">
                        <button class="btn-inspect-details" @click.stop="inspectSchedule(item)">
                          មើលលម្អិត
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Mobile Executive Cards (Mobile Phone) -->
              <div v-show="!collapsedGroups[group.key]" class="mobile-cards-stream xs-only">
                <div
                  v-for="item in group.items"
                  :key="'mob-group-' + item.id"
                  class="mobile-schedule-card"
                  :class="{ 'active-mobile-card': selectedSchedule && selectedSchedule.id === item.id }"
                  @click="inspectSchedule(item)"
                >
                  <div class="mob-card-top-row">
                    <span class="mob-time-badge font-tabular">
                      <span class="material-symbols-outlined text-xs mr-1 text-blue-900">schedule</span>
                      {{ item.timeDisplay || item.time }}
                    </span>
                    <span class="status-chip" :class="getStatusBadgeClass(item.statusType)">
                      <span class="dot-indicator"></span>
                      <span>{{ item.status }}</span>
                    </span>
                  </div>

                  <div class="mob-card-officer-row">
                    <span class="mob-officer-name font-moul">{{ item.person }}</span>
                    <span class="mob-role-tag">{{ item.position }}</span>
                  </div>

                  <div class="mob-card-title">{{ item.title }}</div>
                  <div v-if="item.desc" class="mob-card-desc">{{ item.desc }}</div>

                  <div class="mob-card-footer">
                    <div class="mob-card-loc">
                      <span class="material-symbols-outlined text-xs mr-1 text-blue-800">pin_drop</span>
                      <span>{{ item.location }}</span>
                    </div>
                    <button class="btn-inspect-details" @click.stop="inspectSchedule(item)">
                      មើលលម្អិត
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- VIEW MODE 2: DAILY TIMELINE -->
          <div v-else-if="currentView === 'timeline'" class="timeline-view-wrapper">
            <div class="timeline-head-row">
              <h3 class="font-headline font-bold text-sm text-blue-950">សូចនាករលំហូរការងារប្រចាំថ្ងៃនៃថ្នាក់ដឹកនាំ ន.ម.ក.</h3>
              <span class="text-xs text-slate-500 font-medium">ទិដ្ឋភាពតាមលំដាប់ពេលវេលាជាក់ស្តែង</span>
            </div>

            <div v-if="chronologicalSchedules.length === 0" class="empty-timeline-box text-center py-8">
              <span class="material-symbols-outlined text-4xl text-slate-400">search_off</span>
              <p class="text-sm font-bold text-slate-700 mt-2">ពុំមានកាលវិភាគដែលត្រូវគ្នានឹងការស្វែងរកនេះទេ</p>
              <p class="text-xs text-slate-500">សូមសាកល្បងផ្លាស់ប្តូរពាក្យគន្លឹះ ឬជ្រើសរើសតួនាទីផ្សេង</p>
            </div>

            <div v-else class="timeline-cards-stream">
              <div
                v-for="item in chronologicalSchedules"
                :key="'timeline-' + item.id"
                class="timeline-flow-card"
                :class="{ 'selected-flow-card': selectedSchedule && selectedSchedule.id === item.id }"
                @click="selectSchedule(item)"
              >
                <div class="timeline-time-col">
                  <span class="time-col-badge font-tabular font-bold">{{ item.timeDisplay.split('–')[0].trim() }}</span>
                </div>
                <div class="timeline-details-col">
                  <div class="flex items-center gap-2">
                    <span class="badge-role-tag">{{ item.position }}</span>
                    <span class="text-xs text-slate-600 font-bold">· <span class="font-moul text-blue-950">{{ item.person }}</span></span>
                  </div>
                  <div class="flow-title-text font-bold">{{ item.title }}</div>
                  <div class="flow-location-text">
                    <span class="material-symbols-outlined text-xs mr-1 text-blue-800">pin_drop</span>
                    <span>{{ item.location }}</span>
                  </div>
                </div>
                <div class="timeline-badge-col">
                  <span class="status-chip" :class="getStatusBadgeClass(item.statusType)">
                    <span class="dot-indicator"></span>
                    <span>{{ item.status }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- VIEW MODE 3: UNIFIED LIST VIEW -->
          <div v-else-if="currentView === 'list'" class="list-view-wrapper">
            <!-- Desktop Table View -->
            <div class="table-responsive-container custom-scrollbar hidden-xs">
              <table class="serc-data-table">
                <thead>
                  <tr>
                    <th class="th-time">ម៉ោង / ពេលវេលា</th>
                    <th class="th-officer">ថ្នាក់ដឹកនាំ</th>
                    <th class="th-agenda">កម្មវិធី / ខ្លឹមសារ</th>
                    <th class="th-location">ទីតាំង</th>
                    <th class="th-status text-center">ស្ថានភាព</th>
                    <th class="th-action text-right">សកម្មភាព</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="chronologicalSchedules.length === 0">
                    <td colspan="6" class="text-center py-8">
                      <div class="empty-timeline-box flex flex-col items-center justify-center p-4">
                        <span class="material-symbols-outlined text-4xl text-slate-400">search_off</span>
                        <p class="text-sm font-bold text-slate-700 mt-2">ពុំមានកាលវិភាគដែលត្រូវគ្នានឹងការស្វែងរកនេះទេ</p>
                        <p class="text-xs text-slate-500">សូមសាកល្បងផ្លាស់ប្តូរពាក្យគន្លឹះ ឬជ្រើសរើសតួនាទីផ្សេង</p>
                      </div>
                    </td>
                  </tr>
                  <tr
                    v-for="item in chronologicalSchedules"
                    v-else
                    :key="'list-' + item.id"
                    class="schedule-data-row"
                    :class="{ 'active-selected-row': selectedSchedule && selectedSchedule.id === item.id }"
                    @click="selectSchedule(item)"
                  >
                    <td class="td-time font-tabular">{{ item.timeDisplay || item.time }}</td>
                    <td class="td-officer font-moul">{{ item.person }}</td>
                    <td class="td-agenda">
                      <div class="agenda-subject-title">{{ item.title }}</div>
                      <div class="agenda-subject-desc">{{ item.desc }}</div>
                    </td>
                    <td class="td-location">{{ item.location }}</td>
                    <td class="td-status text-center">
                      <span class="status-chip" :class="getStatusBadgeClass(item.statusType)">
                        <span class="dot-indicator"></span>
                        <span>{{ item.status }}</span>
                      </span>
                    </td>
                    <td class="td-action text-right">
                      <button class="btn-inspect-details" @click.stop="inspectSchedule(item)">
                        មើលលម្អិត
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Mobile Cards Stream for List View -->
            <div class="mobile-cards-stream xs-only">
              <div v-if="chronologicalSchedules.length === 0" class="empty-timeline-box text-center py-8">
                <span class="material-symbols-outlined text-4xl text-slate-400">search_off</span>
                <p class="text-sm font-bold text-slate-700 mt-2">ពុំមានកាលវិភាគដែលត្រូវគ្នានឹងការស្វែងរកនេះទេ</p>
                <p class="text-xs text-slate-500">សូមសាកល្បងផ្លាស់ប្តូរពាក្យគន្លឹះ ឬជ្រើសរើសតួនាទីផ្សេង</p>
              </div>
              <div
                v-for="item in chronologicalSchedules"
                v-else
                :key="'mob-list-' + item.id"
                class="mobile-schedule-card"
                :class="{ 'active-mobile-card': selectedSchedule && selectedSchedule.id === item.id }"
                @click="inspectSchedule(item)"
              >
                <div class="mob-card-top-row">
                  <span class="mob-time-badge font-tabular">
                    <span class="material-symbols-outlined text-xs mr-1 text-blue-900">schedule</span>
                    {{ item.timeDisplay || item.time }}
                  </span>
                  <span class="status-chip" :class="getStatusBadgeClass(item.statusType)">
                    <span class="dot-indicator"></span>
                    <span>{{ item.status }}</span>
                  </span>
                </div>

                <div class="mob-card-officer-row">
                  <span class="mob-officer-name font-moul">{{ item.person }}</span>
                  <span class="mob-role-tag">{{ item.position }}</span>
                </div>

                <div class="mob-card-title">{{ item.title }}</div>
                <div v-if="item.desc" class="mob-card-desc">{{ item.desc }}</div>

                <div class="mob-card-footer">
                  <div class="mob-card-loc">
                    <span class="material-symbols-outlined text-xs mr-1 text-blue-800">pin_drop</span>
                    <span>{{ item.location }}</span>
                  </div>
                  <button class="btn-inspect-details" @click.stop="inspectSchedule(item)">
                    មើលលម្អិត
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 5. INTERACTIVE DETAIL DRAWER / ACTIVE DOSSIER BRIEFING CARD (SERC BRANDED) -->
        <aside class="schedule-column-right hidden-mobile">
          <div v-if="selectedSchedule" class="serc-dossier-card">
            <!-- Header -->
            <div class="dossier-header-bar">
              <div class="dossier-id-wrapper">
                <span class="dossier-pill-label">
                  <span class="amber-dot"></span>
                  <span>ព័ត៌មានលម្អិតកាលវិភាគ</span>
                </span>
                <span class="dossier-serial-code font-tabular">{{ selectedSchedule.id }}</span>
              </div>
              <div class="protocol-badge-verified">
                <span class="material-symbols-outlined text-base">verified</span>
                <span>ពិធីការ ន.ម.ក.</span>
              </div>
            </div>

            <!-- Schedule Title & Type -->
            <div class="dossier-topic-section">
              <div class="badges-row-flex">
                <span class="role-tag-pill">{{ selectedSchedule.position }}</span>
                <span class="event-tag-pill">{{ selectedSchedule.type }}</span>
              </div>
              <h3 class="dossier-heading-text font-headline font-bold">
                {{ selectedSchedule.title }}
              </h3>
            </div>

            <!-- Officer Person Card with Portrait -->
            <div class="officer-card-banner">
              <div class="officer-photo-flex">
                <div class="photo-ring-wrapper">
                  <img
                    :src="selectedSchedule.avatar || defaultAvatar"
                    alt="ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាលទទួលបន្ទុកជាអគ្គនាយក"
                    class="officer-portrait"
                  />
                  <span class="online-status-dot"></span>
                </div>
                <div class="officer-meta-titles">
                  <span class="officer-name-khmer font-moul">{{ selectedSchedule.person }}</span>
                  <span class="officer-role-khmer">{{ selectedSchedule.role }}</span>
                </div>
              </div>
              <div class="officer-status-badge-wrap">
                <span class="status-chip" :class="getStatusBadgeClass(selectedSchedule.statusType)">
                  <span class="dot-indicator"></span>
                  <span>{{ selectedSchedule.status }}</span>
                </span>
              </div>
            </div>

            <!-- Metadata Grid: Date, Time, Location -->
            <div class="dossier-meta-stack">
              <div class="meta-item-box">
                <span class="material-symbols-outlined text-blue-800 text-base">calendar_today</span>
                <div>
                  <span class="meta-key-title">កាលបរិច្ឆេទ:</span>
                  <span class="meta-val-content font-medium">{{ formatScheduleDate(selectedSchedule.date) }}</span>
                </div>
              </div>

              <div class="meta-item-box">
                <span class="material-symbols-outlined text-blue-800 text-base">schedule</span>
                <div>
                  <span class="meta-key-title">ពេលវេលា:</span>
                  <span class="meta-val-content font-medium font-tabular">{{ selectedSchedule.time }}</span>
                </div>
              </div>

              <div class="meta-item-box">
                <span class="material-symbols-outlined text-blue-800 text-base">pin_drop</span>
                <div>
                  <span class="meta-key-title">ទីតាំង:</span>
                  <span class="meta-val-content font-medium">{{ selectedSchedule.location }}</span>
                </div>
              </div>
            </div>

            <!-- Description -->
            <div class="dossier-desc-section">
              <span class="section-title-label font-bold">សេចក្តីពិពណ៌នា និងវិសាលភាព</span>
              <p class="desc-content-paragraph">{{ selectedSchedule.desc }}</p>
            </div>

            <!-- Cleared Attendees List -->
            <div class="dossier-attendees-section">
              <span class="section-title-label font-bold">សមាសភាពចូលរួមផ្លូវការ</span>
              <div class="attendees-tags-flex">
                <span
                  v-for="(attendee, idx) in selectedSchedule.attendees"
                  :key="idx"
                  class="attendee-chip-badge"
                >
                  {{ attendee }}
                </span>
              </div>
            </div>

            <!-- Action Buttons (Edit / Print) -->
            <div class="dossier-buttons-row">
              <button class="btn-edit-schedule" @click="openEditDialog">
                កែសម្រួលកាលវិភាគ
              </button>
              <button class="btn-print-protocol" @click="triggerPrintProtocol">
                <span class="material-symbols-outlined text-sm text-amber-400">print</span>
                <span>បោះពុម្ពពិធីការ</span>
              </button>
            </div>
          </div>

          <!-- Empty State when nothing selected -->
          <div v-else class="empty-dossier-placeholder">
            <span class="material-symbols-outlined text-5xl text-slate-300">event_note</span>
            <p class="text-sm font-bold text-slate-600 mt-2">សូមជ្រើសរើសកាលវិភាគដើម្បីមើលលម្អិត</p>
            <p class="text-xs text-slate-400">ចុចលើជួរដេកណាមួយដើម្បីពិនិត្យលើពិធីការ និងព័ត៌មានកិច្ចប្រជុំ</p>
          </div>
        </aside>
      </div>
    </main>

    <!-- FOOTER -->
    <footer class="official-footer">
      <div class="footer-container">
        <div class="footer-left-brand">
          <img :src="logoUrl" alt="និយ័តករមូលបត្រកម្ពុជា" class="footer-mini-seal" />
          <span class="footer-brand-copy font-medium">
            © ២០២៦ និយ័តករមូលបត្រកម្ពុជា (ន.ម.ក.) - ការិយាល័យអគ្គនាយក • រក្សាសិទ្ធិគ្រប់យ៉ាង
          </span>
        </div>
        <div class="footer-right-links">
          <span class="footer-clearance-level">
            <span class="green-live-dot"></span> កម្រិតសុវត្ថិភាពពិធីការ លេខ១
          </span>
          <a href="#" class="footer-text-link" @click.prevent="showSecurityDirectives = true">បទប្បញ្ញត្តិ និងសេចក្តីណែនាំ</a>
          <a href="#" class="footer-text-link" @click.prevent="showComplianceGuide = true">សៀវភៅណែនាំស្តីពីអនុលោមភាព</a>
        </div>
      </div>
    </footer>

    <!-- MOBILE ACTIVE DOSSIER DIALOG (FOR MOBILE PHONES & TABLETS) -->
    <v-dialog v-model="mobileDossierOpen" max-width="520px">
      <div v-if="selectedSchedule" class="serc-dossier-card mobile-dialog-dossier">
        <!-- Header -->
        <div class="dossier-header-bar">
          <div class="dossier-id-wrapper">
            <span class="dossier-pill-label">
              <span class="amber-dot"></span>
              <span>ព័ត៌មានលម្អិតកាលវិភាគ</span>
            </span>
            <span class="dossier-serial-code font-tabular">{{ selectedSchedule.id }}</span>
          </div>
          <button class="dialog-close-btn" @click="mobileDossierOpen = false">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <!-- Schedule Title & Type -->
        <div class="dossier-topic-section">
          <div class="badges-row-flex">
            <span class="role-tag-pill">{{ selectedSchedule.position }}</span>
            <span class="event-tag-pill">{{ selectedSchedule.type }}</span>
          </div>
          <h3 class="dossier-heading-text font-headline font-bold">
            {{ selectedSchedule.title }}
          </h3>
        </div>

        <!-- Officer Person Card with Portrait -->
        <div class="officer-card-banner">
          <div class="officer-photo-flex">
            <div class="photo-ring-wrapper">
              <img
                :src="selectedSchedule.avatar || defaultAvatar"
                alt="ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាលទទួលបន្ទុកជាអគ្គនាយក"
                class="officer-portrait"
              />
              <span class="online-status-dot"></span>
            </div>
            <div class="officer-meta-titles">
              <span class="officer-name-khmer font-moul">{{ selectedSchedule.person }}</span>
              <span class="officer-role-khmer">{{ selectedSchedule.role }}</span>
            </div>
          </div>
          <div class="officer-status-badge-wrap">
            <span class="status-chip" :class="getStatusBadgeClass(selectedSchedule.statusType)">
              <span class="dot-indicator"></span>
              <span>{{ selectedSchedule.status }}</span>
            </span>
          </div>
        </div>

        <!-- Metadata Grid: Date, Time, Location -->
        <div class="dossier-meta-stack">
          <div class="meta-item-box">
            <span class="material-symbols-outlined text-blue-800 text-base">calendar_today</span>
            <div>
              <span class="meta-key-title">កាលបរិច្ឆេទ:</span>
              <span class="meta-val-content font-medium">{{ formatScheduleDate(selectedSchedule.date) }}</span>
            </div>
          </div>

          <div class="meta-item-box">
            <span class="material-symbols-outlined text-blue-800 text-base">schedule</span>
            <div>
              <span class="meta-key-title">ពេលវេលា:</span>
              <span class="meta-val-content font-medium font-tabular">{{ selectedSchedule.time }}</span>
            </div>
          </div>

          <div class="meta-item-box">
            <span class="material-symbols-outlined text-blue-800 text-base">pin_drop</span>
            <div>
              <span class="meta-key-title">ទីតាំង:</span>
              <span class="meta-val-content font-medium">{{ selectedSchedule.location }}</span>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="dossier-desc-section">
          <span class="section-title-label font-bold">សេចក្តីពិពណ៌នា និងវិសាលភាព</span>
          <p class="desc-content-paragraph">{{ selectedSchedule.desc }}</p>
        </div>

        <!-- Cleared Attendees List -->
        <div class="dossier-attendees-section">
          <span class="section-title-label font-bold">សមាសភាពចូលរួមផ្លូវការ</span>
          <div class="attendees-tags-flex">
            <span
              v-for="(attendee, idx) in selectedSchedule.attendees"
              :key="idx"
              class="attendee-chip-badge"
            >
              {{ attendee }}
            </span>
          </div>
        </div>

        <!-- Action Buttons (Edit / Print) -->
        <div class="dossier-buttons-row">
          <button class="btn-edit-schedule" @click="openEditDialogFromMobile">
            កែសម្រួលកាលវិភាគ
          </button>
          <button class="btn-print-protocol" @click="triggerPrintProtocolFromMobile">
            <span class="material-symbols-outlined text-sm text-amber-400">print</span>
            <span>បោះពុម្ពពិធីការ</span>
          </button>
        </div>
      </div>
    </v-dialog>

    <!-- EDIT SCHEDULE DIALOG -->
    <v-dialog v-model="editDialogOpen" max-width="620px">
      <div v-if="editForm" class="dialog-rounded-card">
        <div class="dialog-top-title">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-blue-900">edit_calendar</span>
            <span class="font-headline font-bold text-base text-blue-950">កែសម្រួលកាលវិភាគពិធីការ</span>
          </div>
          <button class="dialog-close-btn" @click="editDialogOpen = false">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <div class="dialog-content-body">
          <div class="dialog-fields-stack">
            <div>
              <label class="input-field-label">កម្មវិធី / ខ្លឹមសារកិច្ចប្រជុំ</label>
              <input v-model="editForm.title" type="text" class="text-input-control" />
            </div>

            <div class="form-row-2col">
              <div>
                <label class="input-field-label">ថ្នាក់ដឹកនាំ</label>
                <input v-model="editForm.person" type="text" class="text-input-control" />
              </div>
              <div>
                <label class="input-field-label">ស្ថានភាព</label>
                <select v-model="editForm.status" class="text-input-control" @change="onEditStatusChange">
                  <option value="បានបញ្ជាក់">បានបញ្ជាក់ (Confirmed)</option>
                  <option value="រង់ចាំអនុម័ត">រង់ចាំអនុម័ត (Pending)</option>
                  <option value="ប្រជុំរួច">ប្រជុំរួច (Completed)</option>
                  <option value="លើកពេល">លើកពេល (Postponed)</option>
                </select>
              </div>
            </div>

            <div class="form-row-2col">
              <div>
                <label class="input-field-label">ពេលវេលា</label>
                <input v-model="editForm.time" type="text" class="text-input-control" />
              </div>
              <div>
                <label class="input-field-label">ទីតាំង / បន្ទប់ប្រជុំ</label>
                <input v-model="editForm.location" type="text" class="text-input-control" />
              </div>
            </div>

            <div>
              <label class="input-field-label">សេចក្តីពិពណ៌នា និងវិសាលភាព</label>
              <textarea v-model="editForm.desc" rows="3" class="text-input-control" />
            </div>
          </div>
        </div>

        <div class="dialog-bottom-actions">
          <button class="btn-dialog-cancel" @click="editDialogOpen = false">បោះបង់</button>
          <button class="btn-dialog-submit" @click="saveScheduleChanges">រក្សាទុកការផ្លាស់ប្តូរ</button>
        </div>
      </div>
    </v-dialog>

    <!-- ADD NEW SCHEDULE DIALOG -->
    <v-dialog v-model="addDialogOpen" max-width="620px">
      <div class="dialog-rounded-card">
        <div class="dialog-top-title">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-blue-900">add_circle</span>
            <span class="font-headline font-bold text-base text-blue-950">បន្ថែមកម្មវិធី / ពិធីការថ្មី</span>
          </div>
          <button class="dialog-close-btn" @click="addDialogOpen = false">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <div class="dialog-content-body">
          <div class="dialog-fields-stack">
            <div>
              <label class="input-field-label">កម្មវិធី / ខ្លឹមសារកិច្ចប្រជុំ</label>
              <input v-model="newScheduleForm.title" type="text" placeholder="ឧ. កិច្ចប្រជុំពិនិត្យការងារ..." class="text-input-control" />
            </div>

            <div class="form-row-2col">
              <div>
                <label class="input-field-label">តួនាទី</label>
                <select v-model="newScheduleForm.groupKey" class="text-input-control" @change="onNewGroupChange">
                  <option value="dg">ឯ.ឧ អគ្គនាយក (DG)</option>
                  <option value="ddg">ឯ.ឧ អគ្គនាយករង (DDG)</option>
                  <option value="dir">ប្រធាននាយកដ្ឋាន (Director)</option>
                </select>
              </div>
              <div>
                <label class="input-field-label">ថ្នាក់ដឹកនាំ</label>
                <input v-model="newScheduleForm.person" type="text" class="text-input-control" />
              </div>
            </div>

            <div class="form-row-2col">
              <div>
                <label class="input-field-label">ពេលវេលា (ឧ. 09:00 – 10:30)</label>
                <input v-model="newScheduleForm.timeDisplay" type="text" class="text-input-control" />
              </div>
              <div>
                <label class="input-field-label">ទីតាំង</label>
                <input v-model="newScheduleForm.location" type="text" placeholder="ឧ. ការិយាល័យអគ្គនាយក" class="text-input-control" />
              </div>
            </div>

            <div>
              <label class="input-field-label">សេចក្តីពិពណ៌នា</label>
              <textarea v-model="newScheduleForm.desc" rows="2" class="text-input-control" />
            </div>
          </div>
        </div>

        <div class="dialog-bottom-actions">
          <button class="btn-dialog-cancel" @click="addDialogOpen = false">បោះបង់</button>
          <button class="btn-dialog-submit" @click="submitNewSchedule">រក្សាទុកកម្មវិធី</button>
        </div>
      </div>
    </v-dialog>

    <!-- PRINT PROTOCOL MODAL / READY VIEW -->
    <v-dialog v-model="printDialogVisible" max-width="720px">
      <div class="print-protocol-dialog">
        <div id="printProtocolSheet" class="official-print-document">
          <div class="print-header-layout">
            <img :src="logoUrl" alt="SERC Crest" class="print-official-seal" />
            <div class="print-titles-col">
              <h2 class="print-khmer-agency font-moul">និយ័តករមូលបត្រកម្ពុជា</h2>
              <h3 class="print-english-agency font-bold">SECURITIES AND EXCHANGE REGULATOR OF CAMBODIA</h3>
              <p class="print-cabinet-tag font-bold">ការិយាល័យអគ្គនាយក · លេខាធិការដ្ឋានខុទ្ទកាល័យ</p>
            </div>
          </div>

          <div class="print-royal-divider"></div>

          <div class="print-grid-summary">
            <div>
              <span class="print-label font-bold">លេខកូដពិធីការ:</span>
              <span class="print-value font-tabular font-bold text-blue-950">{{ selectedSchedule?.id }}</span>
            </div>
            <div>
              <span class="print-label font-bold">កម្រិតសុវត្ថិភាព:</span>
              <span class="print-value font-bold text-emerald-700">កម្រិតពិធីការផ្លូវការ លេខ១</span>
            </div>
            <div>
              <span class="print-label font-bold">កាលបរិច្ឆេទ:</span>
              <span class="print-value font-medium">{{ formatScheduleDate(selectedSchedule?.date) }}</span>
            </div>
            <div>
              <span class="print-label font-bold">ពេលវេលា:</span>
              <span class="print-value font-tabular font-medium">{{ selectedSchedule?.time }}</span>
            </div>
          </div>

          <div class="print-agenda-details">
            <h4 class="print-topic-title font-headline font-bold">{{ selectedSchedule?.title }}</h4>
            <div class="print-line-row">
              <strong>ថ្នាក់ដឹកនាំអធិបតី:</strong> {{ selectedSchedule?.person }} ({{ selectedSchedule?.role }})
            </div>
            <div class="print-line-row">
              <strong>ទីតាំងប្រជុំ:</strong> {{ selectedSchedule?.location }}
            </div>
            <div class="print-line-row">
              <strong>ស្ថានភាពពិធីការ:</strong> {{ selectedSchedule?.status }}
            </div>

            <div class="print-box-description">
              <strong>សេចក្តីពិពណ៌នា និងរបៀបវារៈ:</strong>
              <p class="mt-1 leading-relaxed">{{ selectedSchedule?.desc }}</p>
            </div>

            <div class="print-box-attendees">
              <strong>សមាសភាពចូលរួមផ្លូវការ:</strong>
              <ul class="print-attendees-ul">
                <li v-for="(att, i) in selectedSchedule?.attendees" :key="i">{{ att }}</li>
              </ul>
            </div>
          </div>

          <div class="print-signoff-row">
            <div class="print-seal-box">
              <div class="print-cert-title font-bold">ការបញ្ជាក់ពីលេខាធិការដ្ឋានខុទ្ទកាល័យ</div>
              <div class="print-signature-space"></div>
              <div class="print-date-stamp">កាលបរិច្ឆេទចេញ៖ {{ activeDateFormatted }}</div>
            </div>
          </div>
        </div>

        <div class="print-dialog-footer">
          <button class="btn-dialog-cancel" @click="printDialogVisible = false">បិទ</button>
          <button class="btn-dialog-submit flex items-center gap-1.5" @click="executeBrowserPrint">
            <span class="material-symbols-outlined text-sm text-amber-400">print</span>
            <span>បោះពុម្ពឯកសារ</span>
          </button>
        </div>
      </div>
    </v-dialog>

    <!-- PROTOCOL / COMPLIANCE INFO DIALOGS -->
    <v-dialog v-model="showSecurityDirectives" max-width="520px">
      <div class="p-5 dialog-rounded-card">
        <div class="dialog-top-title">
          <span class="font-headline font-bold text-base text-blue-950">បទប្បញ្ញត្តិ និងសេចក្តីណែនាំពិធីការ</span>
          <button class="dialog-close-btn" @click="showSecurityDirectives = false">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>
        <div class="p-4 text-xs text-slate-700 leading-relaxed font-khmer bg-white">
          រាល់កិច្ចប្រជុំ និងពិធីការរបស់ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាលទទួលបន្ទុកជាអគ្គនាយក និងថ្នាក់ដឹកនាំជាន់ខ្ពស់ ន.ម.ក. ត្រូវគោរពតាមបទដ្ឋានសុវត្ថិភាពព័ត៌មានវិទ្យា និងពិធីការកម្រិត១។
          ការកត់ត្រា និងវត្តមានគណៈប្រតិភូត្រូវឆ្លងកាត់ការបញ្ជាក់ជាមុនពីលេខាធិការដ្ឋានខុទ្ទកាល័យ។
        </div>
        <div class="dialog-bottom-actions">
          <button class="btn-dialog-submit" @click="showSecurityDirectives = false">យល់ព្រម</button>
        </div>
      </div>
    </v-dialog>

    <v-dialog v-model="showComplianceGuide" max-width="520px">
      <div class="p-5 dialog-rounded-card">
        <div class="dialog-top-title">
          <span class="font-headline font-bold text-base text-blue-950">សៀវភៅណែនាំស្តីពីអនុលោមភាព</span>
          <button class="dialog-close-btn" @click="showComplianceGuide = false">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>
        <div class="p-4 text-xs text-slate-700 leading-relaxed font-khmer bg-white">
          ទិន្នន័យកាលវិភាគថ្នាក់ដឹកនាំត្រូវបានធ្វើសមកាលកម្មតាមពេលវេលាជាក់ស្តែងពីប្រព័ន្ធច្រកចេញចូលទិន្នន័យកណ្តាលរបស់ ន.ម.ក.។
          ការកែសម្រួលបន្ទប់ប្រជុំ ពេលវេលា និងរបៀបវារៈ ត្រូវធ្វើឡើងយ៉ាងតិច ២ម៉ោង មុនពេលកម្មវិធីចាប់ផ្តើម។
        </div>
        <div class="dialog-bottom-actions">
          <button class="btn-dialog-submit" @click="showComplianceGuide = false">បិទ</button>
        </div>
      </div>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import logoUrl from '@/assets/logo.png'
import eventApi from '@/services/api'

// Default executive avatar (Self-contained SVG in SERC Royal Blue & Amber Gold)
const defaultAvatar = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><defs><linearGradient id="sercAvatarGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23172554"/><stop offset="100%" stop-color="%231e3a8a"/></linearGradient></defs><circle cx="40" cy="40" r="40" fill="url(%23sercAvatarGrad)"/><circle cx="40" cy="30" r="14" fill="%23f8fafc"/><path d="M18 68c0-12 10-20 22-20s22 8 22 20z" fill="%23f8fafc"/><polygon points="40,38 37,48 40,54 43,48" fill="%23f59e0b"/></svg>'

// Khmer digits lookup
const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']
const toKhmer = (num) => {
  if (num === null || num === undefined) return ''
  return String(num)
    .split('')
    .map(ch => {
      const parsed = parseInt(ch, 10)
      return isNaN(parsed) ? ch : khmerNumerals[parsed]
    })
    .join('')
}

const khmerMonths = [
  'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
]

const khmerDays = [
  'ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍'
]

// State
const searchQuery = ref('')
const selectedPosition = ref('all')
const currentView = ref('group') // 'group' | 'timeline' | 'list'

// Date Navigation
const baseDate = new Date(2026, 8, 10) // 10 Sep 2026
const currentDateOffset = ref(0)

const activeDateObj = computed(() => {
  const d = new Date(baseDate)
  d.setDate(d.getDate() + currentDateOffset.value)
  return d
})

const formatScheduleDate = (val) => {
  if (!val) return '-'
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    const [y, m, d] = val.split('-')
    return `${d}/${m}/${y}`
  }
  return val
}

const activeDateFormatted = computed(() => {
  const d = activeDateObj.value
  const day = d.getDate()
  const monthName = khmerMonths[d.getMonth()]
  const year = d.getFullYear()
  const dmy = `${String(day).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${year}`
  return `${toKhmer(day)} ${monthName} ${toKhmer(year)} (${dmy})`
})

const activeDayOfWeekKhmer = computed(() => {
  return khmerDays[activeDateObj.value.getDay()]
})

const changeDate = (delta) => {
  currentDateOffset.value += delta
}

const resetToToday = () => {
  currentDateOffset.value = 0
}

// Collapsed state for accordions
const collapsedGroups = ref({
  dg: false,
  ddg: false,
  dir: false,
  heads: false
})

const allGroupsCollapsed = computed(() => {
  return Object.values(collapsedGroups.value).every(val => val === true)
})

const toggleGroup = (key) => {
  collapsedGroups.value[key] = !collapsedGroups.value[key]
}

const toggleAllGroups = () => {
  const nextState = !allGroupsCollapsed.value
  Object.keys(collapsedGroups.value).forEach(k => {
    collapsedGroups.value[k] = nextState
  })
}

// Master Schedule Dataset
const schedulesData = ref([
  {
    id: 'SCH-2026-0910-01',
    groupKey: 'dg',
    position: 'ឯ.ឧ អគ្គនាយក',
    person: 'ឯ.ឧ ស៊ូ សុជាតិ',
    role: 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា',
    type: 'កិច្ចប្រជុំថ្នាក់ដឹកនាំ',
    title: 'កិច្ចប្រជុំថ្នាក់ដឹកនាំពេលព្រឹក និងការងារគណៈរដ្ឋមន្ត្រី',
    time: '០៨:៣០ – ១០:០០ (៩០ នាទី)',
    timeDisplay: '08:30 – 10:00',
    startTimeNum: 8.5,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'ការិយាល័យអគ្គនាយក (បន្ទប់ប្រជុំជាន់ទី៥)',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed',
    desc: 'កិច្ចប្រជុំសម្របសម្រួលការងារថ្នាក់ដឹកនាំប្រចាំខែ ដើម្បីពិនិត្យលើវឌ្ឍនភាពការងារយុទ្ធសាស្ត្រត្រីមាសទី៣ ការអនុវត្តថវិកា និងការរៀបចំរបាយការណ៍ជូនថ្នាក់ដឹកនាំក្រសួង។',
    attendees: ['ឯ.ឧ អគ្គនាយក','ប្រធាននាយកដ្ឋានពាក់ព័ន្ធ'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-02',
    groupKey: 'dg',
    position: 'ឯ.ឧ អគ្គនាយក',
    person: 'ឯ.ឧ ស៊ូ សុជាតិ',
    role: 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា',
    type: 'គណៈប្រតិភូទ្វេភាគី',
    title: 'ជំនួបពិភាក្សាការងារជាមួយគណៈប្រតិភូពាណិជ្ជកម្មជប៉ុន',
    time: '១០:០០ – ១១:៣០ (៩០ នាទី)',
    timeDisplay: '10:00 – 11:30',
    startTimeNum: 10.0,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'បន្ទប់ប្រជុំជាន់ទី៥ (Boardroom L5)',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed',
    desc: 'កិច្ចសន្ទនាទ្វេភាគីកម្រិតខ្ពស់ស្តីពីស្តង់ដារវិនិយោគហេដ្ឋារចនាសម្ព័ន្ធក្នុងតំបន់ និងពិធីការសហប្រតិបត្តិការពាណិជ្ជកម្មមូលបត្រទ្វេភាគី។',
    attendees: ['ឯ.ឧ ស៊ូ សុជាតិ (អគ្គនាយក)', 'គណៈប្រតិភូបរទេស ១៤ រូប'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-03',
    groupKey: 'dg',
    position: 'ឯ.ឧ អគ្គនាយក',
    person: 'ឯ.ឧ ស៊ូ សុជាតិ',
    role: 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា',
    type: 'ពិធីផ្លូវការ',
    title: 'ពិធីផ្លូវការសម្ពោធក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុ',
    time: '១៤:០០ – ១៦:០០ (១២០ នាទី)',
    timeDisplay: '14:00 – 16:00',
    startTimeNum: 14.0,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'សាលមហោស្រព ក្រសួងសេដ្ឋកិច្ចនិងហិរញ្ញវត្ថុ',
    status: 'រង់ចាំអនុម័ត',
    statusType: 'pending',
    desc: 'ពិធីសម្ពោធជាផ្លូវការ និងការបើកពិធីការរដ្ឋនៃមជ្ឈមណ្ឌលហិរញ្ញវត្ថុសាធារណៈថ្មី ក្រោមអធិបតីភាពដ៏ខ្ពង់ខ្ពស់របស់ថ្នាក់ដឹកនាំរាជរដ្ឋាភិបាល។',
    attendees: ['រដ្ឋមន្ត្រីអធិបតី', 'ឯ.ឧ ស៊ូ សុជាតិ (អគ្គនាយក)', 'ថ្នាក់ដឹកនាំខុទ្ទកាល័យ', 'អង្គទូតនានា'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-04',
    groupKey: 'ddg',
    position: 'អគ្គនាយករង',
    person: 'លោកជំទាវ សុខ សុគន្ធជីវី',
    role: 'អគ្គនាយករង',
    type: 'កិច្ចប្រជុំគ្រប់គ្រង',
    title: 'កិច្ចប្រជុំគ្រប់គ្រង និងសម្របសម្រួលអន្តរនាយកដ្ឋាន',
    time: '០៩:០០ – ១០:៣០ (៩០ នាទី)',
    timeDisplay: '09:00 – 10:30',
    startTimeNum: 9.0,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'សាលប្រជុំ A',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed',
    desc: 'ការតាមដានប្រតិបត្តិការប្រចាំត្រីមាស ការវាយតម្លៃលើលទ្ធផលសូចនាករគន្លឹះ (KPI) និងការត្រួតពិនិត្យការអនុលោមតាមប្រព័ន្ធបច្ចេកវិទ្យាព័ត៌មាន។',
    attendees: ['ប្រធាននាយកដ្ឋាននានា', 'អ្នកវិភាគប្រតិបត្តិការ'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-05',
    groupKey: 'ddg',
    position: 'អគ្គនាយករង',
    person: 'ឯ.ឧ លេខា វិចិត្រ',
    role: 'អគ្គនាយករង',
    type: 'ការត្រួតពិនិត្យគម្រោង',
    title: 'ការត្រួតពិនិត្យវឌ្ឍនភាពគម្រោង និងថវិកាប្រចាំត្រីមាស',
    time: '១៣:៣០ – ១៥:០០ (៩០ នាទី)',
    timeDisplay: '13:30 – 15:00',
    startTimeNum: 13.5,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'ការិយាល័យ / បន្ទប់ ៤០២',
    status: 'រង់ចាំអនុម័ត',
    statusType: 'pending',
    desc: 'ការត្រួតពិនិត្យសវនកម្មថវិកាត្រីមាស កិច្ចសន្យាផ្គត់ផ្គង់ប្រព័ន្ធបច្ចេកវិទ្យា និងការវាយតម្លៃតម្លាភាពនៃលទ្ធកម្មសាធារណៈ។',
    attendees: ['លោកស្រី ម៉េង សោម៉ាលី'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-06',
    groupKey: 'dir',
    position: 'ប្រធាននាយកដ្ឋាន',
    person: 'លោក ឃុន គីមលៀង',
    role: 'ប្រធាននាយកដ្ឋានត្រួតពិនិត្យអន្តរការីមូលបត្រ',
    type: 'កិច្ចប្រជុំនាយកដ្ឋាន',
    title: 'កិច្ចប្រជុំតាក់តែងគោលនយោបាយ និងបទប្បញ្ញត្តិមូលបត្រជាតិ',
    time: '០៩:៣០ – ១១:០០ (៩០ នាទី)',
    timeDisplay: '09:30 – 11:00',
    startTimeNum: 9.5,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'បន្ទប់ ៣០២',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed',
    desc: 'ការពិនិត្យសេចក្តីព្រាងគោលនយោបាយជាតិ ការប្រមូលធាតុចូលពីសាធារណជន និងអនុសាសន៍ស្តីពីការធ្វើសុខដុមនីយកម្មគតិយុត្តិ។',
    attendees: ['លោក ចាន់ រិទ្ធី', 'ទីប្រឹក្សាច្បាប់ជាន់ខ្ពស់', 'មន្ត្រីគោលនយោបាយ ៤ រូប'],
    avatar: defaultAvatar
  },
  {
    id: 'SCH-2026-0910-07',
    groupKey: 'dir',
    position: 'ប្រធាននាយកដ្ឋាន',
    person: 'លោក ហួ វាសនា',
    role: 'ប្រធាននាយកដ្ឋានរដ្ឋបាល និងហិរញ្ញវត្ថុ',
    type: 'បទបង្ហាញ',
    title: 'បទបង្ហាញស្តីពីលេខាធិការដ្ឋានអាស៊ានថ្នាក់តំបន់',
    time: '១៥:០០ – ១៦:៣០ (៩០ នាទី)',
    timeDisplay: '15:00 – 16:30',
    startTimeNum: 15.0,
    date: 'ថ្ងៃព្រហស្បតិ៍ ទី១០ ខែកញ្ញា ឆ្នាំ២០២៦',
    location: 'ប្រព័ន្ធអនឡាញ / បន្ទប់ ៣០៥',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed',
    desc: 'កិច្ចប្រជុំសម្របសម្រួលថ្នាក់តំបន់ជាមួយដៃគូអាស៊ានពាក់ព័ន្ធនឹងស្តង់ដារ និងពិធីការប្រកាសពាណិជ្ជកម្មឆ្លងដែន។',
    attendees: ['លោកស្រី តេង ដានី', 'មន្ត្រីលេខាធិការដ្ឋានអាស៊ាន', 'មន្ត្រីទំនាក់ទំនងអគ្គនាយក'],
    avatar: defaultAvatar
  }
])

// Currently selected schedule for Dossier
const selectedSchedule = ref(schedulesData.value[0])
const mobileDossierOpen = ref(false)

const selectSchedule = (item) => {
  selectedSchedule.value = item
  if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
    mobileDossierOpen.value = true
  }
}

const inspectSchedule = (item) => {
  selectedSchedule.value = item
  if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
    mobileDossierOpen.value = true
  }
}

const openEditDialogFromMobile = () => {
  mobileDossierOpen.value = false
  openEditDialog()
}

const triggerPrintProtocolFromMobile = () => {
  mobileDossierOpen.value = false
  triggerPrintProtocol()
}

// Notifications
const notifications = ref([
  { id: 1, title: 'ឯកសាររបៀបវារៈត្រូវបានផ្ទុកឡើងសម្រាប់ ឯ.ឧ អគ្គនាយក', time: '១០ នាទីមុន', type: 'info', icon: 'description' },
  { id: 2, title: 'ពិធីការទទួលគណៈប្រតិភូជប៉ុនត្រូវបានអនុម័តរួចរាល់', time: '២៥ នាទីមុន', type: 'info', icon: 'verified' },
  { id: 3, title: 'ទីតាំងពិធីផ្លូវការត្រូវបានប្តូរទៅសាលមហោស្រព', time: '១ ម៉ោងមុន', type: 'urgent', icon: 'notification_important' }
])

// Filtering & Search
const filteredSchedulesList = computed(() => {
  let list = schedulesData.value

  if (selectedPosition.value !== 'all') {
    list = list.filter(item => item.groupKey === selectedPosition.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(item => {
      return (
        item.title.toLowerCase().includes(q) ||
        item.person.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      )
    })
  }

  return list
})

// Chronological sort
const chronologicalSchedules = computed(() => {
  return [...filteredSchedulesList.value].sort((a, b) => a.startTimeNum - b.startTimeNum)
})

// Grouped data structure
const filteredGroupList = computed(() => {
  const groups = [
    {
      key: 'dg',
      title: 'ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាលទទួលបន្ទុកជាអគ្គនាយក',
      agencyTag: '',
      subtitle: '(ឯ.ឧ ស៊ូ សុជាតិ)',
      headerClass: 'header-bg-dg'
    },
    {
      key: 'ddg',
      title: 'អគ្គនាយករង',
      agencyTag: '',
      subtitle: '',
      headerClass: 'header-bg-ddg'
    },
    {
      key: 'dir',
      title: 'ប្រធាននាយកដ្ឋាន',
      agencyTag: '',
      subtitle: '',
      headerClass: 'header-bg-dir'
    }
  ]

  return groups
    .map(g => {
      const items = filteredSchedulesList.value.filter(s => s.groupKey === g.key)
      return { ...g, items }
    })
    .filter(g => {
      if (selectedPosition.value !== 'all' && selectedPosition.value !== g.key) {
        return false
      }
      return g.items.length > 0
    })
})

// KPI Metrics Counts
const meetingCount = computed(() => {
  return schedulesData.value.filter(s => s.type.includes('កិច្ចប្រជុំ') || s.type.includes('ប្រតិភូ')).length
})

const eventCount = computed(() => {
  return schedulesData.value.filter(s => s.type.includes('ពិធី') || s.type.includes('បទបង្ហាញ')).length
})

const otherCount = computed(() => {
  return schedulesData.value.filter(s => s.type.includes('ត្រួតពិនិត្យ') || s.type.includes('បេសកកម្ម')).length
})

// Status Badge class helper
const getStatusBadgeClass = (statusType) => {
  if (statusType === 'confirmed') return 'badge-confirmed'
  if (statusType === 'pending') return 'badge-pending'
  if (statusType === 'completed') return 'badge-completed'
  if (statusType === 'postponed') return 'badge-postponed'
  return 'badge-confirmed'
}

// Edit schedule dialog logic
const editDialogOpen = ref(false)
const editForm = ref(null)

const openEditDialog = () => {
  if (!selectedSchedule.value) return
  editForm.value = JSON.parse(JSON.stringify(selectedSchedule.value))
  editDialogOpen.value = true
}

const onEditStatusChange = () => {
  if (!editForm.value) return
  const st = editForm.value.status
  if (st === 'បានបញ្ជាក់') editForm.value.statusType = 'confirmed'
  else if (st === 'រង់ចាំអនុម័ត') editForm.value.statusType = 'pending'
  else if (st === 'ប្រជុំរួច') editForm.value.statusType = 'completed'
  else if (st === 'លើកពេល') editForm.value.statusType = 'postponed'
}

const saveScheduleChanges = () => {
  if (!editForm.value) return
  const idx = schedulesData.value.findIndex(s => s.id === editForm.value.id)
  if (idx !== -1) {
    schedulesData.value[idx] = { ...editForm.value }
    selectedSchedule.value = schedulesData.value[idx]
  }
  editDialogOpen.value = false
}

// Add New Schedule Dialog
const addDialogOpen = ref(false)
const newScheduleForm = ref({
  groupKey: 'dg',
  position: 'ឯ.ឧ អគ្គនាយក',
  person: 'ឯ.ឧ ស៊ូ សុជាតិ',
  role: 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា',
  type: 'កិច្ចប្រជុំថ្នាក់ដឹកនាំ',
  title: '',
  timeDisplay: '08:30 – 10:00',
  location: '',
  desc: '',
  status: 'បានបញ្ជាក់',
  statusType: 'confirmed'
})

const openAddDialog = () => {
  newScheduleForm.value = {
    groupKey: 'dg',
    position: 'ឯ.ឧ អគ្គនាយក',
    person: 'ឯ.ឧ ស៊ូ សុជាតិ',
    role: 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា',
    type: 'កិច្ចប្រជុំថ្នាក់ដឹកនាំ',
    title: '',
    timeDisplay: '08:30 – 10:00',
    location: '',
    desc: '',
    status: 'បានបញ្ជាក់',
    statusType: 'confirmed'
  }
  addDialogOpen.value = true
}

const onNewGroupChange = () => {
  const g = newScheduleForm.value.groupKey
  if (g === 'dg') {
    newScheduleForm.value.position = 'ឯ.ឧ អគ្គនាយក'
    newScheduleForm.value.person = 'ឯ.ឧ ស៊ូ សុជាតិ'
    newScheduleForm.value.role = 'អគ្គនាយកនៃនិយ័តករមូលបត្រកម្ពុជា'
  } else if (g === 'ddg') {
    newScheduleForm.value.position = 'អគ្គនាយករង'
    newScheduleForm.value.person = 'ឯ.ឧ កែវ វណ្ណាក់'
    newScheduleForm.value.role = 'អគ្គនាយករង (ទទួលបន្ទុកប្រតិបត្តិការ)'
  } else if (g === 'dir') {
    newScheduleForm.value.position = 'ប្រធាននាយកដ្ឋាន'
    newScheduleForm.value.person = 'លោក ចាន់ រិទ្ធី'
    newScheduleForm.value.role = 'ប្រធាននាយកដ្ឋានគោលនយោបាយ'
  }
}

const submitNewSchedule = () => {
  if (!newScheduleForm.value.title) return
  const idNum = schedulesData.value.length + 1
  const id = `SCH-2026-0910-${String(idNum).padStart(2, '0')}`
  const newItem = {
    id,
    ...newScheduleForm.value,
    time: `${newScheduleForm.value.timeDisplay} (៦០ នាទី)`,
    startTimeNum: 8.5,
    date: activeDateFormatted.value,
    attendees: [newScheduleForm.value.person, 'មន្ត្រីខុទ្ទកាល័យ'],
    avatar: defaultAvatar
  }
  schedulesData.value.push(newItem)
  selectedSchedule.value = newItem
  addDialogOpen.value = false
}

// Print Protocol Sheet
const printDialogVisible = ref(false)
const showSecurityDirectives = ref(false)
const showComplianceGuide = ref(false)

const triggerPrintProtocol = () => {
  printDialogVisible.value = true
}

const executeBrowserPrint = () => {
  window.print()
}

const loadLiveLeadershipSchedule = async () => {
  try {
    const res = await eventApi.getLeadershipSchedule()
    const liveEvents = res.data || []
    if (liveEvents.length > 0) {
      const mapped = liveEvents.map((item) => {
        const start = item.start_at ? new Date(item.start_at) : new Date()
        const end = item.end_at ? new Date(item.end_at) : new Date()
        const startHours = start.getHours()
        const startMinutes = start.getMinutes()
        const endHours = end.getHours()
        const endMinutes = end.getMinutes()
        const startStr = `${String(startHours).padStart(2, '0')}:${String(startMinutes).padStart(2, '0')}`
        const endStr = `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`
        const diffMinutes = Math.max(15, Math.round((end - start) / 60000))

        const posId = item.official?.position_id
        let groupKey = 'dir'
        let position = item.official?.position_name || 'ប្រធាននាយកដ្ឋាន'
        if (posId === 3 || (!posId && item.leader_by && item.leader_by.includes('ស៊ូ សុជាតិ'))) {
          groupKey = 'dg'
          position = 'ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាលទទួលបន្ទុកជាអគ្គនាយក'
        } else if (posId === 4) {
          groupKey = 'ddg'
          position = 'អគ្គនាយករង'
        }

        const personName = item.official?.full_name_kh || item.official?.name || item.leader_by || 'ថ្នាក់ដឹកនាំ'
        const attendees = (item.participants || []).map(p => p.display_name || p.name || '')
        if (attendees.length === 0) attendees.push(personName)

        return {
          id: item.event_code || `SCH-LIVE-${item.id}`,
          groupKey,
          position,
          person: personName,
          role: item.official?.department_name || item.department?.name || position,
          type: item.event_type?.name || 'កិច្ចប្រជុំការងារ',
          title: item.title,
          time: `${startStr} – ${endStr} (${toKhmer(diffMinutes)} នាទី)`,
          timeDisplay: `${startStr} – ${endStr}`,
          startTimeNum: startHours + startMinutes / 60,
          date: item.schedule_date || activeDateFormatted.value,
          location: item.location?.name || item.room || 'ការិយាល័យ ន.ម.ក.',
          status: item.status === 'confirmed' ? 'បានបញ្ជាក់' : (item.status === 'approved' ? 'បានអនុម័ត' : 'កំពុងរង់ចាំ'),
          statusType: item.status === 'confirmed' || item.status === 'approved' ? 'confirmed' : 'pending',
          desc: item.description || 'កិច្ចប្រជុំ និងការងារថ្នាក់ដឹកនាំ ន.ម.ក.',
          attendees,
          avatar: defaultAvatar,
          isLive: true,
          isPersonal: item.is_personal,
        }
      })
      schedulesData.value = mapped
      if (mapped.length > 0) {
        selectedSchedule.value = mapped[0]
      }
    }
  } catch (err) {
    console.warn('Could not load live leadership schedule:', err)
  }
}

onMounted(() => {
  if (schedulesData.value.length > 0) {
    selectedSchedule.value = schedulesData.value[0]
  }
  loadLiveLeadershipSchedule()
})
</script>

<style scoped>
/* Base Page Container */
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

/* Ensure all buttons, inputs, tables, cards, dialogs inherit and use Khmer OS Siemreap */
.serc-top-management-page,
.serc-top-management-page button,
.serc-top-management-page input,
.serc-top-management-page select,
.serc-top-management-page textarea,
.dialog-rounded-card,
.dialog-rounded-card button,
.dialog-rounded-card input,
.dialog-rounded-card select,
.dialog-rounded-card textarea,
.notification-popover,
.admin-dropdown-menu,
.print-protocol-dialog,
.official-print-document {
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', sans-serif !important;
}

/* 1. TOP HEADER */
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
  height: 80px;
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
  width: 48px;
  height: 48px;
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
  font-size: 0.78rem;
  font-weight: 700;
  color: #1e3a8a !important;
  letter-spacing: 0.02em;
  line-height: 1.25;
  margin: 0.15rem 0 0;
}

.subtitle-text {
  font-size: 0.72rem;
  font-weight: 500;
  color: #64748b !important;
  margin: 0.15rem 0 0;
}

.header-actions-block {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

/* Search bar */
.header-search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  color: #94a3b8;
  font-size: 1.15rem;
  pointer-events: none;
}

.header-search-input {
  width: 270px;
  padding: 0.45rem 2rem 0.45rem 2.25rem;
  font-size: 0.78rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #0f172a !important;
  outline: none;
  font-family: inherit;
  transition: all 0.2s ease;
}

.header-search-input:focus {
  border-color: #1e3a8a;
  background-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(30, 58, 138, 0.12);
}

.clear-btn {
  position: absolute;
  right: 0.5rem;
  color: #94a3b8;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
}

/* Add schedule button */
.add-schedule-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(30, 58, 138, 0.25);
  transition: background-color 0.15s ease;
}

.add-schedule-btn:hover {
  background-color: #172554 !important;
}

/* Notification Bell */
.notif-btn {
  position: relative;
  padding: 0.45rem;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;
}

.notif-btn:hover {
  background-color: #f1f5f9;
}

.notif-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 17px;
  height: 17px;
  border-radius: 9999px;
  background-color: #f59e0b;
  color: #ffffff !important;
  font-size: 0.65rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.v-separator {
  width: 1px;
  height: 28px;
  background-color: #e2e8f0;
}

/* Public display link */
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

/* Admin badge */
.admin-profile-badge {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.25rem 0.65rem 0.25rem 0.3rem;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.admin-profile-badge:hover {
  background-color: #eff6ff;
}

.admin-avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  object-fit: cover;
  border: 2px solid rgba(30, 58, 138, 0.2);
}

.admin-name {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1e293b !important;
}

/* Royal stripe */
.decorative-royal-stripe {
  height: 4px;
  width: 100%;
  background: linear-gradient(90deg, #172554 0%, #f59e0b 50%, #172554 100%);
  opacity: 0.95;
}

/* Popovers */
.notification-popover {
  width: 320px;
  background-color: #ffffff !important;
  color: #0f172a !important;
  border-radius: 12px !important;
  overflow: hidden;
}

.popover-header {
  padding: 0.75rem 1rem;
  background: #f8fafc !important;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.popover-title {
  font-size: 0.78rem;
  color: #0f172a !important;
}

.popover-badge {
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  background: #dbeafe !important;
  color: #1e3a8a !important;
  font-size: 0.68rem;
  font-weight: 700;
}

.notif-list-item {
  border-bottom: 1px solid #f1f5f9;
  background: #ffffff !important;
}

.admin-dropdown-menu {
  width: 240px;
  background-color: #ffffff !important;
  color: #0f172a !important;
  border-radius: 12px !important;
}

/* 2. SUB-BAR: DATE & POSITION FILTER BAR */
.floating-sub-bar {
  position: sticky;
  top: 80px;
  z-index: 30;
  background-color: #ffffff !important;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  padding: 0.75rem 1.25rem;
  border-radius: 16px;
  margin: 12px 16px 0;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.15);
}

.sub-bar-inner {
  max-width: 1680px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.date-controls-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.date-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.85rem;
  background-color: #eff6ff !important;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  color: #172554 !important;
  font-size: 0.8125rem;
  font-weight: 700;
}

.date-chip-text {
  color: #172554 !important;
}

.btn-today {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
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

.btn-today:hover {
  background-color: #172554 !important;
}

.today-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: #f59e0b;
}

.nav-arrows-box {
  display: inline-flex;
  align-items: center;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 2px;
}

.arrow-btn {
  padding: 0.25rem 0.35rem;
  background: transparent;
  border: none;
  color: #334155 !important;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  transition: background-color 0.15s ease;
}

.arrow-btn:hover {
  background-color: #e2e8f0;
}

.sync-info-text {
  font-size: 0.75rem;
  color: #64748b !important;
  font-weight: 500;
  margin-left: 0.4rem;
}

/* Position Selector & View Toggles */
.filter-actions-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.position-dropdown-wrap {
  position: relative;
  min-width: 210px;
}

.position-select-input {
  width: 100%;
  appearance: none;
  background-color: #f8fafc !important;
  border: 1px solid #e2e8f0;
  color: #1e293b !important;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.45rem 2rem 0.45rem 0.85rem;
  border-radius: 8px;
  cursor: pointer;
  outline: none;
  font-family: inherit;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='%2364748b' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.65rem center;
  background-size: 1.25rem;
  transition: border-color 0.15s ease;
}

.position-select-input:hover {
  border-color: #93c5fd;
}

.position-select-input:focus {
  border-color: #1e3a8a;
}

.view-toggles-box {
  display: inline-flex;
  align-items: center;
  background-color: #f1f5f9;
  padding: 3px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.view-toggle-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  color: #475569 !important;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.view-toggle-item.active {
  background-color: #ffffff !important;
  color: #1e3a8a !important;
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  border: 1px solid #dbeafe;
}

.export-pdf-btn {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.75rem;
  background-color: #f8fafc;
  color: #172554 !important;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.export-pdf-btn:hover {
  background-color: #e2e8f0;
}

/* 3. MAIN WORKSPACE */
.main-workspace-container {
  max-width: 1680px;
  width: 100%;
  margin: 0 auto;
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  box-sizing: border-box;
}

/* 3.1 SUMMARY KPI STAT CARDS */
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
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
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
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 2rem;
  color: #172554 !important;
  line-height: 1.15;
  margin-top: 0.2rem;
}

.card-metric-trend {
  font-size: 0.72rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.2rem;
}

.card-metric-sub {
  font-size: 0.72rem;
  color: #64748b !important;
  margin-top: 0.2rem;
}

.trend-emerald {
  color: #15803d !important;
  font-weight: 700;
}

.trend-amber {
  color: #b45309 !important;
  font-weight: 600;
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

/* 3.2 TWO-COLUMN WORKSPACE */
.workspace-split-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  align-items: start;
}

@media (min-width: 1200px) {
  .workspace-split-grid {
    grid-template-columns: 8fr 4fr;
  }
}

/* LEFT COLUMN: SCHEDULE BY POSITION */
.schedule-column-left {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.table-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-tag-flex {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.table-main-title {
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #ffffff !important;
  margin: 0;
}

.activity-counter-tag {
  padding: 0.2rem 0.75rem;
  background-color: #dbeafe !important;
  color: #172554 !important;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 9999px;
  border: 1px solid #bfdbfe;
}

.btn-toggle-all {
  font-size: 0.78rem;
  font-weight: 700;
  color: #fcd34d !important;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  transition: color 0.15s ease;
}

.btn-toggle-all:hover {
  color: #ffffff !important;
}

/* Groups Stack */
.position-groups-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.position-accordion-card {
  background: #ffffff !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 6px 24px -4px rgba(0, 0, 0, 0.1);
  transition: border-color 0.2s ease;
}

.position-accordion-card:hover {
  border-color: #93c5fd;
}

/* Accordion Header Styles - High Contrast Gradients */
.accordion-header-bar {
  padding: 0.95rem 1.25rem;
  color: #ffffff !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  border-bottom: 1px solid rgba(15, 23, 42, 0.2);
}

.header-bg-dg {
  background: linear-gradient(90deg, #091024 0%, #172554 45%, #1e3a8a 100%) !important;
}

.header-bg-ddg {
  background: linear-gradient(90deg, #0f172a 0%, #1e293b 50%, #172554 100%) !important;
}

.header-bg-dir {
  background: linear-gradient(90deg, #1e293b 0%, #334155 50%, #172554 100%) !important;
}

.header-left-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.rotate-minus-90 {
  transform: rotate(-90deg);
}

.group-title-label {
  font-size: 0.92rem;
  color: #ffffff !important;
  display: flex;
  align-items: center;
}

.agency-tag {
  font-size: 0.72rem;
  color: #fef08a !important;
  font-weight: 700;
  background-color: rgba(245, 158, 11, 0.2);
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  border: 1px solid rgba(245, 158, 11, 0.4);
}

.group-sub-label {
  font-size: 0.78rem;
  color: #bfdbfe !important;
  font-weight: 400;
}

.header-right-wrap {
  display: flex;
  align-items: center;
}

.badge-item-count {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

/* Table layout */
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

.schedule-data-row {
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: background-color 0.15s ease;
  background: #ffffff;
}

.schedule-data-row:hover {
  background-color: rgba(239, 246, 255, 0.6) !important;
}

.active-selected-row {
  background-color: #e0f2fe !important;
  border-left: 3px solid #1e3a8a;
}

.th-time, .td-time {
  width: 140px;
  white-space: nowrap;
  font-weight: 700;
  color: #172554 !important;
}

.th-officer {
  width: 170px;
  white-space: nowrap;
  color: #334155 !important;
}

.td-officer {
  width: 170px;
  white-space: nowrap;
  color: #172554 !important;
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  font-weight: 400;
  line-height: 1.5;
}

.font-moul {
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
  font-weight: 400;
}

.th-agenda, .td-agenda {
  min-width: 240px;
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

.th-location, .td-location {
  width: 180px;
  color: #334155 !important;
  white-space: nowrap;
}

.th-status, .td-status {
  width: 120px;
}

.th-action, .td-action {
  width: 110px;
}

/* Status badge chip */
.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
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

.btn-inspect-details {
  padding: 0.3rem 0.75rem;
  border-radius: 6px;
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid #bfdbfe;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  transition: all 0.15s ease;
}

.btn-inspect-details:hover {
  background-color: #dbeafe !important;
}

/* TIMELINE VIEW */
.timeline-view-wrapper {
  background: #ffffff !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.timeline-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #f1f5f9;
}

.timeline-cards-stream {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-left: 0.5rem;
}

.timeline-flow-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  background: #f8fafc !important;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.timeline-flow-card:hover {
  border-color: #93c5fd;
  background: #eff6ff !important;
}

.selected-flow-card {
  background: #eff6ff !important;
  border-color: #1e3a8a !important;
}

.timeline-time-col {
  width: 90px;
}

.time-col-badge {
  font-size: 0.8125rem;
  color: #172554 !important;
}

.timeline-details-col {
  flex: 1;
  padding: 0 1rem;
}

.badge-role-tag {
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
  background: #dbeafe !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe;
}

.flow-title-text {
  font-size: 0.82rem;
  color: #0f172a !important;
  margin-top: 0.25rem;
}

.flow-location-text {
  font-size: 0.72rem;
  color: #64748b !important;
  display: flex;
  align-items: center;
  margin-top: 0.2rem;
}

/* LIST VIEW */
.list-view-wrapper {
  background: #ffffff !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 20px;
  overflow: hidden;
}

/* RIGHT COLUMN: ACTIVE DOSSIER BRIEFING CARD */
.schedule-column-right {
  position: sticky;
  top: 155px;
}

.serc-dossier-card {
  background: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid rgba(30, 58, 138, 0.12);
  border-radius: 22px;
  padding: 1.25rem;
  box-shadow: 0 8px 30px -4px rgba(0, 0, 0, 0.14);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dossier-header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid #f1f5f9;
}

.dossier-id-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dossier-pill-label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.65rem;
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.6875rem;
  font-weight: 700;
  border-radius: 6px;
}

.amber-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: #f59e0b;
}

.dossier-serial-code {
  font-size: 0.78rem;
  color: #64748b !important;
  font-weight: 700;
}

.protocol-badge-verified {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #1e3a8a !important;
  font-size: 0.72rem;
  font-weight: 700;
}

.dossier-topic-section {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.badges-row-flex {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.role-tag-pill {
  padding: 0.2rem 0.65rem;
  background-color: #eff6ff !important;
  color: #1e3a8a !important;
  border: 1px solid #bfdbfe;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 6px;
}

.event-tag-pill {
  padding: 0.2rem 0.65rem;
  background-color: #fef3c7 !important;
  color: #92400e !important;
  border: 1px solid rgba(245, 158, 11, 0.35);
  font-size: 0.72rem;
  font-weight: 600;
  border-radius: 6px;
}

.dossier-heading-text {
  font-size: 1.15rem;
  color: #172554 !important;
  line-height: 1.35;
  margin: 0;
}

/* Officer Portrait Card */
.officer-card-banner {
  padding: 0.85rem;
  background: linear-gradient(90deg, #eff6ff 0%, #f8fafc 100%) !important;
  border: 1px solid #dbeafe;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.officer-photo-flex {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.photo-ring-wrapper {
  position: relative;
}

.officer-portrait {
  width: 48px;
  height: 48px;
  border-radius: 9999px;
  object-fit: cover;
  border: 2px solid rgba(30, 58, 138, 0.3);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.online-status-dot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 13px;
  height: 13px;
  background-color: #10b981;
  border: 2px solid #ffffff;
  border-radius: 9999px;
}

.officer-meta-titles {
  display: flex;
  flex-direction: column;
}

.officer-name-khmer {
  font-size: 0.95rem;
  color: #172554 !important;
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
  letter-spacing: 0.02em;
  font-weight: 400;
}

.officer-role-khmer {
  font-size: 0.75rem;
  color: #475569 !important;
  font-weight: 500;
}

/* Metadata Stack */
.dossier-meta-stack {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  font-size: 0.78rem;
}

.meta-item-box {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.55rem 0.75rem;
  background-color: #f8fafc !important;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.meta-key-title {
  font-weight: 700;
  color: #172554 !important;
  margin-right: 0.35rem;
}

.meta-val-content {
  color: #334155 !important;
}

/* Description */
.dossier-desc-section {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.section-title-label {
  font-size: 0.72rem;
  color: #475569 !important;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.desc-content-paragraph {
  font-size: 0.78rem;
  color: #334155 !important;
  background-color: #f8fafc !important;
  border: 1px solid #e2e8f0;
  padding: 0.75rem;
  border-radius: 8px;
  line-height: 1.6;
  margin: 0;
}

/* Attendees */
.dossier-attendees-section {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.attendees-tags-flex {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.attendee-chip-badge {
  padding: 0.25rem 0.65rem;
  background-color: #eff6ff !important;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  font-size: 0.72rem;
  color: #172554 !important;
  font-weight: 600;
}

/* Actions Row */
.dossier-buttons-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-top: 0.5rem;
  border-top: 1px solid #f1f5f9;
}

.btn-edit-schedule {
  flex: 1;
  padding: 0.65rem;
  background-color: #f8fafc !important;
  border: 1px solid #cbd5e1;
  color: #172554 !important;
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.btn-edit-schedule:hover {
  background-color: #e2e8f0 !important;
}

.btn-print-protocol {
  flex: 1;
  padding: 0.65rem;
  background-color: #1e3a8a !important;
  border: 1px solid #172554;
  color: #ffffff !important;
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  transition: all 0.15s ease;
}

.btn-print-protocol:hover {
  background-color: #172554 !important;
}

.empty-dossier-placeholder {
  background: #ffffff !important;
  border: 1px dashed #cbd5e1;
  border-radius: 22px;
  padding: 3rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

/* 4. FOOTER */
.official-footer {
  margin-top: auto;
  border-top: 1px solid #e2e8f0;
  background: #ffffff !important;
  padding: 1rem 1.5rem;
  font-size: 0.78rem;
  color: #475569 !important;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  box-shadow: 0 -4px 16px -2px rgba(0, 0, 0, 0.08);
}

.footer-container {
  max-width: 1680px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.footer-left-brand {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.footer-brand-copy {
  color: #475569 !important;
}

.footer-mini-seal {
  width: 22px;
  height: 22px;
  object-fit: contain;
}

.footer-right-links {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.footer-clearance-level {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #334155 !important;
}

.green-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background-color: #10b981;
}

.footer-text-link {
  color: #64748b !important;
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-text-link:hover {
  color: #1e3a8a !important;
  text-decoration: underline;
}

/* DIALOGS - HIGH CONTRAST LIGHT THEMED */
.dialog-rounded-card {
  background-color: #ffffff !important;
  color: #0f172a !important;
  border-radius: 20px !important;
  overflow: hidden;
  font-family: inherit;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
  border: 1px solid #cbd5e1;
}

.dialog-top-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.15rem 1.35rem !important;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc !important;
  color: #172554 !important;
}

.dialog-close-btn {
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.dialog-close-btn:hover {
  background-color: #e2e8f0;
  color: #0f172a;
}

.dialog-content-body {
  padding: 1.35rem !important;
  background-color: #ffffff !important;
  color: #0f172a !important;
}

.dialog-fields-stack {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.form-row-2col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.input-field-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1e293b !important;
  margin-bottom: 0.35rem;
}

.text-input-control {
  width: 100%;
  padding: 0.55rem 0.85rem;
  border: 1.5px solid #cbd5e1 !important;
  border-radius: 8px;
  font-size: 0.82rem;
  color: #0f172a !important;
  background: #f8fafc !important;
  outline: none;
  box-sizing: border-box;
  font-family: inherit;
  transition: all 0.15s ease;
}

.text-input-control:focus {
  border-color: #1e3a8a !important;
  background: #ffffff !important;
  box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.12);
}

.dialog-bottom-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 1rem 1.35rem !important;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc !important;
}

.btn-dialog-cancel {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  color: #475569 !important;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  margin-right: 0.65rem;
  transition: all 0.15s ease;
}

.btn-dialog-cancel:hover {
  background-color: #f1f5f9 !important;
}

.btn-dialog-submit {
  padding: 0.5rem 1.25rem;
  border-radius: 8px;
  background: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.78rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-dialog-submit:hover {
  background-color: #172554 !important;
}

/* PRINT PROTOCOL STYLING */
.print-protocol-dialog {
  background: #ffffff !important;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
}

.official-print-document {
  padding: 2.5rem;
  background: #ffffff !important;
  color: #0f172a !important;
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', sans-serif !important;
}

.print-header-layout {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.print-official-seal {
  width: 64px;
  height: 64px;
  object-fit: contain;
}

.print-titles-col {
  display: flex;
  flex-direction: column;
}

.print-khmer-agency {
  font-size: 1.25rem;
  color: #172554 !important;
  margin: 0;
}

.print-english-agency {
  font-size: 0.88rem;
  color: #1e3a8a !important;
  letter-spacing: 0.02em;
  margin: 0.2rem 0 0;
}

.print-cabinet-tag {
  font-size: 0.75rem;
  color: #64748b !important;
  margin: 0.2rem 0 0;
}

.print-royal-divider {
  height: 3px;
  background: linear-gradient(90deg, #172554 0%, #f59e0b 50%, #172554 100%);
  margin: 1.25rem 0;
}

.print-grid-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  font-size: 0.8125rem;
  padding: 0.85rem;
  background: #f8fafc !important;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 1.25rem;
}

.print-label {
  color: #475569 !important;
  margin-right: 0.4rem;
}

.print-value {
  color: #0f172a !important;
}

.print-topic-title {
  font-size: 1.2rem;
  color: #172554 !important;
  margin-bottom: 0.75rem;
}

.print-line-row {
  font-size: 0.85rem;
  color: #334155 !important;
  margin-bottom: 0.45rem;
}

.print-box-description {
  margin-top: 1rem;
  padding: 0.85rem;
  border-left: 3px solid #1e3a8a;
  background: #f8fafc !important;
  color: #334155 !important;
  font-size: 0.82rem;
}

.print-box-attendees {
  margin-top: 1rem;
  font-size: 0.82rem;
  color: #334155 !important;
}

.print-attendees-ul {
  margin: 0.4rem 0 0 1.25rem;
  padding: 0;
}

.print-signoff-row {
  margin-top: 3rem;
  display: flex;
  justify-content: flex-end;
}

.print-seal-box {
  text-align: center;
  width: 250px;
}

.print-cert-title {
  font-size: 0.78rem;
  color: #172554 !important;
}

.print-signature-space {
  height: 1px;
  background: #94a3b8;
  margin: 3.5rem 0 0.5rem;
}

.print-date-stamp {
  font-size: 0.72rem;
  color: #64748b !important;
}

.print-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 1rem 1.35rem;
  background: #f8fafc !important;
  border-top: 1px solid #e2e8f0;
}

@media print {
  body * {
    visibility: hidden !important;
  }
  #printProtocolSheet, #printProtocolSheet * {
    visibility: visible !important;
  }
  #printProtocolSheet {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 2cm;
    box-sizing: border-box;
  }
}

/* Empty State */
.empty-results-box {
  background: rgba(255, 255, 255, 0.12);
  border: 1.5px dashed rgba(255, 255, 255, 0.4);
  border-radius: 16px;
  padding: 3rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.empty-state-title {
  color: #ffffff !important;
}

.empty-state-sub {
  color: #bfdbfe !important;
}

/* Custom scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 9999px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

/* Mobile Add Schedule Button */
.add-schedule-btn-mobile {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  border: none;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(30, 58, 138, 0.25);
  transition: background-color 0.15s ease;
}

.add-schedule-btn-mobile:hover {
  background-color: #172554 !important;
}

/* Mobile Schedule Cards */
.mobile-cards-stream {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 0.65rem 0.5rem;
}

.mobile-schedule-card {
  background: #ffffff !important;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 0.85rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.15s ease;
}

.mobile-schedule-card:hover,
.active-mobile-card {
  border-color: #1e3a8a !important;
  background-color: #f0f7ff !important;
  box-shadow: 0 4px 14px -2px rgba(30, 58, 138, 0.15);
}

.mob-card-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.mob-time-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: #172554 !important;
  background: #eff6ff !important;
  border: 1px solid #bfdbfe;
  padding: 0.15rem 0.55rem;
  border-radius: 6px;
}

.mob-card-officer-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.1rem;
}

.mob-officer-name {
  font-size: 0.82rem;
  color: #172554 !important;
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
  letter-spacing: 0.02em;
  font-weight: 400;
}

.mob-role-tag {
  font-size: 0.65rem;
  font-weight: 700;
  color: #1e3a8a !important;
  background: #dbeafe !important;
  padding: 0.05rem 0.4rem;
  border-radius: 4px;
  border: 1px solid #bfdbfe;
}

.mob-card-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: #172554 !important;
  line-height: 1.35;
}

.mob-card-desc {
  font-size: 0.72rem;
  color: #64748b !important;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mob-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.25rem;
  padding-top: 0.45rem;
  border-top: 1px solid #f1f5f9;
}

.mob-card-loc {
  font-size: 0.72rem;
  color: #475569 !important;
  display: flex;
  align-items: center;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Mobile Dossier Dialog */
.mobile-dialog-dossier {
  border-radius: 20px !important;
  max-height: 90vh;
  overflow-y: auto;
}

/* Responsive Utilities */
.xs-only {
  display: none !important;
}
.tablet-only {
  display: none !important;
}

@media (max-width: 640px) {
  .hidden-xs {
    display: none !important;
  }
  .xs-only {
    display: inline-flex !important;
  }
  div.xs-only {
    display: flex !important;
  }

  /* 1. Header on Mobile */
  .official-header {
    position: sticky !important;
    top: 0 !important;
  }

  .header-inner {
    height: auto !important;
    min-height: 56px !important;
    padding: 0.45rem 0.75rem !important;
    gap: 0.5rem !important;
  }

  .serc-logo-img {
    width: 36px !important;
    height: 36px !important;
  }

  .logo-container {
    padding: 2px !important;
    border-radius: 8px !important;
  }

  .khmer-agency-name {
    font-size: 0.82rem !important;
  }

  .official-badge {
    font-size: 0.6rem !important;
    padding: 0.05rem 0.35rem !important;
  }

  .header-actions-block {
    gap: 0.35rem !important;
  }

  .notif-btn {
    padding: 0.35rem !important;
  }

  .public-display-link {
    padding: 0.35rem !important;
  }

  .admin-profile-badge {
    padding: 0.15rem 0.35rem !important;
  }

  .admin-avatar-img {
    width: 28px !important;
    height: 28px !important;
  }

  .header-search-box {
    display: none !important;
  }

  /* 2. Sub-Bar on Mobile */
  .floating-sub-bar {
    position: relative !important;
    top: auto !important;
    margin: 8px 8px 0 !important;
    padding: 0.65rem 0.75rem !important;
    border-radius: 14px !important;
  }

  .sub-bar-inner {
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 0.5rem !important;
  }

  .date-controls-group {
    width: 100% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    flex-wrap: nowrap !important;
    gap: 0.35rem !important;
  }

  .date-chip {
    flex: 1 !important;
    font-size: 0.75rem !important;
    padding: 0.35rem 0.5rem !important;
    justify-content: center !important;
    white-space: nowrap !important;
  }

  .btn-today {
    font-size: 0.72rem !important;
    padding: 0.35rem 0.55rem !important;
    white-space: nowrap !important;
  }

  .filter-actions-group {
    width: 100% !important;
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 0.45rem !important;
  }

  .position-dropdown-wrap {
    width: 100% !important;
    min-width: 100% !important;
  }

  .position-select-input {
    width: 100% !important;
    padding: 0.45rem 1.85rem 0.45rem 0.75rem !important;
    font-size: 0.75rem !important;
  }

  .view-toggles-box {
    width: 100% !important;
    display: flex !important;
  }

  .view-toggle-item {
    flex: 1 !important;
    justify-content: center !important;
    padding: 0.35rem 0.25rem !important;
    font-size: 0.72rem !important;
  }

  /* 3. Main Workspace & KPIs */
  .main-workspace-container {
    padding: 0.85rem 0.6rem !important;
    gap: 1rem !important;
  }

  .kpi-cards-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 0.5rem !important;
  }

  .kpi-stat-card {
    padding: 0.65rem 0.75rem !important;
    border-radius: 14px !important;
  }

  .card-metric-title {
    font-size: 0.68rem !important;
  }

  .card-metric-number {
    font-size: 1.35rem !important;
    margin-top: 0.1rem !important;
  }

  .card-metric-trend,
  .card-metric-sub {
    font-size: 0.62rem !important;
    margin-top: 0.1rem !important;
  }

  .card-icon-box {
    width: 34px !important;
    height: 34px !important;
    border-radius: 8px !important;
  }

  .card-icon-box .material-symbols-outlined {
    font-size: 1.15rem !important;
  }

  /* 4. Accordion Headers on Mobile */
  .position-accordion-card {
    border-radius: 14px !important;
  }

  .accordion-header-bar {
    padding: 0.75rem 0.85rem !important;
  }

  .group-title-label {
    font-size: 0.8rem !important;
    line-height: 1.35 !important;
  }

  .agency-tag {
    font-size: 0.62rem !important;
    padding: 0.05rem 0.3rem !important;
  }

  .badge-item-count {
    font-size: 0.65rem !important;
    padding: 0.15rem 0.45rem !important;
    white-space: nowrap !important;
  }

  /* 5. Timeline View on Mobile */
  .timeline-flow-card {
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 0.45rem !important;
    padding: 0.75rem 0.85rem !important;
  }

  .timeline-time-col {
    width: 100% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
  }

  .timeline-details-col {
    padding: 0 !important;
    width: 100% !important;
  }

  .timeline-badge-col {
    width: 100% !important;
    display: flex !important;
    justify-content: flex-end !important;
  }

  /* 6. Form Row & Dialogs on Mobile */
  .form-row-2col {
    grid-template-columns: 1fr !important;
    gap: 0.65rem !important;
  }

  .dialog-top-title {
    padding: 0.85rem 1rem !important;
  }

  .dialog-content-body {
    padding: 1rem !important;
  }

  .dialog-bottom-actions {
    padding: 0.75rem 1rem !important;
    flex-direction: column-reverse !important;
    gap: 0.5rem !important;
  }

  .btn-dialog-cancel,
  .btn-dialog-submit {
    width: 100% !important;
    min-height: 40px !important;
    margin-right: 0 !important;
    justify-content: center !important;
    display: flex !important;
    align-items: center !important;
  }

  /* 7. Footer on Mobile */
  .official-footer {
    padding: 1rem 0.75rem !important;
    border-top-left-radius: 14px !important;
    border-top-right-radius: 14px !important;
  }

  .footer-container {
    flex-direction: column !important;
    align-items: center !important;
    text-align: center !important;
    gap: 0.75rem !important;
  }

  .footer-left-brand {
    flex-direction: column !important;
    gap: 0.4rem !important;
    font-size: 0.72rem !important;
  }

  .footer-right-links {
    flex-direction: column !important;
    gap: 0.4rem !important;
    font-size: 0.72rem !important;
  }

  /* 8. Hide Desktop Dossier Drawer on Mobile Phone */
  .schedule-column-right,
  .hidden-mobile {
    display: none !important;
  }
}

/* TABLET & IPAD RESPONSIVE STYLES (641px to 1024px) */
@media (min-width: 641px) and (max-width: 1024px) {
  .tablet-only {
    display: inline-flex !important;
  }
  div.tablet-only {
    display: flex !important;
  }
  .hidden-tablet {
    display: none !important;
  }

  /* 1. Header on Tablet */
  .header-inner {
    padding: 0 1rem !important;
    gap: 0.65rem !important;
    height: 72px !important;
  }

  .serc-logo-img {
    width: 42px !important;
    height: 42px !important;
  }

  .khmer-agency-name {
    font-size: 0.88rem !important;
    white-space: nowrap !important;
  }

  .english-agency-name {
    font-size: 0.68rem !important;
    white-space: nowrap !important;
    letter-spacing: 0.01em !important;
  }

  .header-actions-block {
    gap: 0.5rem !important;
  }

  .header-search-input {
    width: 145px !important;
    font-size: 0.75rem !important;
    padding: 0.4rem 1.8rem 0.4rem 2rem !important;
  }

  .add-schedule-btn {
    padding: 0.42rem 0.65rem !important;
    font-size: 0.73rem !important;
    white-space: nowrap !important;
  }

  .public-display-link {
    padding: 0.4rem 0.6rem !important;
    font-size: 0.73rem !important;
    white-space: nowrap !important;
  }

  .admin-profile-badge {
    padding: 0.22rem 0.45rem !important;
  }

  .admin-name {
    white-space: nowrap !important;
    font-size: 0.75rem !important;
  }

  /* 2. Floating Sub-Bar on Tablet */
  .floating-sub-bar {
    margin: 10px 12px 0 !important;
    padding: 0.65rem 0.9rem !important;
    border-radius: 14px !important;
  }

  .sub-bar-inner {
    gap: 0.65rem !important;
  }

  .date-controls-group {
    gap: 0.35rem !important;
  }

  .date-chip {
    font-size: 0.78rem !important;
    padding: 0.38rem 0.65rem !important;
  }

  .btn-today {
    font-size: 0.73rem !important;
    padding: 0.38rem 0.65rem !important;
  }

  .position-dropdown-wrap {
    min-width: 165px !important;
  }

  .position-select-input {
    font-size: 0.75rem !important;
    padding: 0.4rem 1.8rem 0.4rem 0.65rem !important;
  }

  .view-toggles-box {
    padding: 2px !important;
  }

  .view-toggle-item {
    font-size: 0.72rem !important;
    padding: 0.32rem 0.55rem !important;
  }

  .export-pdf-btn {
    font-size: 0.72rem !important;
    padding: 0.38rem 0.65rem !important;
    white-space: nowrap !important;
  }

  /* 3. Main Workspace on Tablet */
  .main-workspace-container {
    padding: 1.25rem 1rem !important;
    gap: 1.25rem !important;
  }

  /* 4. Data Table Column Widths Optimized for iPad */
  .th-time, .td-time {
    width: 110px !important;
    font-size: 0.75rem !important;
    padding: 0.75rem 0.6rem !important;
    white-space: nowrap !important;
  }

  .th-officer, .td-officer {
    width: 135px !important;
    font-size: 0.75rem !important;
    padding: 0.75rem 0.6rem !important;
    white-space: nowrap !important;
  }

  .th-agenda, .td-agenda {
    min-width: 160px !important;
    padding: 0.75rem 0.6rem !important;
  }

  .agenda-subject-title {
    font-size: 0.76rem !important;
  }

  .agenda-subject-desc {
    font-size: 0.7rem !important;
  }

  .th-location, .td-location {
    width: 130px !important;
    font-size: 0.73rem !important;
    padding: 0.75rem 0.6rem !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    max-width: 130px !important;
  }

  .th-status, .td-status {
    width: 95px !important;
    padding: 0.75rem 0.35rem !important;
  }

  .status-chip {
    font-size: 0.65rem !important;
    padding: 0.2rem 0.45rem !important;
  }

  .th-action, .td-action {
    width: 80px !important;
    padding: 0.75rem 0.4rem !important;
  }

  .btn-inspect-details {
    font-size: 0.7rem !important;
    padding: 0.25rem 0.5rem !important;
  }
}

/* Specific iPad Portrait Mode (641px to 900px) */
@media (min-width: 641px) and (max-width: 900px) {
  .hidden-tablet-sm {
    display: none !important;
  }

  .header-search-input {
    width: 125px !important;
  }

  .kpi-cards-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 0.75rem !important;
  }

  .kpi-stat-card {
    padding: 0.85rem 1rem !important;
  }

  .card-metric-number {
    font-size: 1.65rem !important;
  }

  .accordion-header-bar {
    padding: 0.85rem 1rem !important;
  }

  .group-title-label {
    font-size: 0.86rem !important;
  }
}

/* Specific iPad Landscape Mode (901px to 1024px) */
@media (min-width: 901px) and (max-width: 1024px) {
  .header-search-input {
    width: 160px !important;
  }

  .kpi-cards-grid {
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 0.75rem !important;
  }

  .kpi-stat-card {
    padding: 0.95rem 1rem !important;
  }

  .card-metric-number {
    font-size: 1.75rem !important;
  }
}

@media (max-width: 1024px) {
  .hidden-md {
    display: none !important;
  }
  .hidden-lg {
    display: none !important;
  }
  .schedule-column-right,
  .hidden-mobile {
    display: none !important;
  }
}
</style>
