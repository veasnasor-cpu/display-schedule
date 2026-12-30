<template>
  <div class="serc-calendar-app">
    <!-- Top Official Admin Header -->
    <AdminHeader
      active-page="calendar"
      badge="Google Calendar View"
      subtitle="ប្រព័ន្ធគ្រប់គ្រងកាលវិភាគផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំជាន់ខ្ពស់ (Top Management Personal Events)"
    />

    <!-- Google-style Calendar Control Topbar -->
    <div class="calendar-topbar px-3 px-sm-4 py-2 d-flex align-center justify-space-between flex-wrap gap-2">
      <!-- Left: Navigation controls -->
      <div class="d-flex align-center flex-wrap gap-1 gap-sm-2 topbar-left-controls">
        <!-- Sidebar toggle button -->
        <button
          class="btn-icon-round mr-1"
          :title="sidebarOpen ? 'បិទរបារចំហៀង' : 'បើករបារចំហៀង / តម្រង'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <v-icon :icon="sidebarOpen && !isMobile ? 'mdi-menu-open' : 'mdi-menu'" size="20"></v-icon>
        </button>

        <!-- Google-style Today button -->
        <button class="btn-today-pill" @click="goToToday" title="ត្រឡប់មកថ្ងៃនេះ">
          <span>ថ្ងៃនេះ</span>
        </button>

        <!-- Previous & Next Chevron navigation -->
        <div class="d-flex align-center">
          <button class="btn-chevron-nav" @click="prevPeriod" title="ថយក្រោយ">
            <v-icon icon="mdi-chevron-left" size="20"></v-icon>
          </button>
          <button class="btn-chevron-nav" @click="nextPeriod" title="ទៅមុខ">
            <v-icon icon="mdi-chevron-right" size="20"></v-icon>
          </button>
        </div>

        <!-- Current Period Title (Khmer & English) -->
        <div class="current-period-title ml-1 ml-sm-2">
          <span class="period-khmer font-weight-bold">{{ currentPeriodLabelKhmer }}</span>
          <span class="period-english text-caption text-slate-500 ml-2 hidden-xs">{{ currentPeriodLabelEnglish }}</span>
        </div>
      </div>

      <!-- Center: Search in Calendar -->
      <div class="calendar-search-wrap hidden-sm-and-down">
        <v-icon icon="mdi-magnify" size="18" class="search-icon"></v-icon>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="ស្វែងរកកម្មវិធី ឬថ្នាក់ដឹកនាំ..."
          class="calendar-search-input"
        />
        <button v-if="searchQuery" class="clear-search-btn" @click="searchQuery = ''">
          <v-icon icon="mdi-close" size="14"></v-icon>
        </button>
      </div>

      <!-- Right: View mode switcher, create event button, permissions button -->
      <div class="d-flex align-center flex-wrap gap-1 gap-sm-2 topbar-right-controls">
        <!-- View Mode Switcher -->
        <div class="view-mode-pill-group">
          <button
            v-for="mode in viewModes"
            :key="mode.key"
            :class="['btn-view-mode', { active: currentViewMode === mode.key }]"
            @click="currentViewMode = mode.key"
          >
            <span class="mode-text-full">{{ mode.label }}</span>
            <span class="mode-text-short">{{ mode.shortLabel }}</span>
          </button>
        </div>

        <!-- Google Calendar Style Floating Pill Create Button -->
        <button v-if="canCreateAnyEvent" class="btn-google-create" @click="openCreateEventDialog()">
          <v-icon icon="mdi-plus" size="18" class="mr-1 create-icon-color"></v-icon>
          <span class="font-weight-bold create-btn-text-full">បង្កើតកម្មវិធី</span>
          <span class="font-weight-bold create-btn-text-short">បង្កើត</span>
        </button>

        <!-- Permissions by Official Button (Super Admin or Leaders only) -->
        <button
          v-if="authStore.canManageDelegations"
          class="btn-manage-permissions"
          title="គ្រប់គ្រងសិទ្ធិកាលវិភាគតាមថ្នាក់ដឹកនាំ (Permissions by Official)"
          @click="openPermissionsByOfficialDialog()"
        >
          <v-icon icon="mdi-shield-account-outline" size="18" class="mr-sm-1"></v-icon>
          <span class="hidden-xs font-weight-medium">សិទ្ធិ</span>
        </button>

        <!-- Refresh Data -->
        <button class="btn-icon-round" title="ផ្ទុកទិន្នន័យឡើងវិញ" @click="loadAllCalendarData" :disabled="loading">
          <v-icon icon="mdi-refresh" size="18" :class="{ 'spin-anim': loading }"></v-icon>
        </button>
      </div>
    </div>

    <!-- Main Workspace: Sidebar + Calendar Grid -->
    <div class="calendar-workspace-layout">
      <!-- Mobile Backdrop for off-canvas drawer -->
      <transition name="fade">
        <div
          v-if="isMobile && sidebarOpen"
          class="calendar-sidebar-backdrop"
          @click="sidebarOpen = false"
        ></div>
      </transition>

      <!-- ======================================================== -->
      <!-- LEFT SIDEBAR: Mini Calendar & Leaders Filter Checklist    -->
      <!-- ======================================================== -->
      <aside
        :class="[
          'calendar-left-sidebar',
          {
            'mobile-drawer': isMobile,
            'mobile-drawer-open': isMobile && sidebarOpen,
          }
        ]"
        v-show="!isMobile ? sidebarOpen : true"
      >
        <!-- Mobile Drawer Header with Close Button -->
        <div v-if="isMobile" class="drawer-header-mobile d-flex align-center justify-space-between mb-3 pb-2 border-b">
          <div class="d-flex align-center gap-2">
            <v-icon icon="mdi-tune-variant" size="20" color="#1e3a8a"></v-icon>
            <span class="font-weight-bold text-subtitle-2 text-slate-800">តម្រងកាលវិភាគ & ថ្នាក់ដឹកនាំ</span>
          </div>
          <button class="btn-icon-round" @click="sidebarOpen = false" title="បិទ">
            <v-icon icon="mdi-close" size="20"></v-icon>
          </button>
        </div>
        <!-- Mini Date Picker (Google Calendar style) -->
        <div class="mini-calendar-card pa-3 mb-3">
          <div class="mini-header d-flex align-center justify-space-between mb-2">
            <span class="mini-title font-weight-bold">{{ miniMonthLabel }}</span>
            <div class="d-flex align-center">
              <button class="btn-mini-nav" @click="miniPrevMonth">
                <v-icon icon="mdi-chevron-left" size="18"></v-icon>
              </button>
              <button class="btn-mini-nav" @click="miniNextMonth">
                <v-icon icon="mdi-chevron-right" size="18"></v-icon>
              </button>
            </div>
          </div>

          <!-- Mini Calendar Grid -->
          <div class="mini-weekdays-row mb-1">
            <span v-for="w in ['អា', 'ច', 'អ', 'ព', 'ព្រ', 'សុ', 'ស']" :key="w" class="mini-weekday-col">{{ w }}</span>
          </div>
          <div class="mini-days-grid">
            <div
              v-for="d in miniCalendarDays"
              :key="d.dateStr"
              :class="[
                'mini-day-cell',
                {
                  'outside-month': !d.isCurrentMonth,
                  'is-today': d.isToday,
                  'is-selected': isSameDate(d.date, currentDate),
                }
              ]"
              @click="onSelectDateFromMini(d.date)"
            >
              <span>{{ d.dayNumber }}</span>
            </div>
          </div>
        </div>

        <!-- Event Nature Filter Tabs: All / General / Personal -->
        <div class="nature-filter-tabs mb-3">
          <button
            v-for="nat in natureFilterTabs"
            :key="nat.key"
            :class="['btn-nature-tab', { active: activeNatureFilter === nat.key }]"
            @click="activeNatureFilter = nat.key"
          >
            <v-icon :icon="nat.icon" size="13" class="mr-1"></v-icon>
            {{ nat.label }}
            <span class="nature-count-badge ml-1">{{ getNatureCount(nat.key) }}</span>
          </button>
        </div>

        <!-- Position Category Filter Tabs -->
        <div v-if="!authStore.isAssistant && officialsList.length > 1" class="position-filter-tabs mb-3">
          <button
            v-for="p in positionTabs"
            :key="p.key"
            :class="['btn-pos-tab', { active: activePositionGroup === p.key }]"
            @click="activePositionGroup = p.key"
          >
            {{ p.label }}
          </button>
        </div>

        <!-- Leaders List ("My Leaders" like Google Calendar's My Calendars) -->
        <div class="leaders-section-wrapper">
          <div class="section-title-row d-flex align-center justify-space-between px-2 mb-2">
            <span class="text-caption font-weight-bold text-slate-800">
              {{ authStore.isAssistant ? 'ថ្នាក់ដឹកនាំដែលលោកអ្នកគ្រប់គ្រង' : 'ថ្នាក់ដឹកនាំ' }}
            </span>
            <div v-if="!authStore.isAssistant && officialsList.length > 1" class="d-flex align-center gap-1">
              <button class="btn-link-action" @click="selectAllOfficials">ជ្រើសទាំងអស់</button>
              <span class="text-slate-300">|</span>
              <button class="btn-link-action" @click="clearAllOfficials">សម្អាត</button>
            </div>
          </div>

          <!-- Official search -->
          <div class="leader-search-input-wrap px-2 mb-2">
            <input
              v-model="leaderFilterQuery"
              type="text"
              placeholder="ស្វែងរកឈ្មោះថ្នាក់ដឹកនាំ..."
              class="leader-search-input"
            />
          </div>

          <!-- Scrollable Leader Checkboxes -->
          <div class="leaders-list-scroll">
            <div
              v-for="off in filteredOfficialsList"
              :key="off.guid"
              class="leader-checkbox-row d-flex align-center justify-space-between py-1 px-2"
              :class="{ selected: selectedOfficialGuids.includes(off.guid) }"
              @click="toggleOfficialSelection(off.guid)"
            >
              <div class="d-flex align-center min-w-0 mr-1">
                <!-- Checkbox with leader's assigned color -->
                <div
                  class="custom-color-checkbox mr-2 flex-shrink-0"
                  :style="getLeaderCheckboxStyle(off)"
                >
                  <v-icon
                    v-if="selectedOfficialGuids.includes(off.guid)"
                    icon="mdi-check"
                    size="13"
                    color="#ffffff"
                  ></v-icon>
                </div>

                <div class="min-w-0">
                  <div class="leader-name text-truncate" :title="off.full_name_kh || off.name">
                    {{ off.full_name_kh || off.name }}
                  </div>
                  <div class="leader-sub text-truncate text-slate-500">
                    <span :class="['pos-badge-tiny', getPosBadgeClass(off.position_id)]">
                      {{ off.position_name }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Quick Permission Delegations Icon for this Official -->
              <button
                v-if="authStore.canManageDelegations"
                class="btn-quick-perm"
                :title="`កំណត់សិទ្ធិអ្នកគ្រប់គ្រងជំនួសសម្រាប់ ${off.full_name_kh || off.name}`"
                @click.stop="openPermissionsByOfficialDialog(off)"
              >
                <v-icon icon="mdi-shield-key-outline" size="15" color="#64748b"></v-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Privacy & Nature Filter Controls -->
        <!-- <div class="pa-3 mt-3 border-t bg-slate-50 rounded-lg">
          <div class="text-caption font-weight-bold text-slate-800 mb-1">ជម្រើសបង្ហាញបន្ថែម</div>
          <v-checkbox
            v-model="showPrivateEvents"
            label="បង្ហាញកម្មវិធីសម្ងាត់ (Private Events)"
            color="#ef4444"
            hide-details
            density="compact"
            class="text-caption"
          />
        </div> -->
      </aside>

      <!-- ======================================================== -->
      <!-- MAIN CALENDAR VIEWPORT (Month / Week / Day / Agenda)     -->
      <!-- ======================================================== -->
      <main class="calendar-main-viewport">
        <!-- MONTH VIEW -->
        <div v-if="currentViewMode === 'month'" class="month-view-container">
          <!-- Month Header Row: Day of Week -->
          <div class="month-header-row">
            <div
              v-for="(day, idx) in monthDayHeaders"
              :key="day.full"
              class="month-header-cell"
              :class="{ 'weekend-header': idx >= 5 }"
            >
              <span class="month-day-full">{{ day.full }}</span>
              <span class="month-day-short">{{ day.short }}</span>
            </div>
          </div>

          <!-- Month Grid Cells (7 columns x N weeks) -->
          <div class="month-grid-cells">
            <div
              v-for="cell in monthCalendarCells"
              :key="cell.dateStr"
              :class="[
                'month-cell',
                {
                  'outside-month': !cell.isCurrentMonth,
                  'is-today': cell.isToday,
                  'is-weekend': cell.isWeekend,
                }
              ]"
              @click="onMonthCellClick(cell.date)"
            >
              <!-- Cell Date Header -->
              <div class="cell-top-bar d-flex align-center justify-space-between mb-1">
                <span :class="['day-number-badge', { 'today-badge': cell.isToday }]">
                  {{ cell.dayNumber }}
                </span>
                <button
                  class="btn-cell-add hidden-xs"
                  title="បន្ថែមកម្មវិធីលើថ្ងៃនេះ"
                  @click.stop="openCreateEventDialog({ date: cell.dateStr })"
                >
                  <v-icon icon="mdi-plus" size="14"></v-icon>
                </button>
              </div>

              <!-- Events Pills inside cell -->
              <div class="cell-events-list">
                <div
                  v-for="evt in getEventsForDate(cell.dateStr).slice(0, isSmallScreen ? 2 : 3)"
                  :key="evt.id"
                  class="event-pill-card"
                  :style="getEventPillStyle(evt)"
                  :title="getEventTooltip(evt)"
                  @click.stop="openEventDetailDialog(evt)"
                >
                  <span class="event-pill-time font-mono mr-1" v-if="evt.start_time">{{ evt.start_time }}</span>
                  <v-icon v-if="evt.is_private" icon="mdi-lock" size="10" class="mr-1 text-red flex-shrink-0"></v-icon>
                  <v-icon :icon="evt.is_personal ? 'mdi-shield-star' : 'mdi-office-building-outline'" size="10" :class="['mr-1 flex-shrink-0', evt.is_personal ? 'text-amber-700' : 'text-blue-700']"></v-icon>
                  <span class="event-pill-title">{{ evt.title }}</span>
                </div>

                <!-- Overflow more events button -->
                <button
                  v-if="getEventsForDate(cell.dateStr).length > (isSmallScreen ? 2 : 3)"
                  class="btn-more-events"
                  @click.stop="openDayOverflowDialog(cell.dateStr)"
                >
                  +{{ getEventsForDate(cell.dateStr).length - (isSmallScreen ? 2 : 3) }} ទៀត...
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- WEEK VIEW -->
        <div v-else-if="currentViewMode === 'week'" class="week-view-container">
          <!-- Week Header with 7 Days and Dates -->
          <div class="week-top-header">
            <div class="time-gutter-header">ម៉ោង</div>
            <div class="week-header-columns-wrap">
              <div
                v-for="day in currentWeekDays"
                :key="day.dateStr"
                class="week-day-header-col"
                :class="{ 'is-today': day.isToday }"
                :title="day.dayNameKh + ' (' + day.dateFormatted + ')'"
              >
                <div class="week-header-dayname">{{ day.dayNameKh }}</div>
                <div :class="['week-header-daynum', { 'today-num-badge': day.isToday }]">
                  {{ day.dayNumber }}
                </div>
                <div class="week-header-date-sub font-mono text-caption text-slate-500" style="font-size: 0.68rem;">
                  ({{ day.dateFormatted }})
                </div>
              </div>
            </div>
          </div>

          <!-- Week Hourly Grid Scrollable Area -->
          <div class="week-grid-scroll" ref="weekGridScrollRef">
            <div class="week-grid-body">
              <!-- Hourly Rows (07:00 to 19:00) -->
              <div class="time-gutter-col">
                <div v-for="hour in hoursOfDay" :key="hour" class="hour-marker-cell">
                  <span>{{ formatHourLabel(hour) }}</span>
                </div>
              </div>

              <!-- 7 Day Columns -->
              <div class="week-columns-wrap">
                <div
                  v-for="day in currentWeekDays"
                  :key="day.dateStr"
                  class="week-day-column"
                  @click="onWeekSlotClick(day.dateStr, $event)"
                >
                  <!-- Hourly horizontal grid lines -->
                  <div v-for="hour in hoursOfDay" :key="hour" class="hour-slot-line"></div>

                  <!-- Proportional Event Blocks -->
                  <div
                    v-for="evt in getEventsForDate(day.dateStr)"
                    :key="evt.id"
                    class="week-event-card"
                    :style="getWeekEventCardStyle(evt)"
                    :title="getEventTooltip(evt)"
                    @click.stop="openEventDetailDialog(evt)"
                  >
                    <div class="week-event-card-inner">
                      <div class="d-flex align-center justify-space-between mb-1 min-w-0">
                        <span class="week-event-time font-mono text-truncate">
                          {{ evt.start_time || '08:00' }} - {{ evt.end_time || '09:00' }}
                        </span>
                        <div class="d-flex align-center gap-1 flex-shrink-0">
                          <span :class="['nature-tag', evt.is_personal ? 'nature-personal' : 'nature-general']">
                            {{ evt.is_personal ? 'ផ្ទាល់ខ្លួន' : 'ទូទៅ' }}
                          </span>
                          <v-icon v-if="evt.is_private" icon="mdi-lock" size="12" class="text-red flex-shrink-0"></v-icon>
                        </div>
                      </div>
                      <div class="week-event-title font-weight-bold">{{ evt.title }}</div>
                      <div class="week-event-leader text-truncate">
                        <v-icon :icon="evt.is_personal ? 'mdi-shield-star' : 'mdi-account-tie'" size="12" class="mr-1 flex-shrink-0"></v-icon>
                        <span>{{ evt.official?.full_name_kh || evt.leader_by }}</span>
                      </div>
                      <div v-if="getEventLocationDisplay(evt)" class="week-event-room text-truncate" :title="getEventLocationDisplay(evt)">
                        <v-icon icon="mdi-map-marker" size="12" class="mr-1 flex-shrink-0"></v-icon>
                        <span>{{ getEventLocationDisplay(evt) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- DAY VIEW (Multi-official Side-by-Side Resource View) -->
        <div v-else-if="currentViewMode === 'day'" class="day-view-container">
          <!-- Day View Header: Leaders Columns -->
          <div class="day-top-header">
            <div class="time-gutter-header">ម៉ោង</div>
            <div class="day-header-columns-wrap">
              <div
                v-for="off in selectedOfficialsList"
                :key="off.guid"
                class="day-official-header-col"
                :style="{ borderTopColor: getLeaderColor(off) }"
                :title="(off.full_name_kh || off.name) + (off.position_name ? ' (' + off.position_name + ')' : '')"
              >
                <div class="day-header-col-inner">
                  <v-avatar size="24" :color="getLeaderBgColor(off)" class="mr-1 mr-sm-2 flex-shrink-0">
                    <v-icon :icon="off.position_id === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="getLeaderColor(off)" size="14"></v-icon>
                  </v-avatar>
                  <div class="day-header-col-info">
                    <div class="day-header-col-name text-truncate">
                      {{ off.full_name_kh || off.name }}
                    </div>
                    <div class="day-header-col-pos text-truncate">
                      {{ off.position_name }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Day Hourly Grid -->
          <div class="day-grid-scroll">
            <div class="day-grid-body">
              <div class="time-gutter-col">
                <div v-for="hour in hoursOfDay" :key="hour" class="hour-marker-cell">
                  <span>{{ formatHourLabel(hour) }}</span>
                </div>
              </div>

              <!-- Columns for each official -->
              <div class="day-columns-wrap">
                <div
                  v-for="off in selectedOfficialsList"
                  :key="off.guid"
                  class="day-official-column"
                  @click="openCreateEventDialog({ date: currentDateStr, official_id: off.guid })"
                >
                  <div v-for="hour in hoursOfDay" :key="hour" class="hour-slot-line"></div>

                  <!-- Events for this official on this day -->
                  <div
                    v-for="evt in getEventsForOfficialAndDate(off.guid, currentDateStr)"
                    :key="evt.id"
                    class="week-event-card"
                    :style="getWeekEventCardStyle(evt, off)"
                    :title="getEventTooltip(evt)"
                    @click.stop="openEventDetailDialog(evt)"
                  >
                    <div class="week-event-card-inner">
                      <div class="d-flex align-center justify-space-between mb-1 min-w-0">
                        <span class="week-event-time font-mono text-truncate">
                          {{ evt.start_time }} - {{ evt.end_time }}
                        </span>
                        <div class="d-flex align-center gap-1 flex-shrink-0">
                          <span :class="['nature-tag', evt.is_personal ? 'nature-personal' : 'nature-general']">
                            {{ evt.is_personal ? 'ផ្ទាល់ខ្លួន' : 'ទូទៅ' }}
                          </span>
                          <v-icon v-if="evt.is_private" icon="mdi-lock" size="12" class="text-red flex-shrink-0"></v-icon>
                        </div>
                      </div>
                      <div class="week-event-title font-weight-bold">{{ evt.title }}</div>
                      <div v-if="getEventLocationDisplay(evt)" class="week-event-room text-truncate" :title="getEventLocationDisplay(evt)">
                        <v-icon icon="mdi-map-marker" size="12" class="mr-1 flex-shrink-0"></v-icon>
                        <span>{{ getEventLocationDisplay(evt) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- AGENDA / LIST VIEW -->
        <div v-else-if="currentViewMode === 'agenda'" class="agenda-view-container pa-4">
          <div v-if="groupedAgendaEvents.length === 0" class="text-center py-12 text-slate-500">
            <v-icon icon="mdi-calendar-blank" size="56" color="#94a3b8" class="mb-2"></v-icon>
            <div class="text-subtitle-1 font-weight-bold">មិនមានកម្មវិធីក្នុងកាលវិភាគនេះទេ</div>
            <div class="text-caption text-slate-400 mt-1">សូមចុច "+ បង្កើតកម្មវិធី" ដើម្បីបន្ថែមកម្មវិធីថ្មី</div>
          </div>

          <div v-for="group in groupedAgendaEvents" :key="group.dateStr" class="agenda-day-group mb-4">
            <!-- Date Ribbon Header -->
            <div class="agenda-date-header d-flex align-center gap-2 mb-2">
              <span class="agenda-date-daynum font-weight-bold">{{ group.dayNumber }}</span>
              <div class="d-flex align-center flex-wrap gap-2">
                <span class="agenda-date-dayname font-weight-bold text-slate-800">{{ group.dayNameKh }}</span>
                <span class="agenda-date-badge font-mono text-caption px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-weight-bold border border-blue-200">
                  ({{ group.dateFormatted }})
                </span>
                <span class="agenda-date-month text-caption text-slate-500">{{ group.monthYearKh }}</span>
              </div>
            </div>

            <!-- List of Event Cards -->
            <div class="agenda-events-grid">
              <div
                v-for="evt in group.events"
                :key="evt.id"
                class="agenda-event-card pa-3 mb-2"
                :style="getAgendaCardBorder(evt)"
                @click="openEventDetailDialog(evt)"
              >
                <div class="d-flex align-start justify-space-between gap-2">
                  <div class="d-flex align-start gap-2 gap-sm-3 min-w-0 flex-1">
                    <!-- Time pill -->
                    <div class="agenda-time-box text-center flex-shrink-0">
                      <div class="agenda-start-time font-mono font-weight-bold text-blue-900">{{ evt.start_time || '08:00' }}</div>
                      <div class="agenda-end-time font-mono text-caption text-slate-500">{{ evt.end_time || '09:00' }}</div>
                    </div>

                    <!-- Details -->
                    <div class="min-w-0 flex-1">
                      <div class="agenda-evt-title font-weight-bold text-slate-900 mb-1">
                        <v-icon v-if="evt.is_private" icon="mdi-lock" size="14" color="#ef4444" class="mr-1"></v-icon>
                        <span :class="['nature-tag mr-1', evt.is_personal ? 'nature-personal' : 'nature-general']">
                          {{ evt.is_personal ? 'ផ្ទាល់ខ្លួន' : 'កម្មវិធីទូទៅ' }}
                        </span>
                        <span>{{ evt.title }}</span>
                      </div>

                      <div class="d-flex align-center flex-wrap gap-2 mt-1">
                        <!-- Leader Badge -->
                        <span class="leader-badge-pill" :style="getLeaderBadgePillStyle(evt)">
                          <v-icon :icon="evt.is_personal ? 'mdi-shield-star' : 'mdi-account-tie'" size="12" class="mr-1"></v-icon>
                          <span>{{ evt.official?.full_name_kh || evt.leader_by }}</span>
                          <span v-if="evt.official?.position_name" class="opacity-75 ml-1">({{ evt.official.position_name }})</span>
                        </span>

                        <!-- Location -->
                        <span v-if="getEventLocationDisplay(evt)" class="location-pill text-slate-600 text-caption d-inline-flex align-center">
                          <v-icon icon="mdi-map-marker" size="12" color="#ef4444" class="mr-1 flex-shrink-0"></v-icon>
                          <span class="text-truncate" style="max-width: 220px;">{{ getEventLocationDisplay(evt) }}</span>
                          <a
                            v-if="getEventMapLink(evt)"
                            :href="getEventMapLink(evt)"
                            target="_blank"
                            class="ml-1 text-blue-600 d-inline-flex align-center text-decoration-none"
                            title="បើកមើលលើផែនទី Google Maps"
                            @click.stop
                          >
                            <v-icon icon="mdi-open-in-new" size="11"></v-icon>
                          </a>
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- Right: Status and View icon -->
                  <div class="d-flex flex-column flex-sm-row align-end align-sm-center gap-1 flex-shrink-0">
                    <span class="status-chip-clean" :class="getStatusBadgeClass(evt.status)">
                      {{ getStatusKhmer(evt.status) }}
                    </span>
                    <v-icon icon="mdi-chevron-right" size="18" color="#94a3b8" class="hidden-xs"></v-icon>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- ======================================================== -->
    <!-- DIALOG 1: GOOGLE CALENDAR QUICK EVENT CREATE / EDIT      -->
    <!-- ======================================================== -->
    <v-dialog v-model="eventDialog" max-width="760">
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon :icon="isEditing ? 'mdi-pencil-box' : 'mdi-plus-box'" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              {{ isEditing ? 'កែប្រែកម្មវិធីផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ' : 'បង្កើតកម្មវិធីផ្ទាល់ខ្លួនថ្នាក់ដឹកនាំ' }}
            </span>
          </div>
          <button type="button" class="btn-close-dialog" @click="closeEventDialog">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-3 pa-sm-5" style="max-height: 75vh; overflow-y: auto;">
          <v-row dense>
            <!-- Title -->
            <v-col cols="12">
              <label class="form-field-label">ឈ្មោះកម្មវិធី ឬកិច្ចប្រជុំ <span class="text-danger">*</span></label>
              <v-text-field
                v-model="eventForm.title"
                placeholder="ឧ. កិច្ចប្រជុំពិភាក្សាការងារជាមួយដៃគូវិនិយោគ"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
                required
              />
            </v-col>

            <!-- Leader Selector (Position 3, 4, 5) -->
            <v-col cols="12" sm="7">
              <label class="form-field-label">ថ្នាក់ដឹកនាំសាមី (Official) <span class="text-danger">*</span></label>
              <v-select
                v-model="eventForm.official_id"
                :items="officialsList"
                item-title="display_name"
                item-value="guid"
                placeholder="ជ្រើសរើសថ្នាក់ដឹកនាំ (DG, DDG, Director)..."
                variant="outlined"
                density="comfortable"
                color="#d97706"
                bg-color="#ffffff"
                theme="light"
                :readonly="officialsList.length === 1"
              >
                <template #selection="{ item }">
                  <div v-if="item" class="d-flex align-center gap-2 py-1">
                    <v-avatar size="24" :color="getOfficialPosId(item) === 3 ? '#fef3c7' : (getOfficialPosId(item) === 4 ? '#e0e7ff' : '#d1fae5')">
                      <v-icon :icon="getOfficialPosId(item) === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="getOfficialPosId(item) === 3 ? '#d97706' : (getOfficialPosId(item) === 4 ? '#4f46e5' : '#059669')" size="14"></v-icon>
                    </v-avatar>
                    <span class="font-weight-bold text-slate-900">{{ getOfficialName(item) }}</span>
                    <span v-if="getOfficialPosition(item)" class="text-caption text-slate-500">({{ getOfficialPosition(item) }})</span>
                  </div>
                </template>
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :title="getOfficialName(item)"
                    :subtitle="getOfficialSubtitle(item)"
                  >
                    <template #prepend>
                      <v-avatar size="28" :color="getOfficialPosId(item) === 3 ? '#fef3c7' : (getOfficialPosId(item) === 4 ? '#e0e7ff' : '#d1fae5')" class="mr-2">
                        <v-icon :icon="getOfficialPosId(item) === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="getOfficialPosId(item) === 3 ? '#d97706' : (getOfficialPosId(item) === 4 ? '#4f46e5' : '#059669')" size="16"></v-icon>
                      </v-avatar>
                    </template>
                  </v-list-item>
                </template>
              </v-select>
            </v-col>

            <!-- Private Event Switch -->
            <v-col cols="12" sm="5">
              <label class="form-field-label">កម្រិតភាពសម្ងាត់</label>
              <div class="pa-2 rounded border bg-white d-flex align-center justify-space-between" style="height: 48px;">
                <span class="text-caption d-flex align-center text-slate-700">
                  <v-icon :icon="eventForm.is_private ? 'mdi-lock' : 'mdi-lock-open-outline'" :color="eventForm.is_private ? '#ef4444' : '#64748b'" size="16" class="mr-1"></v-icon>
                  {{ eventForm.is_private ? 'សម្ងាត់ (Private)' : 'សាធារណៈ' }}
                </span>
                <v-switch
                  v-model="eventForm.is_private"
                  color="#ef4444"
                  hide-details
                  density="compact"
                />
              </div>
            </v-col>

            <!-- Start Date & Time -->
            <v-col cols="12" sm="6">
              <label class="form-field-label">ចាប់ផ្តើម (កាលបរិច្ឆេទ [dd/mm/yyyy] & ម៉ោង) <span class="text-danger">*</span></label>
              <AppDateTimePicker
                v-model="eventForm.start_at"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <!-- End Date & Time -->
            <v-col cols="12" sm="6">
              <label class="form-field-label">បញ្ចប់ (កាលបរិច្ឆេទ [dd/mm/yyyy] & ម៉ោង) <span class="text-danger">*</span></label>
              <AppDateTimePicker
                v-model="eventForm.end_at"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>

            <!-- Event Type -->
            <v-col cols="12">
              <label class="form-field-label">ប្រភេទកម្មវិធី</label>
              <v-select
                v-model="eventForm.event_type_id"
                :items="eventTypeOptions"
                item-title="name"
                item-value="id"
                placeholder="ជ្រើសរើសប្រភេទកម្មវិធី..."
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
                      :class="['location-toggle-btn', { active: !eventForm.is_custom_location }]"
                      @click="eventForm.is_custom_location = false"
                    >
                      <v-icon icon="mdi-format-list-bulleted" size="14" class="mr-1"></v-icon>
                      ជ្រើសរើសពីបញ្ជី (Select)
                    </button>
                    <button
                      type="button"
                      :class="['location-toggle-btn', { active: eventForm.is_custom_location }]"
                      @click="eventForm.is_custom_location = true; eventForm.location_id = null"
                    >
                      <v-icon icon="mdi-pencil-plus" size="14" class="mr-1"></v-icon>
                      បញ្ចូលទីតាំងផ្ទាល់ខ្លួន (Custom)
                    </button>
                  </div>
                </div>

                <!-- Mode 1: Select from Master Locations -->
                <div v-if="!eventForm.is_custom_location">
                  <v-row dense>
                    <v-col cols="12" md="6">
                      <label class="form-field-label">ជ្រើសរើសទីតាំង / អាគារ</label>
                      <v-select
                        v-model="eventForm.location_id"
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
                        v-model="eventForm.room"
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
                        v-model="eventForm.map_link"
                        placeholder="https://maps.google.com/?q=..."
                        variant="outlined"
                        density="comfortable"
                        color="#1e3a8a"
                        bg-color="#ffffff"
                        theme="light"
                        prepend-inner-icon="mdi-google-maps"
                        clearable
                      >
                        <template #append-inner v-if="eventForm.map_link">
                          <a :href="eventForm.map_link" target="_blank" class="text-blue text-caption d-flex align-center text-decoration-none mr-1" title="បើកមើលផែនទី">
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
                        v-model="eventForm.location_name"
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
                        v-model="eventForm.room"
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
                        v-model="eventForm.map_link"
                        placeholder="https://maps.google.com/?q=..."
                        variant="outlined"
                        density="comfortable"
                        color="#1e3a8a"
                        bg-color="#ffffff"
                        theme="light"
                        prepend-inner-icon="mdi-google-maps"
                        clearable
                      >
                        <template #append-inner v-if="eventForm.map_link">
                          <a :href="eventForm.map_link" target="_blank" class="text-blue text-caption d-flex align-center text-decoration-none mr-1" title="បើកមើលផែនទី">
                            <v-icon icon="mdi-open-in-new" size="16"></v-icon>
                          </a>
                        </template>
                      </v-text-field>
                    </v-col>
                  </v-row>
                </div>
              </div>
            </v-col>

            <!-- Other Participants Section (សមាសភាពចូលរួមបន្ថែម) -->
            <v-col cols="12">
              <div class="participant-selection-box pa-3 rounded-lg border">
                <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-2">
                  <label class="form-field-label mb-0 d-flex align-center text-slate-800 font-weight-bold">
                    <v-icon icon="mdi-account-multiple-plus-outline" size="18" color="#1e3a8a" class="mr-1"></v-icon>
                    សមាសភាពចូលរួមបន្ថែម (Other Participants)
                    <span class="participant-count-pill ml-2">{{ eventForm.participants.length }} នាក់</span>
                  </label>
                  <button
                    type="button"
                    class="btn-sub-toggle"
                    @click="showGuestInput = !showGuestInput"
                  >
                    <v-icon :icon="showGuestInput ? 'mdi-account' : 'mdi-account-plus'" size="14" class="mr-1"></v-icon>
                    {{ showGuestInput ? 'បន្ថែមមន្ត្រី ន.ម.ក.' : '+ បន្ថែមភ្ញៀវខាងក្រៅ' }}
                  </button>
                </div>

                <!-- Input Mode A: Internal Officer -->
                <div v-if="!showGuestInput" class="pa-2 bg-white rounded border mb-2">
                  <v-row dense align="center">
                    <v-col cols="12" sm="6">
                      <label class="form-field-label">ស្វែងរកមន្ត្រី ន.ម.ក.</label>
                      <v-autocomplete
                        v-model="selectedParticipantOfficer"
                        :items="usersList"
                        item-title="display_name"
                        item-value="guid"
                        return-object
                        placeholder="ស្វែងរកតាមឈ្មោះមន្ត្រី..."
                        variant="outlined"
                        density="compact"
                        color="#1e3a8a"
                        bg-color="#f8fafc"
                        theme="light"
                        clearable
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="4">
                      <label class="form-field-label">តួនាទីក្នុងកម្មវិធី</label>
                      <v-select
                        v-model="participantOfficerRole"
                        :items="roleOptions"
                        item-title="title"
                        item-value="value"
                        variant="outlined"
                        density="compact"
                        color="#1e3a8a"
                        bg-color="#f8fafc"
                        theme="light"
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="2" class="d-flex align-end mt-1 mt-sm-0">
                      <button type="button" class="btn-add-part w-100" style="height: 40px;" @click="addInternalParticipant">
                        <v-icon icon="mdi-plus" size="16" class="mr-1"></v-icon>
                        បន្ថែម
                      </button>
                    </v-col>
                  </v-row>
                </div>

                <!-- Input Mode B: External Guest -->
                <div v-else class="pa-2 bg-white rounded border mb-2">
                  <v-row dense align="center">
                    <v-col cols="12" sm="4">
                      <label class="form-field-label">ឈ្មោះភ្ញៀវខាងក្រៅ <span class="text-danger">*</span></label>
                      <v-text-field
                        v-model="guestParticipantName"
                        placeholder="ឧ. លោក យ៉ន ស៊ីដេត"
                        variant="outlined"
                        density="compact"
                        color="#1e3a8a"
                        bg-color="#f8fafc"
                        theme="light"
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="3">
                      <label class="form-field-label">តួនាទី</label>
                      <v-text-field
                        v-model="guestParticipantPosition"
                        placeholder="ឧ. នាយកប្រតិបត្តិ"
                        variant="outlined"
                        density="compact"
                        color="#1e3a8a"
                        bg-color="#f8fafc"
                        theme="light"
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="3">
                      <label class="form-field-label">ស្ថាប័ន / ក្រុមហ៊ុន</label>
                      <v-text-field
                        v-model="guestParticipantOrg"
                        placeholder="ឧ. ធនាគារជាតិនៃកម្ពុជា"
                        variant="outlined"
                        density="compact"
                        color="#1e3a8a"
                        bg-color="#f8fafc"
                        theme="light"
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="2" class="d-flex align-end mt-1 mt-sm-0">
                      <button type="button" class="btn-add-part w-100" style="height: 40px;" @click="addExternalGuestParticipant">
                        <v-icon icon="mdi-account-plus" size="16" class="mr-1"></v-icon>
                        បន្ថែមភ្ញៀវ
                      </button>
                    </v-col>
                  </v-row>
                </div>

                <!-- Participants Table / List -->
                <div v-if="eventForm.participants.length > 0" class="border rounded-lg overflow-hidden bg-white table-responsive-container">
                  <table class="serc-data-table modal-inner-table">
                    <thead>
                      <tr>
                        <th>ឈ្មោះ</th>
                        <th>តួនាទី / ស្ថាប័ន</th>
                        <th>តួនាទីក្នុងកម្មវិធី</th>
                        <th class="text-center" style="width: 50px;">លុប</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(p, idx) in eventForm.participants" :key="idx" class="data-table-row">
                        <td>
                          <div class="font-weight-bold text-slate-900">{{ p.name }}</div>
                        </td>
                        <td class="text-caption text-slate-600">
                          <div>{{ p.position || '-' }}</div>
                          <div v-if="p.organization" class="text-slate-400 font-weight-medium" style="font-size: 0.68rem;">{{ p.organization }}</div>
                        </td>
                        <td>
                          <span class="role-badge" :class="getRoleBadgeClass(p.role)">
                            {{ getRoleKhmer(p.role) }}
                          </span>
                        </td>
                        <td class="text-center">
                          <button
                            type="button"
                            class="btn-action-icon text-red"
                            title="ដកចេញ"
                            @click="removeParticipant(idx)"
                          >
                            <v-icon icon="mdi-close" size="14"></v-icon>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-else class="text-center py-2 text-caption text-slate-400 bg-white rounded border">
                  មិនទាន់មានសមាសភាពចូលរួមបន្ថែមនៅឡើយទេ
                </div>
              </div>
            </v-col>

            <!-- Description -->
            <v-col cols="12">
              <label class="form-field-label">ខ្លឹមសារ ឬកំណត់សម្គាល់នៃកាលវិភាគ</label>
              <v-textarea
                v-model="eventForm.description"
                placeholder="បញ្ចូលព័ត៌មានលម្អិត..."
                rows="3"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                theme="light"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button type="button" class="btn-dialog-cancel" @click="closeEventDialog">បោះបង់</button>
          <button type="button" class="btn-dialog-submit" :disabled="saving" @click="savePersonalEvent">
            <v-icon icon="mdi-content-save" class="mr-1"></v-icon>
            {{ isEditing ? 'រក្សាទុកការកែប្រែ' : 'បង្កើតកម្មវិធី' }}
          </button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG 2: GOOGLE CALENDAR EVENT DETAIL POPOVER CARD      -->
    <!-- ======================================================== -->
    <v-dialog v-model="detailDialog" max-width="500">
      <v-card v-if="selectedEvent" class="dialog-rounded-card" theme="light">
        <!-- Colored Header Bar matching leader color -->
        <div class="px-4 py-3 text-white d-flex align-center justify-space-between" :style="getEventDetailHeaderStyle(selectedEvent)">
          <div class="d-flex align-center min-w-0 mr-2">
            <v-icon :icon="selectedEvent.is_private ? 'mdi-lock' : (selectedEvent.is_personal ? 'mdi-shield-star' : 'mdi-office-building')" size="20" class="mr-2 flex-shrink-0"></v-icon>
            <span class="font-weight-bold text-truncate" style="max-width: 360px;">
              {{ selectedEvent.title }}
            </span>
          </div>
          <div class="d-flex align-center gap-1 flex-shrink-0">
            <button
              v-if="canEditEvent(selectedEvent)"
              type="button"
              class="btn-icon-white"
              title="កែប្រែកម្មវិធី"
              @click="editEventFromDetail(selectedEvent)"
            >
              <v-icon icon="mdi-pencil" size="16"></v-icon>
            </button>
            <button
              v-if="canDeleteEvent(selectedEvent)"
              type="button"
              class="btn-icon-white"
              title="លុបកម្មវិធី"
              @click="deleteEventFromDetail(selectedEvent)"
            >
              <v-icon icon="mdi-delete" size="16"></v-icon>
            </button>
            <button type="button" class="btn-icon-white" title="បិទ" @click="closeDetailDialog">
              <v-icon icon="mdi-close" size="16"></v-icon>
            </button>
          </div>
        </div>

        <v-card-text class="pa-3 pa-sm-4">
          <!-- Nature & Privacy Banner -->
          <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-3">
            <span :class="['nature-tag', selectedEvent.is_personal ? 'nature-personal' : 'nature-general']" style="font-size: 0.75rem; padding: 0.2rem 0.6rem;">
              <v-icon :icon="selectedEvent.is_personal ? 'mdi-shield-star' : 'mdi-office-building'" size="14" class="mr-1"></v-icon>
              {{ selectedEvent.is_personal ? 'កាលវិភាគផ្ទាល់ខ្លួន (Personal Event)' : 'កម្មវិធីទូទៅរបស់អង្គភាព (General Event)' }}
            </span>
            <span :class="['text-caption font-weight-bold d-flex align-center', selectedEvent.is_private ? 'text-red-700' : 'text-emerald-700']">
              <v-icon :icon="selectedEvent.is_private ? 'mdi-lock' : 'mdi-earth'" size="14" class="mr-1"></v-icon>
              {{ selectedEvent.is_private ? 'សម្ងាត់ (Private)' : 'សាធារណៈ (Public)' }}
            </span>
          </div>

          <!-- Official / Leader Info -->
          <div class="pa-3 rounded-lg bg-amber-50 border border-amber-200 d-flex align-center mb-3">
            <v-avatar size="36" color="#ffffff" class="mr-3 border shadow-sm">
              <v-icon :icon="selectedEvent.official?.position_id === 3 ? 'mdi-crown' : 'mdi-account-tie'" color="#d97706" size="20"></v-icon>
            </v-avatar>
            <div>
              <div class="font-weight-bold text-slate-900">
                {{ selectedEvent.official?.full_name_kh || selectedEvent.official?.name || selectedEvent.leader_by }}
              </div>
              <div class="text-caption text-amber-800 font-weight-medium">
                {{ selectedEvent.official?.position_name || 'ថ្នាក់ដឹកនាំ' }}
              </div>
            </div>
          </div>

          <!-- Date & Time -->
          <div class="d-flex align-center mb-2">
            <v-icon icon="mdi-calendar-clock" size="20" color="#1e3a8a" class="mr-2"></v-icon>
            <div>
              <div class="font-weight-bold text-slate-800 d-flex align-center flex-wrap gap-2">
                <span>{{ formatDateKh(selectedEvent.start_at) }}</span>
                <span class="font-mono text-caption px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-weight-bold border border-blue-200">
                  ({{ formatDateDMY(selectedEvent.start_at) }})
                </span>
              </div>
              <div class="text-caption text-slate-500 font-mono mt-0.5">
                {{ formatTime(selectedEvent.start_at) }} – {{ formatTime(selectedEvent.end_at) }}
              </div>
            </div>
          </div>

          <!-- Location -->
          <div v-if="getEventLocationDisplay(selectedEvent)" class="d-flex align-center flex-wrap gap-2 mb-2">
            <div class="d-flex align-center">
              <v-icon icon="mdi-map-marker" size="18" color="#ef4444" class="mr-2"></v-icon>
              <span class="text-slate-800 font-weight-medium">
                {{ getEventLocationDisplay(selectedEvent) }}
              </span>
            </div>
            <a
              v-if="getEventMapLink(selectedEvent)"
              :href="getEventMapLink(selectedEvent)"
              target="_blank"
              class="map-link-btn"
              title="បើកមើលទីតាំងលើ Google Maps"
            >
              <v-icon icon="mdi-google-maps" size="14" class="mr-1" color="#ea4335"></v-icon>
              <span>ផែនទី (Google Maps)</span>
              <v-icon icon="mdi-open-in-new" size="12" class="ml-1"></v-icon>
            </a>
          </div>

          <!-- Participants List (for General & Personal Events) -->
          <div v-if="selectedEvent.participants && selectedEvent.participants.length > 0" class="mb-3">
            <div class="text-caption font-weight-bold text-slate-700 mb-1 d-flex align-center justify-space-between">
              <div class="d-flex align-center">
                <v-icon icon="mdi-account-group" size="15" color="#1e3a8a" class="mr-1"></v-icon>
                សមាសភាពចូលរួម ({{ selectedEvent.participants.length }} រូប)
              </div>
            </div>
            <div class="pa-2 bg-slate-50 rounded border d-flex flex-wrap gap-1 max-h-36 overflow-y-auto">
              <span
                v-for="p in selectedEvent.participants"
                :key="p.id || p.user_id || p.name"
                class="participant-mini-chip"
              >
                <span class="role-badge" :class="getRoleBadgeClass(p.role)">{{ getRoleKhmer(p.role) }}</span>
                <span class="font-weight-medium text-caption text-slate-900">{{ p.name || p.display_name }}</span>
                <span v-if="p.position" class="text-slate-500 text-caption opacity-75">({{ p.position }})</span>
              </span>
            </div>
          </div>

          <!-- Description -->
          <div v-if="selectedEvent.description" class="pa-3 bg-slate-50 rounded border text-slate-700 text-body-2">
            {{ selectedEvent.description }}
          </div>
        </v-card-text>

        <div class="pa-3 border-t bg-slate-50 d-flex justify-end">
          <button type="button" class="btn-dialog-cancel" @click="closeDetailDialog">បិទ</button>
        </div>
      </v-card>
    </v-dialog>

    <!-- ======================================================== -->
    <!-- DIALOG 3: PERMISSION BY PERSON (POSITION 3, 4, 5)        -->
    <!-- ======================================================== -->
    <v-dialog v-model="permissionsDialog" max-width="720">
      <v-card class="dialog-rounded-card" theme="light">
        <div class="dialog-header-gradient px-4 py-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <v-icon icon="mdi-shield-account" color="#f59e0b" class="mr-2"></v-icon>
            <span class="dialog-title-text font-weight-bold">
              គ្រប់គ្រងសិទ្ធិកាលវិភាគតាមថ្នាក់ដឹកនាំ (Permissions by Official)
            </span>
          </div>
          <button type="button" class="btn-close-dialog" @click="closePermissionsDialog">
            <v-icon icon="mdi-close" size="18"></v-icon>
          </button>
        </div>

        <v-card-text class="pa-3 pa-sm-5">
          <!-- Choose Target Leader from Position 3, 4, 5 -->
          <div class="mb-4">
            <label class="form-field-label">ជ្រើសរើសថ្នាក់ដឹកនាំសាមី (Official with Position in 3, 4, 5)</label>
            <v-select
              v-model="permTargetOfficialGuid"
              :items="officialsList"
              item-title="display_name"
              item-value="guid"
              variant="outlined"
              density="comfortable"
              color="#d97706"
              bg-color="#ffffff"
              theme="light"
              @update:model-value="onPermTargetOfficialChanged"
            >
              <template #selection="{ item }">
                <div v-if="item" class="d-flex align-center gap-2 py-1">
                  <v-avatar size="24" :color="getOfficialPosId(item) === 3 ? '#fef3c7' : (getOfficialPosId(item) === 4 ? '#e0e7ff' : '#d1fae5')">
                    <v-icon :icon="getOfficialPosId(item) === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="getOfficialPosId(item) === 3 ? '#d97706' : (getOfficialPosId(item) === 4 ? '#4f46e5' : '#059669')" size="14"></v-icon>
                  </v-avatar>
                  <span class="font-weight-bold text-slate-900">{{ getOfficialName(item) }}</span>
                  <span v-if="getOfficialPosition(item)" class="text-caption text-slate-500">({{ getOfficialPosition(item) }})</span>
                </div>
              </template>
              <template #item="{ props, item }">
                <v-list-item
                  v-bind="props"
                  :title="getOfficialName(item)"
                  :subtitle="getOfficialSubtitle(item)"
                >
                  <template #prepend>
                    <v-avatar size="28" :color="getOfficialPosId(item) === 3 ? '#fef3c7' : (getOfficialPosId(item) === 4 ? '#e0e7ff' : '#d1fae5')" class="mr-2">
                      <v-icon :icon="getOfficialPosId(item) === 3 ? 'mdi-crown' : 'mdi-account-tie'" :color="getOfficialPosId(item) === 3 ? '#d97706' : (getOfficialPosId(item) === 4 ? '#4f46e5' : '#059669')" size="16"></v-icon>
                    </v-avatar>
                  </template>
                </v-list-item>
              </template>
            </v-select>
          </div>

          <!-- Leader Profile Card Banner -->
          <div v-if="selectedOfficialForPerm" class="pa-3 rounded-lg bg-amber-50 border border-amber-200 d-flex align-center justify-space-between mb-4">
            <div class="d-flex align-center">
              <v-avatar size="40" color="#ffffff" class="mr-3 border shadow-sm">
                <v-icon :icon="selectedOfficialForPerm.position_id === 3 ? 'mdi-crown' : 'mdi-account-tie'" color="#d97706" size="22"></v-icon>
              </v-avatar>
              <div>
                <div class="font-weight-bold text-slate-900">{{ selectedOfficialForPerm.full_name_kh }}</div>
                <div class="text-caption text-amber-800 font-weight-medium">
                  {{ selectedOfficialForPerm.position_name }} | {{ selectedOfficialForPerm.department_name || 'ថ្នាក់ដឹកនាំ' }}
                </div>
              </div>
            </div>

            <!-- Add Delegate Button -->
            <button class="btn-primary-action" @click="showAddDelegateForm = !showAddDelegateForm">
              <v-icon :icon="showAddDelegateForm ? 'mdi-minus-circle' : 'mdi-plus-circle'" size="16" class="mr-1"></v-icon>
              {{ showAddDelegateForm ? 'បិទទម្រង់' : 'ចាត់តាំងជំនួយការថ្មី' }}
            </button>
          </div>

          <!-- Add Delegate Inline Form -->
          <v-expand-transition>
            <div v-if="showAddDelegateForm" class="pa-4 mb-4 rounded-lg border bg-slate-50">
              <div class="font-weight-bold text-slate-900 text-subtitle-2 mb-3">
                <v-icon icon="mdi-account-plus" color="#1e3a8a" class="mr-1"></v-icon>
                ចាត់តាំងមន្ត្រី/លេខា ឱ្យគ្រប់គ្រងកាលវិភាគរបស់ថ្នាក់ដឹកនាំរូបនេះ
              </div>

              <v-row dense>
                <v-col cols="12">
                  <label class="form-field-label">ជ្រើសរើសមន្ត្រី / ជំនួយការ (User / Assistant) <span class="text-danger">*</span></label>
                  <v-autocomplete
                    v-model="newDelegateForm.user_id"
                    :items="usersList"
                    item-title="display_name"
                    item-value="guid"
                    placeholder="ស្វែងរកតាមឈ្មោះ ឬអ៊ីមែល..."
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#ffffff"
                    theme="light"
                    clearable
                  />
                </v-col>

                <v-col cols="12" class="my-1">
                  <label class="form-field-label">សិទ្ធិប្រតិបត្តិការដែលត្រូវប្រគល់ជូន (Permissions Granted)</label>
                  <div class="pa-3 rounded border bg-white">
                    <v-row dense>
                      <v-col cols="6">
                        <v-checkbox v-model="newDelegateForm.can_create" label="បង្កើតកម្មវិធី (Can Create)" color="#1e3a8a" hide-details density="compact" />
                      </v-col>
                      <v-col cols="6">
                        <v-checkbox v-model="newDelegateForm.can_edit" label="កែប្រែកម្មវិធី (Can Edit)" color="#1e3a8a" hide-details density="compact" />
                      </v-col>
                      <v-col cols="6">
                        <v-checkbox v-model="newDelegateForm.can_delete" label="លុបកម្មវិធី (Can Delete)" color="#ef4444" hide-details density="compact" />
                      </v-col>
                      <v-col cols="6">
                        <v-checkbox v-model="newDelegateForm.can_view_private" label="មើលកម្មវិធីសម្ងាត់ (View Private)" color="#7c3aed" hide-details density="compact" />
                      </v-col>
                    </v-row>
                  </div>
                </v-col>

                <v-col cols="12" sm="8">
                  <label class="form-field-label">កំណត់ចំណាំ (Note)</label>
                  <v-text-field
                    v-model="newDelegateForm.note"
                    placeholder="ឧ. ជំនួយការផ្ទាល់ ឬលេខាធិការដ្ឋាន"
                    variant="outlined"
                    density="comfortable"
                    color="#1e3a8a"
                    bg-color="#ffffff"
                    theme="light"
                  />
                </v-col>

                <v-col cols="12" sm="4" class="d-flex align-end pb-1">
                  <button class="btn-dialog-submit w-100" :disabled="savingDelegate" @click="saveNewDelegate">
                    <v-icon icon="mdi-check" class="mr-1"></v-icon>
                    ប្រគល់សិទ្ធិ
                  </button>
                </v-col>
              </v-row>
            </div>
          </v-expand-transition>

          <!-- Delegates Table for this Official -->
          <div class="text-caption font-weight-bold text-slate-800 mb-2">
            បញ្ជីជំនួយការ/លេខាធិការដ្ឋាន ដែលមានសិទ្ធិគ្រប់គ្រងកាលវិភាគរបស់ថ្នាក់ដឹកនាំរូបនេះ ({{ officialDelegatesList.length }} នាក់)
          </div>

          <div class="table-responsive-container border rounded-lg">
            <table class="serc-data-table">
              <thead>
                <tr>
                  <th>អ្នកទទួលសិទ្ធិ (Delegate)</th>
                  <th class="text-center">សិទ្ធិប្រតិបត្តិការ</th>
                  <th>កំណត់ចំណាំ</th>
                  <th class="text-center">ស្ថានភាព</th>
                  <th class="text-center" style="width: 80px;">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loadingDelegates">
                  <td colspan="5" class="text-center py-6 text-slate-500">
                    <v-progress-circular indeterminate color="#1e3a8a" size="24" class="mr-2"></v-progress-circular>
                    កំពុងផ្ទុកសិទ្ធិ...
                  </td>
                </tr>
                <tr v-else-if="officialDelegatesList.length === 0">
                  <td colspan="5" class="text-center py-6 text-slate-500">
                    <v-icon icon="mdi-shield-off-outline" size="30" color="#94a3b8" class="mb-1"></v-icon>
                    <div>មិនទាន់មានជំនួយការណាត្រូវបានចាត់តាំងនៅឡើយទេ</div>
                    <div class="text-caption text-slate-400">ចុច "ចាត់តាំងជំនួយការថ្មី" ដើម្បីប្រគល់សិទ្ធិ</div>
                  </td>
                </tr>
                <tr v-for="d in officialDelegatesList" :key="d.id" class="data-table-row">
                  <td>
                    <div class="font-weight-bold text-slate-900">{{ d.user_name }}</div>
                    <div class="text-caption text-slate-500 font-mono">{{ d.user_email || d.user_code || '-' }}</div>
                  </td>
                  <td class="text-center">
                    <div class="d-flex flex-wrap justify-center gap-1">
                      <span v-if="d.can_create" class="perm-pill perm-green" title="អាចបង្កើត">បង្កើត</span>
                      <span v-if="d.can_edit" class="perm-pill perm-blue" title="អាចកែប្រែ">កែប្រែ</span>
                      <span v-if="d.can_delete" class="perm-pill perm-red" title="អាចលុប">លុប</span>
                      <span v-if="d.can_view_private" class="perm-pill perm-purple" title="មើលកម្មវិធីសម្ងាត់">សម្ងាត់</span>
                    </div>
                  </td>
                  <td class="text-caption text-slate-600">{{ d.note || '-' }}</td>
                  <td class="text-center">
                    <span :class="['status-chip', d.is_active ? 'badge-confirmed' : 'badge-completed']">
                      <span class="dot-indicator"></span>
                      <span>{{ d.is_active ? 'សកម្ម' : 'អសកម្ម' }}</span>
                    </span>
                  </td>
                  <td class="text-center">
                    <button class="btn-action-icon text-red" title="ដកសិទ្ធិ (Revoke)" @click="revokeDelegate(d.id)">
                      <v-icon icon="mdi-trash-can-outline" size="16"></v-icon>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </v-card-text>

        <div class="dialog-footer-bar">
          <button type="button" class="btn-dialog-cancel" @click="closePermissionsDialog">បិទ</button>
        </div>
      </v-card>
    </v-dialog>

    <!-- Notification Toast -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500" location="top right">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import AdminHeader from '@/components/AdminHeader.vue'
import AppDateTimePicker from '@/components/AppDateTimePicker.vue'
import useAuthStore from '@/stores/auth'
import eventApi from '@/services/api'

const router = useRouter()
const authStore = useAuthStore()

// Responsive Breakpoint State
const isMobile = ref(typeof window !== 'undefined' ? window.innerWidth < 960 : false)
const isSmallScreen = ref(typeof window !== 'undefined' ? window.innerWidth < 600 : false)

const handleResize = () => {
  if (typeof window === 'undefined') return
  const w = window.innerWidth
  isMobile.value = w < 960
  isSmallScreen.value = w < 600
}

// State
const loading = ref(false)
const saving = ref(false)
const savingDelegate = ref(false)
const loadingDelegates = ref(false)
const sidebarOpen = ref(typeof window !== 'undefined' ? window.innerWidth >= 960 : true)
const searchQuery = ref('')
const leaderFilterQuery = ref('')
const showPrivateEvents = ref(true)

// Calendar Current Date & View Mode
const currentDate = ref(new Date())
const currentViewMode = ref('month') // 'month' | 'week' | 'day' | 'agenda'
const miniCurrentMonth = ref(new Date())

// Raw Collections
const eventsList = ref([])
const officialsList = ref([])
const usersList = ref([])
const locationOptions = ref([])
const eventTypeOptions = ref([])
const selectedOfficialGuids = ref([])
const activePositionGroup = ref('all') // 'all' | 'dg' | 'ddg' | 'dir'
const activeNatureFilter = ref('all') // 'all' | 'general' | 'personal'

const natureFilterTabs = [
  { key: 'all', label: 'ទាំងអស់', icon: 'mdi-calendar-multiple' },
  { key: 'general', label: 'កម្មវិធីទូទៅ', icon: 'mdi-office-building-outline' },
  { key: 'personal', label: 'ផ្ទាល់ខ្លួន', icon: 'mdi-shield-star-outline' },
]

const getNatureCount = (key) => {
  if (key === 'general') {
    return eventsList.value.filter(e => !e.is_personal).length
  }
  if (key === 'personal') {
    return eventsList.value.filter(e => e.is_personal).length
  }
  return eventsList.value.length
}

const openDayOverflowDialog = (dateStr) => {
  if (dateStr) {
    currentDate.value = new Date(dateStr)
  }
  currentViewMode.value = 'day'
}

const getRoleKhmer = (role) => {
  switch (role) {
    case 'chairperson': return 'អធិបតី'
    case 'organizer': return 'អ្នករៀបចំ'
    case 'speaker': return 'វាគ្មិន'
    case 'secretary': return 'លេខាធិការ'
    case 'guest': return 'ភ្ញៀវកិត្តិយស'
    default: return 'អ្នកចូលរួម'
  }
}

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'chairperson': return 'role-chair'
    case 'organizer': return 'role-organizer'
    case 'speaker': return 'role-speaker'
    case 'secretary': return 'role-secretary'
    case 'guest': return 'role-guest'
    default: return 'role-participant'
  }
}

const roleOptions = [
  { title: 'អ្នកចូលរួម (Participant)', value: 'participant' },
  { title: 'អ្នករៀបចំ (Organizer)', value: 'organizer' },
  { title: 'វាគ្មិន (Speaker)', value: 'speaker' },
  { title: 'លេខាធិការ (Secretary)', value: 'secretary' },
  { title: 'ភ្ញៀវកិត្តិយស (Guest)', value: 'guest' },
]

// Dialogs
const eventDialog = ref(false)
const detailDialog = ref(false)
const permissionsDialog = ref(false)
const showAddDelegateForm = ref(false)
const isEditing = ref(false)
const editingEventId = ref(null)
const selectedEvent = ref(null)

// Permission Dialog State
const permTargetOfficialGuid = ref(null)
const officialDelegatesList = ref([])
const newDelegateForm = reactive({
  user_id: '',
  can_create: true,
  can_edit: true,
  can_delete: false,
  can_view_private: true,
  note: '',
})

// Event Form State
const eventForm = reactive({
  title: '',
  official_id: null,
  is_private: false,
  start_at: '',
  end_at: '',
  location_id: null,
  location_name: '',
  room: '',
  map_link: '',
  is_custom_location: false,
  event_type_id: null,
  description: '',
  participants: [],
})

// Participant Form Temp States
const selectedParticipantOfficer = ref(null)
const participantOfficerRole = ref('participant')
const showGuestInput = ref(false)
const guestParticipantName = ref('')
const guestParticipantPosition = ref('')
const guestParticipantOrg = ref('')

// View Modes
const viewModes = [
  { key: 'month', label: 'ខែ (Month)', shortLabel: 'ខែ' },
  { key: 'week', label: 'សប្តាហ៍ (Week)', shortLabel: 'សប្តាហ៍' },
  { key: 'day', label: 'ថ្ងៃ (Day)', shortLabel: 'ថ្ងៃ' },
  { key: 'agenda', label: 'របៀបវារៈ (Agenda)', shortLabel: 'របៀបវារៈ' },
]

// Khmer Months & Days lookup
const monthDayHeaders = [
  { full: 'ចន្ទ', short: 'ច' },
  { full: 'អង្គារ', short: 'អ' },
  { full: 'ពុធ', short: 'ព' },
  { full: 'ព្រហស្បតិ៍', short: 'ព្រ' },
  { full: 'សុក្រ', short: 'សុ' },
  { full: 'សៅរ៍', short: 'ស' },
  { full: 'អាទិត្យ', short: 'អា' },
]

// Position Category Tabs
const positionTabs = [
  { key: 'all', label: 'ទាំងអស់' },
  { key: 'dg', label: 'ឯ.ឧ អគ្គនាយក' },
  { key: 'ddg', label: 'អគ្គនាយករង' },
  { key: 'dir', label: 'ប្រធាននាយកដ្ឋាន' },
]

// Khmer Months & Days lookup
const khmerMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ']
const englishMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const khmerWeekdays = ['ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍']
const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

const toKhmerNum = (num) => {
  if (num === null || num === undefined) return ''
  return String(num).split('').map(ch => {
    const p = parseInt(ch, 10)
    return isNaN(p) ? ch : khmerNumerals[p]
  }).join('')
}

// Snackbar
const snackbar = reactive({ show: false, text: '', color: 'success' })
const showToast = (text, color = 'success') => {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

// Date helpers
const formatDateToYMD = (d) => {
  if (!d) return ''
  const dateObj = typeof d === 'string' ? new Date(d) : d
  if (isNaN(dateObj.getTime())) return ''
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Standardized DD/MM/YYYY date formatter
const formatDateDMY = (dateInput) => {
  if (!dateInput) return '-'
  try {
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) return '-'
      const day = String(dateInput.getDate()).padStart(2, '0')
      const month = String(dateInput.getMonth() + 1).padStart(2, '0')
      const year = dateInput.getFullYear()
      return `${day}/${month}/${year}`
    }
    const s = String(dateInput).trim()
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (m) {
      return `${m[3]}/${m[2]}/${m[1]}`
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
      return s
    }
    const d = new Date(s)
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0')
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const year = d.getFullYear()
      return `${day}/${month}/${year}`
    }
    return s
  } catch (e) {
    return String(dateInput)
  }
}

const currentDateStr = computed(() => {
  const d = currentDate.value
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const isSameDate = (d1, d2) => {
  if (!d1 || !d2) return false
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate()
}

// Topbar Current Period Labels
const currentPeriodLabelKhmer = computed(() => {
  const d = currentDate.value
  const m = khmerMonths[d.getMonth()]
  const y = toKhmerNum(d.getFullYear())
  if (currentViewMode.value === 'day') {
    return `${khmerWeekdays[d.getDay()]} (${formatDateDMY(d)})`
  }
  return `ខែ${m} ឆ្នាំ${y}`
})

const currentPeriodLabelEnglish = computed(() => {
  const d = currentDate.value
  const m = englishMonths[d.getMonth()]
  const y = d.getFullYear()
  if (currentViewMode.value === 'day') {
    return `${d.toLocaleDateString('en-US', { weekday: 'long' })}, ${formatDateDMY(d)}`
  }
  if (currentViewMode.value === 'week') {
    const dCopy = new Date(currentDate.value)
    const day = dCopy.getDay()
    const diff = dCopy.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(dCopy.setDate(diff))
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    return `(${formatDateDMY(monday)} – ${formatDateDMY(sunday)})`
  }
  return `${m} ${y}`
})

// Mini Calendar Month Label
const miniMonthLabel = computed(() => {
  const d = miniCurrentMonth.value
  return `ខែ${khmerMonths[d.getMonth()]} ${toKhmerNum(d.getFullYear())}`
})

// Mini Calendar Days
const miniCalendarDays = computed(() => {
  const d = miniCurrentMonth.value
  const year = d.getFullYear()
  const month = d.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // Start with Sunday
  const startDay = firstDayOfMonth.getDay()
  const days = []

  // Preceding month days
  for (let i = startDay - 1; i >= 0; i--) {
    const prevD = new Date(year, month, -i)
    days.push({
      date: prevD,
      dayNumber: prevD.getDate(),
      dateStr: formatDateToYMD(prevD),
      isCurrentMonth: false,
      isToday: isSameDate(prevD, new Date()),
    })
  }

  // Current month days
  for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
    const curD = new Date(year, month, i)
    days.push({
      date: curD,
      dayNumber: i,
      dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`,
      isCurrentMonth: true,
      isToday: isSameDate(curD, new Date()),
    })
  }

  // Next month filling
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const nextD = new Date(year, month + 1, i)
    days.push({
      date: nextD,
      dayNumber: i,
      dateStr: formatDateToYMD(nextD),
      isCurrentMonth: false,
      isToday: isSameDate(nextD, new Date()),
    })
  }

  return days
})

// Navigation Handlers
const goToToday = () => {
  currentDate.value = new Date()
  miniCurrentMonth.value = new Date()
}

const prevPeriod = () => {
  const d = new Date(currentDate.value)
  if (currentViewMode.value === 'month') {
    d.setMonth(d.getMonth() - 1)
  } else if (currentViewMode.value === 'week') {
    d.setDate(d.getDate() - 7)
  } else {
    d.setDate(d.getDate() - 1)
  }
  currentDate.value = d
  miniCurrentMonth.value = new Date(d)
}

const nextPeriod = () => {
  const d = new Date(currentDate.value)
  if (currentViewMode.value === 'month') {
    d.setMonth(d.getMonth() + 1)
  } else if (currentViewMode.value === 'week') {
    d.setDate(d.getDate() + 7)
  } else {
    d.setDate(d.getDate() + 1)
  }
  currentDate.value = d
  miniCurrentMonth.value = new Date(d)
}

const miniPrevMonth = () => {
  const d = new Date(miniCurrentMonth.value)
  d.setMonth(d.getMonth() - 1)
  miniCurrentMonth.value = d
}

const miniNextMonth = () => {
  const d = new Date(miniCurrentMonth.value)
  d.setMonth(d.getMonth() + 1)
  miniCurrentMonth.value = d
}

const onSelectDateFromMini = (date) => {
  currentDate.value = new Date(date)
  if (isMobile.value) {
    sidebarOpen.value = false
  }
}

// Officials Filtering
const filteredOfficialsList = computed(() => {
  let list = officialsList.value

  if (activePositionGroup.value !== 'all') {
    list = list.filter(o => o.position_group === activePositionGroup.value)
  }

  if (leaderFilterQuery.value.trim()) {
    const q = leaderFilterQuery.value.toLowerCase()
    list = list.filter(o =>
      (o.full_name_kh && o.full_name_kh.toLowerCase().includes(q)) ||
      (o.name && o.name.toLowerCase().includes(q)) ||
      (o.position_name && o.position_name.toLowerCase().includes(q))
    )
  }

  return list
})

const selectedOfficialsList = computed(() => {
  return officialsList.value.filter(o => selectedOfficialGuids.value.includes(o.guid))
})

const selectAllOfficials = () => {
  selectedOfficialGuids.value = officialsList.value.map(o => o.guid)
}

const clearAllOfficials = () => {
  selectedOfficialGuids.value = []
}

const toggleOfficialSelection = (guid) => {
  const idx = selectedOfficialGuids.value.indexOf(guid)
  if (idx >= 0) {
    selectedOfficialGuids.value.splice(idx, 1)
  } else {
    selectedOfficialGuids.value.push(guid)
  }
}

// Colors for Officials (DG = Amber/Gold, DDG = Royal Indigo, Director = Emerald)
const getLeaderColor = (off) => {
  if (!off) return '#1e3a8a'
  if (off.position_id === 3) return '#d97706' // DG
  if (off.position_id === 4) return '#4f46e5' // DDG
  return '#059669' // Director
}

const getLeaderBgColor = (off) => {
  if (!off) return '#eff6ff'
  if (off.position_id === 3) return '#fef3c7'
  if (off.position_id === 4) return '#e0e7ff'
  return '#d1fae5'
}

const getLeaderCheckboxStyle = (off) => {
  const color = getLeaderColor(off)
  const isSelected = selectedOfficialGuids.value.includes(off.guid)
  return {
    backgroundColor: isSelected ? color : '#ffffff',
    borderColor: color,
  }
}

const getPosBadgeClass = (posId) => {
  if (posId === 3) return 'pos-dg'
  if (posId === 4) return 'pos-ddg'
  return 'pos-dir'
}

// Helpers for v-select item & selection rendering (Vuetify 4 compatible)
const getOfficialName = (item) => {
  if (!item) return ''
  const o = item.raw || item
  return o.full_name_kh || o.display_name || o.name || ''
}

const getOfficialPosition = (item) => {
  if (!item) return ''
  const o = item.raw || item
  return o.position_name || ''
}

const getOfficialPosId = (item) => {
  if (!item) return 5
  const o = item.raw || item
  return Number(o.position_id) || 5
}

const getOfficialSubtitle = (item) => {
  if (!item) return ''
  const o = item.raw || item
  const pos = o.position_name || ''
  const dept = o.department_name ? ` - ${o.department_name}` : ''
  return `${pos}${dept}`
}

// Month Grid Calculation (Monday to Sunday)
const monthCalendarCells = computed(() => {
  const d = currentDate.value
  const year = d.getFullYear()
  const month = d.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // Monday = 0, Sunday = 6
  let firstDayIndex = firstDayOfMonth.getDay() - 1
  if (firstDayIndex === -1) firstDayIndex = 6

  const cells = []

  // Preceding month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevD = new Date(year, month, -i)
    cells.push({
      date: prevD,
      dayNumber: prevD.getDate(),
      dateStr: formatDateToYMD(prevD),
      isCurrentMonth: false,
      isToday: isSameDate(prevD, new Date()),
      isWeekend: prevD.getDay() === 0 || prevD.getDay() === 6,
    })
  }

  // Current month
  for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
    const curD = new Date(year, month, i)
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    cells.push({
      date: curD,
      dayNumber: i,
      dateStr,
      isCurrentMonth: true,
      isToday: isSameDate(curD, new Date()),
      isWeekend: curD.getDay() === 0 || curD.getDay() === 6,
    })
  }

  // Remaining to fill full rows (multiples of 7)
  const remainder = cells.length % 7
  if (remainder !== 0) {
    const toAdd = 7 - remainder
    for (let i = 1; i <= toAdd; i++) {
      const nextD = new Date(year, month + 1, i)
      cells.push({
        date: nextD,
        dayNumber: i,
        dateStr: formatDateToYMD(nextD),
        isCurrentMonth: false,
        isToday: isSameDate(nextD, new Date()),
        isWeekend: nextD.getDay() === 0 || nextD.getDay() === 6,
      })
    }
  }

  return cells
})

// Week Days (7 Days Mon - Sun of the current week)
const currentWeekDays = computed(() => {
  const d = new Date(currentDate.value)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Adjust for Monday
  const monday = new Date(d.setDate(diff))

  const weekDays = []
  const khNames = ['ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍', 'អាទិត្យ']

  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday)
    cur.setDate(cur.getDate() + i)
    const dateStr = formatDateToYMD(cur)
    weekDays.push({
      date: cur,
      dayNumber: cur.getDate(),
      dayNameKh: khNames[i],
      dateStr,
      dateFormatted: formatDateDMY(cur),
      isToday: isSameDate(cur, new Date()),
    })
  }
  return weekDays
})

// Hours of Day (07:00 to 19:00)
const hoursOfDay = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]

const formatHourLabel = (h) => {
  return `${String(h).padStart(2, '0')}:00`
}

// Events Query & Filtering
const filteredEvents = computed(() => {
  let list = eventsList.value

  // Nature filter (All / General / Personal)
  if (activeNatureFilter.value === 'general') {
    list = list.filter(e => !e.is_personal)
  } else if (activeNatureFilter.value === 'personal') {
    list = list.filter(e => e.is_personal)
  }

  // Official filter
  if (selectedOfficialGuids.value.length > 0) {
    list = list.filter(e => {
      if (e.official_id && selectedOfficialGuids.value.includes(e.official_id)) return true
      if (Array.isArray(e.official_ids) && e.official_ids.some(g => selectedOfficialGuids.value.includes(g))) return true
      return false
    })
  }

  // Private filter
  if (!showPrivateEvents.value) {
    list = list.filter(e => !e.is_private)
  }

  // Search filter
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(e =>
      (e.title && e.title.toLowerCase().includes(q)) ||
      (e.description && e.description.toLowerCase().includes(q)) ||
      (e.official?.full_name_kh && e.official.full_name_kh.toLowerCase().includes(q)) ||
      (e.leader_by && e.leader_by.toLowerCase().includes(q))
    )
  }

  return list
})

const getEventsForDate = (dateStr) => {
  return filteredEvents.value.filter(e => {
    const evtDate = e.date || (e.start_at ? e.start_at.slice(0, 10) : '')
    return evtDate === dateStr
  })
}

const getEventsForOfficialAndDate = (officialGuid, dateStr) => {
  return filteredEvents.value.filter(e => {
    const evtDate = e.date || (e.start_at ? e.start_at.slice(0, 10) : '')
    const matchesOfficial = e.official_id === officialGuid ||
      (Array.isArray(e.official_ids) && e.official_ids.includes(officialGuid))
    return evtDate === dateStr && matchesOfficial
  })
}

// Grouped Agenda Events
const groupedAgendaEvents = computed(() => {
  const map = {}
  filteredEvents.value.forEach(e => {
    const dateStr = e.date || (e.start_at ? e.start_at.slice(0, 10) : '')
    if (!dateStr) return
    if (!map[dateStr]) map[dateStr] = []
    map[dateStr].push(e)
  })

  return Object.keys(map).sort().map(dateStr => {
    const parts = dateStr.split('-').map(Number)
    const y = parts[0]
    const m = parts[1] - 1
    const day = parts[2]
    const d = new Date(y, m, day)
    return {
      dateStr,
      dayNumber: day,
      dateFormatted: formatDateDMY(dateStr),
      dayNameKh: khmerWeekdays[d.getDay()],
      monthYearKh: `${khmerMonths[m]} ${toKhmerNum(y)}`,
      events: map[dateStr].sort((a, b) => (a.start_time || '').localeCompare(b.start_time || '')),
    }
  })
})

// Pill & Card Styling
const getEventPillStyle = (evt) => {
  const off = evt.official || officialsList.value.find(o => o.guid === evt.official_id)
  const color = getLeaderColor(off)
  const bg = getLeaderBgColor(off)
  return {
    backgroundColor: bg,
    borderLeft: `3px solid ${color}`,
    color: '#0f172a',
  }
}

const getWeekEventCardStyle = (evt, explicitOff = null) => {
  const off = explicitOff || evt.official || officialsList.value.find(o => o.guid === evt.official_id)
  const color = getLeaderColor(off)
  const bg = getLeaderBgColor(off)

  let top = 40
  let height = 60

  if (evt.start_time) {
    const [h, m] = evt.start_time.split(':').map(Number)
    const hourOffset = Math.max(0, h - 7)
    top = hourOffset * 64 + (m / 60) * 64
  }
  if (evt.start_time && evt.end_time) {
    const [sh, sm] = evt.start_time.split(':').map(Number)
    const [eh, em] = evt.end_time.split(':').map(Number)
    const durMinutes = Math.max(30, (eh * 60 + em) - (sh * 60 + sm))
    height = (durMinutes / 60) * 64 - 4
  }

  return {
    top: `${top}px`,
    height: `${height}px`,
    backgroundColor: bg,
    borderLeft: `4px solid ${color}`,
    color: '#0f172a',
  }
}

const getAgendaCardBorder = (evt) => {
  const off = evt.official || officialsList.value.find(o => o.guid === evt.official_id)
  const color = getLeaderColor(off)
  return {
    borderLeft: `4px solid ${color}`,
  }
}

const getLeaderBadgePillStyle = (evt) => {
  const off = evt.official || officialsList.value.find(o => o.guid === evt.official_id)
  const color = getLeaderColor(off)
  const bg = getLeaderBgColor(off)
  return {
    backgroundColor: bg,
    color,
    border: `1px solid ${color}44`,
  }
}

const getEventDetailHeaderStyle = (evt) => {
  if (!evt) return { backgroundColor: '#1e3a8a' }
  const off = evt.official || officialsList.value.find(o => o.guid === evt.official_id)
  const color = getLeaderColor(off)
  return {
    backgroundColor: color,
  }
}

const getStatusBadgeClass = (st) => {
  if (st === 'confirmed') return 'badge-confirmed'
  if (st === 'approved') return 'badge-confirmed'
  if (st === 'cancelled') return 'badge-postponed'
  return 'badge-pending'
}

const getStatusKhmer = (st) => {
  switch (st) {
    case 'approved': return 'បានអនុម័ត'
    case 'confirmed': return 'បានបញ្ជាក់'
    case 'completed': return 'បានបញ្ចប់'
    case 'cancelled': return 'បានបោះបង់'
    default: return 'កំពុងរង់ចាំ'
  }
}

const formatDateKh = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const s = String(dateStr).trim()
    const datePart = s.split('T')[0].split(' ')[0]
    const m = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (m) {
      const year = parseInt(m[1], 10)
      const month = parseInt(m[2], 10) - 1
      const day = parseInt(m[3], 10)
      const d = new Date(year, month, day)
      return `${khmerWeekdays[d.getDay()]} ទី${toKhmerNum(day)} ខែ${khmerMonths[month]} ឆ្នាំ${toKhmerNum(year)}`
    }
    const d = new Date(s.replace(' ', 'T'))
    if (isNaN(d.getTime())) return String(dateStr)
    return `${khmerWeekdays[d.getDay()]} ទី${toKhmerNum(d.getDate())} ខែ${khmerMonths[d.getMonth()]} ឆ្នាំ${toKhmerNum(d.getFullYear())}`
  } catch (e) {
    return String(dateStr)
  }
}

const formatTime = (timeStr) => {
  if (!timeStr) return '--:--'
  try {
    const s = String(timeStr).trim()
    if (s.includes('T') || s.includes(' ') || s.includes('-')) {
      const d = new Date(s.replace(' ', 'T'))
      if (!isNaN(d.getTime())) {
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      }
    }
    const parts = s.split(':')
    if (parts.length >= 2) {
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`
    }
    return s.slice(0, 5)
  } catch (e) {
    return '--:--'
  }
}

const ensureSeconds = (dtStr) => {
  if (!dtStr) return dtStr
  const s = String(dtStr).replace('T', ' ').trim()
  return s.length === 16 ? `${s}:00` : s
}

// User Interaction & Dialogs
const onMonthCellClick = (date) => {
  currentDate.value = new Date(date)
  if (isSmallScreen.value) {
    currentViewMode.value = 'day'
  }
}

const onWeekSlotClick = (dateStr, event) => {
  openCreateEventDialog({ date: dateStr })
}

const closeEventDialog = () => {
  eventDialog.value = false
  isEditing.value = false
  editingEventId.value = null
}

const closeDetailDialog = () => {
  detailDialog.value = false
  setTimeout(() => {
    if (!detailDialog.value) selectedEvent.value = null
  }, 300)
}

const closePermissionsDialog = () => {
  permissionsDialog.value = false
  showAddDelegateForm.value = false
}

// Location & Map Helpers
const getEventLocationDisplay = (evt) => {
  if (!evt) return ''
  const parts = []
  const locName = evt.location_name || evt.location?.name || ''
  const room = evt.room || evt.location?.room || ''
  if (locName) parts.push(locName)
  if (room && room !== locName) parts.push(room)
  return parts.join(' - ') || ''
}

const getEventMapLink = (evt) => {
  return evt?.map_link || evt?.location?.map_link || null
}

const getEventTooltip = (evt) => {
  if (!evt) return ''
  const evtDate = evt.date || (evt.start_at ? evt.start_at.slice(0, 10) : '')
  const dateFormatted = evtDate ? formatDateDMY(evtDate) : ''
  const time = evt.start_time ? `${evt.start_time}${evt.end_time ? ' - ' + evt.end_time : ''}` : ''
  const leader = evt.official?.full_name_kh || evt.official?.name || evt.leader_by || ''
  const nature = evt.is_personal ? 'កាលវិភាគផ្ទាល់ខ្លួន (Personal)' : 'កម្មវិធីទូទៅ (General)'
  const privacy = evt.is_private ? ' [សម្ងាត់/Private]' : ''
  const loc = getEventLocationDisplay(evt)

  const lines = []
  lines.push(`${evt.title || ''}${privacy}`)
  if (dateFormatted) lines.push(`📅 កាលបរិច្ឆេទ៖ ${dateFormatted}`)
  if (time) lines.push(`⏰ ម៉ោង៖ ${time}`)
  if (leader) lines.push(`👤 ថ្នាក់ដឹកនាំ៖ ${leader}`)
  if (loc) lines.push(`📍 ទីតាំង៖ ${loc}`)
  lines.push(`🏷️ ប្រភេទ៖ ${nature}`)
  return lines.join('\n')
}

// Participants Management Helpers
const addInternalParticipant = () => {
  if (!selectedParticipantOfficer.value) {
    showToast('សូមជ្រើសរើសមន្ត្រី ន.ម.ក.!', 'warning')
    return
  }
  let officer = selectedParticipantOfficer.value
  if (typeof officer === 'string') {
    officer = usersList.value.find(u => u.guid === officer) || { guid: officer }
  }
  const guid = officer.guid || officer.GUID || null
  const name = officer.full_name_kh || officer.display_name || officer.full_name || 'មន្ត្រី ន.ម.ក.'
  const position = officer.position_name || (officer.position ? officer.position.NAME : '') || ''

  // Prevent duplicate
  if (guid && eventForm.participants.some(p => p.user_id === guid)) {
    showToast('មន្ត្រីរូបនេះត្រូវបានបន្ថែមរួចហើយ!', 'warning')
    return
  }

  // Check if same as main official
  if (guid && guid === eventForm.official_id) {
    showToast('ថ្នាក់ដឹកនាំសាមីគឺជាអធិបតីនៃកម្មវិធីរួចហើយ!', 'info')
    return
  }

  eventForm.participants.push({
    user_id: guid,
    name: name,
    position: position,
    organization: 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
    role: participantOfficerRole.value || 'participant',
    attendance_status: 'confirmed',
  })
  selectedParticipantOfficer.value = null
}

const addExternalGuestParticipant = () => {
  if (!guestParticipantName.value?.trim()) {
    showToast('សូមបញ្ចូលឈ្មោះភ្ញៀវ!', 'warning')
    return
  }
  eventForm.participants.push({
    user_id: null,
    name: guestParticipantName.value.trim(),
    position: guestParticipantPosition.value?.trim() || '',
    organization: guestParticipantOrg.value?.trim() || 'ដៃគូខាងក្រៅ',
    role: 'guest',
    attendance_status: 'invited',
  })
  guestParticipantName.value = ''
  guestParticipantPosition.value = ''
  guestParticipantOrg.value = ''
}

const removeParticipant = (index) => {
  eventForm.participants.splice(index, 1)
}

const openCreateEventDialog = (preset = {}) => {
  isEditing.value = false
  editingEventId.value = null
  eventForm.title = ''
  eventForm.official_id = preset.official_id || selectedOfficialGuids.value[0] || officialsList.value[0]?.guid || null
  eventForm.is_private = false
  eventForm.location_id = locationOptions.value[0]?.id || null
  eventForm.location_name = ''
  eventForm.room = ''
  eventForm.map_link = ''
  eventForm.is_custom_location = false
  eventForm.event_type_id = eventTypeOptions.value[0]?.id || null
  eventForm.description = ''
  eventForm.participants = []

  selectedParticipantOfficer.value = null
  participantOfficerRole.value = 'participant'
  showGuestInput.value = false
  guestParticipantName.value = ''
  guestParticipantPosition.value = ''
  guestParticipantOrg.value = ''

  const baseDateStr = preset.date || currentDateStr.value
  eventForm.start_at = `${baseDateStr}T09:00`
  eventForm.end_at = `${baseDateStr}T10:30`

  eventDialog.value = true
}

const openEventDetailDialog = (evt) => {
  selectedEvent.value = evt
  detailDialog.value = true
}

const editEventFromDetail = (evt) => {
  detailDialog.value = false
  if (!evt.is_personal) {
    router.push(`/events?edit=${evt.id}`)
    return
  }
  isEditing.value = true
  editingEventId.value = evt.id
  eventForm.title = evt.title || ''
  eventForm.official_id = evt.official_id || null
  eventForm.is_private = Boolean(evt.is_private)
  eventForm.event_type_id = evt.event_type_id || null
  eventForm.description = evt.description || ''
  eventForm.start_at = evt.start_at ? String(evt.start_at).slice(0, 16).replace(' ', 'T') : ''
  eventForm.end_at = evt.end_at ? String(evt.end_at).slice(0, 16).replace(' ', 'T') : ''

  // Location fields
  eventForm.location_id = evt.location_id || null
  eventForm.location_name = evt.location_name || (evt.location && !evt.location_id ? evt.location.name : '') || ''
  eventForm.room = evt.room || (evt.location ? evt.location.room : '') || ''
  eventForm.map_link = evt.map_link || (evt.location ? evt.location.map_link : '') || ''
  eventForm.is_custom_location = Boolean(!evt.location_id && (evt.location_name || evt.room || evt.map_link))

  // Participants (exclude the leader chairperson)
  const parts = Array.isArray(evt.participants) ? evt.participants : []
  eventForm.participants = parts.filter(p => {
    if (evt.official_id && (p.user_id === evt.official_id || p.guid === evt.official_id) && p.role === 'chairperson') {
      return false
    }
    return true
  }).map(p => ({
    id: p.id,
    user_id: p.user_id || null,
    name: p.name || p.display_name || '',
    position: p.position || '',
    organization: p.organization || 'និយ័តករមូលបត្រកម្ពុជា (SERC)',
    role: p.role || 'participant',
    attendance_status: p.attendance_status || 'confirmed',
  }))

  selectedParticipantOfficer.value = null
  participantOfficerRole.value = 'participant'
  showGuestInput.value = false
  guestParticipantName.value = ''
  guestParticipantPosition.value = ''
  guestParticipantOrg.value = ''

  eventDialog.value = true
}

const deleteEventFromDetail = async (evt) => {
  if (!confirm(`តើអ្នកពិតជាចង់លុបកម្មវិធី "${evt.title}" នេះមែនទេ?`)) return
  try {
    if (evt.is_personal) {
      await eventApi.deletePersonalEvent(evt.id)
    } else {
      await eventApi.deleteEvent(evt.id)
    }
    showToast('បានលុបកម្មវិធីដោយជោគជ័យ!')
    closeDetailDialog()
    loadEvents()
  } catch (err) {
    showToast(err.message || 'ការលុបបរាជ័យ', 'error')
  }
}

const savePersonalEvent = async () => {
  if (!eventForm.title?.trim()) {
    showToast('សូមបញ្ចូលឈ្មោះកម្មវិធី!', 'error')
    return
  }
  if (!eventForm.official_id) {
    showToast('សូមជ្រើសរើសថ្នាក់ដឹកនាំសាមី!', 'error')
    return
  }
  if (!eventForm.start_at || !eventForm.end_at) {
    showToast('សូមបញ្ចូលកាលបរិច្ឆេទ និងម៉ោង!', 'error')
    return
  }

  // Validate custom location if selected
  const isCustom = Boolean(eventForm.is_custom_location || (eventForm.location_name?.trim() && !eventForm.location_id))
  if (isCustom && !eventForm.location_name?.trim()) {
    showToast('សូមបញ្ចូលឈ្មោះទីតាំងផ្ទាល់ខ្លួន!', 'error')
    return
  }

  saving.value = true
  try {
    const locId = (!isCustom && eventForm.location_id && Number(eventForm.location_id) > 0)
      ? Number(eventForm.location_id)
      : null

    const locName = isCustom ? (eventForm.location_name?.trim() || null) : null

    const payload = {
      title: eventForm.title.trim(),
      description: eventForm.description,
      official_id: eventForm.official_id,
      is_personal: true,
      is_private: Boolean(eventForm.is_private),
      start_at: ensureSeconds(eventForm.start_at),
      end_at: ensureSeconds(eventForm.end_at),
      location_id: locId,
      location_name: locName,
      room: eventForm.room?.trim() || null,
      map_link: eventForm.map_link?.trim() || null,
      event_type_id: eventForm.event_type_id ? Number(eventForm.event_type_id) : null,
      status: 'confirmed',
      participants: eventForm.participants,
    }

    if (isEditing.value && editingEventId.value) {
      await eventApi.updatePersonalEvent(editingEventId.value, payload)
      showToast('បានកែប្រែកម្មវិធីដោយជោគជ័យ!')
    } else {
      await eventApi.createPersonalEvent(payload)
      showToast('បានបង្កើតកម្មវិធីផ្ទាល់ខ្លួនដោយជោគជ័យ!')
    }
    closeEventDialog()
    loadEvents()
  } catch (err) {
    showToast(err.message || 'ការរក្សាទុកបរាជ័យ', 'error')
  } finally {
    saving.value = false
  }
}

// Permissions By Official Dialog
const selectedOfficialForPerm = computed(() => {
  return officialsList.value.find(o => o.guid === permTargetOfficialGuid.value)
})

const canCreateAnyEvent = computed(() => {
  if (authStore.isAdmin) return true
  if (officialsList.value.length === 0) return true
  return officialsList.value.some(o => o.permissions ? o.permissions.can_create !== false : true)
})

const canEditEvent = (evt) => {
  if (!evt) return false
  if (!evt.is_personal) {
    return Boolean(authStore.isAdmin || (authStore.permissions && authStore.permissions.general_permissions?.can_edit))
  }
  if (authStore.isAdmin) return true
  const off = officialsList.value.find(o => o.guid === evt.official_id)
  if (off && off.permissions) return Boolean(off.permissions.can_edit)
  return true
}

const canDeleteEvent = (evt) => {
  if (!evt) return false
  if (!evt.is_personal) {
    return Boolean(authStore.isAdmin || (authStore.permissions && authStore.permissions.general_permissions?.can_delete))
  }
  if (authStore.isAdmin) return true
  const off = officialsList.value.find(o => o.guid === evt.official_id)
  if (off && off.permissions) return Boolean(off.permissions.can_delete)
  return false
}

const openPermissionsByOfficialDialog = (official = null) => {
  if (!authStore.canManageDelegations) {
    showToast('លោកអ្នកមិនមានសិទ្ធិកំណត់ការចាត់តាំងជំនួយការទេ', 'warning')
    return
  }
  if (official) {
    permTargetOfficialGuid.value = official.guid
  } else if (!permTargetOfficialGuid.value) {
    // If current logged-in user is an official, default to themself
    const userGuid = authStore.user?.GUID || authStore.user?.id || authStore.permissions?.user?.guid
    const selfOff = officialsList.value.find(o => o.guid === userGuid)
    permTargetOfficialGuid.value = selfOff ? selfOff.guid : (officialsList.value[0]?.guid || null)
  }
  showAddDelegateForm.value = false
  newDelegateForm.user_id = ''
  newDelegateForm.can_create = true
  newDelegateForm.can_edit = true
  newDelegateForm.can_delete = false
  newDelegateForm.can_view_private = true
  newDelegateForm.note = ''

  permissionsDialog.value = true
  loadDelegatesForTargetOfficial()
}

const onPermTargetOfficialChanged = () => {
  showAddDelegateForm.value = false
  loadDelegatesForTargetOfficial()
}

const loadDelegatesForTargetOfficial = async () => {
  if (!permTargetOfficialGuid.value) return
  loadingDelegates.value = true
  try {
    const res = await eventApi.getPersonalPermissions({ official_id: permTargetOfficialGuid.value })
    officialDelegatesList.value = res.data || []
  } catch (err) {
    console.error('Failed to load delegates:', err)
  } finally {
    loadingDelegates.value = false
  }
}

const saveNewDelegate = async () => {
  if (!newDelegateForm.user_id) {
    showToast('សូមជ្រើសរើសមន្ត្រី / ជំនួយការ!', 'error')
    return
  }
  savingDelegate.value = true
  try {
    const payload = {
      user_id: newDelegateForm.user_id,
      official_id: permTargetOfficialGuid.value,
      can_create: newDelegateForm.can_create,
      can_edit: newDelegateForm.can_edit,
      can_delete: newDelegateForm.can_delete,
      can_view_private: newDelegateForm.can_view_private,
      is_active: true,
      note: newDelegateForm.note,
    }
    await eventApi.createPersonalPermission(payload)
    showToast('បានប្រគល់សិទ្ធិជំនួយការដោយជោគជ័យ!')
    showAddDelegateForm.value = false
    newDelegateForm.user_id = ''
    newDelegateForm.note = ''
    loadDelegatesForTargetOfficial()
  } catch (err) {
    showToast(err.message || 'ការប្រគល់សិទ្ធិបរាជ័យ', 'error')
  } finally {
    savingDelegate.value = false
  }
}

const revokeDelegate = async (permissionId) => {
  if (!confirm('តើអ្នកពិតជាចង់ដកសិទ្ធិមន្ត្រីនេះចេញពីកាលវិភាគមែនទេ?')) return
  try {
    await eventApi.deletePersonalPermission(permissionId)
    showToast('បានដកសិទ្ធិដោយជោគជ័យ!')
    loadDelegatesForTargetOfficial()
  } catch (err) {
    showToast(err.message || 'ការដកសិទ្ធិបរាជ័យ', 'error')
  }
}

// Data Fetching
const loadEvents = async () => {
  loading.value = true
  try {
    const res = await eventApi.getPersonalEvents({ per_page: 500, scope: 'all' })
    eventsList.value = res.data || []
  } catch (err) {
    console.warn('getPersonalEvents not accessible (may be unauthenticated), trying getLeadershipSchedule fallback:', err)
    try {
      const fallback = await eventApi.getLeadershipSchedule()
      eventsList.value = fallback.data || []
    } catch (e2) {
      console.error('Failed to load events:', e2)
    }
  } finally {
    loading.value = false
  }
}

const loadMasterLookups = async () => {
  try {
    if (authStore.isAuthenticated && !authStore.permissions) {
      await authStore.fetchMyPermissions()
    }

    const loadOfficialsPromise = authStore.isAuthenticated
      ? eventApi.getMyManagedOfficials().catch(() => eventApi.getOfficials().catch(() => ({ data: [] })))
      : eventApi.getOfficials().catch(() => ({ data: [] }))

    const [officialsRes, usersRes, locsRes, typesRes] = await Promise.all([
      loadOfficialsPromise,
      eventApi.getUsers().catch(() => ({ data: [] })),
      eventApi.getLocations().catch(() => eventApi.getPublicLocations?.().catch(() => ({ data: [] })) || ({ data: [] })),
      eventApi.getEventTypes().catch(() => eventApi.getPublicEventTypes?.().catch(() => ({ data: [] })) || ({ data: [] })),
    ])

    officialsList.value = officialsRes.data || []
    usersList.value = usersRes.data || []
    locationOptions.value = locsRes.data || []
    eventTypeOptions.value = typesRes.data || []

    // Select all officials initially
    if (selectedOfficialGuids.value.length === 0 && officialsList.value.length > 0) {
      selectedOfficialGuids.value = officialsList.value.map(o => o.guid)
    }
  } catch (err) {
    console.error('Failed to load lookups:', err)
  }
}

const loadAllCalendarData = async () => {
  await Promise.all([
    loadMasterLookups(),
    loadEvents(),
  ])
}

onMounted(() => {
  handleResize()
  if (isMobile.value) {
    sidebarOpen.value = false
  }
  window.addEventListener('resize', handleResize, { passive: true })
  loadAllCalendarData()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* Full Page App Container */
.serc-calendar-app {
  background-color: #f8fafc;
  color: #0f172a;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Khmer OS Siemreap', 'Siemreap', sans-serif !important;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

/* Calendar Control Topbar */
.calendar-topbar {
  background-color: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.btn-icon-round {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-icon-round:hover {
  background: #f1f5f9;
  color: #1e3a8a;
}

.btn-today-pill {
  padding: 0.35rem 0.95rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-today-pill:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.btn-chevron-nav {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #475569;
  cursor: pointer;
  transition: background 0.15s ease;
}
.btn-chevron-nav:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.current-period-title {
  display: flex;
  align-items: baseline;
}
.period-khmer {
  font-size: 1.05rem;
  color: #172554;
}

/* Calendar Search Input */
.calendar-search-wrap {
  position: relative;
  width: 260px;
}
.calendar-search-input {
  width: 100%;
  padding: 0.4rem 1.8rem 0.4rem 2rem;
  background: #f1f5f9;
  border: 1px solid transparent;
  border-radius: 20px;
  font-size: 0.78rem;
  color: #1e293b;
  outline: none;
  transition: all 0.2s ease;
}
.calendar-search-input:focus {
  background: #ffffff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
}
.search-icon {
  position: absolute;
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
}
.clear-search-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
}

/* View Mode Pills */
.view-mode-pill-group {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  padding: 2px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.btn-view-mode {
  padding: 0.3rem 0.65rem;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-view-mode.active {
  background: #ffffff;
  color: #1e3a8a;
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* Google Create Button */
.btn-google-create {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 1rem;
  border-radius: 24px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #1e3a8a;
  font-size: 0.8rem;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.15s ease;
}
.btn-google-create:hover {
  background: #f8fafc;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  border-color: #93c5fd;
}
.create-icon-color {
  color: #d97706 !important;
}

.btn-manage-permissions {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e3a8a;
  font-size: 0.78rem;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-manage-permissions:hover {
  background: #dbeafe;
}

/* Workspace Layout */
.calendar-workspace-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
  height: calc(100vh - 128px);
}

/* Left Sidebar */
.calendar-left-sidebar {
  width: 280px;
  flex-shrink: 0;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  padding: 0.75rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* Mini Calendar */
.mini-calendar-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.mini-title {
  font-size: 0.8rem;
  color: #1e293b;
}
.btn-mini-nav {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #475569;
}
.mini-weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 0.68rem;
  color: #64748b;
  font-weight: 700;
}
.mini-days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.mini-day-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  border-radius: 50%;
  cursor: pointer;
  color: #334155;
  transition: all 0.15s ease;
}
.mini-day-cell:hover {
  background: #e2e8f0;
}
.mini-day-cell.outside-month {
  color: #cbd5e1;
}
.mini-day-cell.is-today {
  background: #eff6ff;
  color: #1e3a8a;
  font-weight: 700;
}
.mini-day-cell.is-selected {
  background: #1e3a8a !important;
  color: #ffffff !important;
  font-weight: 700;
}

/* Position Filter Tabs */
.position-filter-tabs {
  display: flex;
  gap: 2px;
  background: #f1f5f9;
  padding: 2px;
  border-radius: 8px;
}
.btn-pos-tab {
  flex: 1;
  padding: 0.25rem 0.2rem;
  font-size: 0.68rem;
  font-weight: 600;
  border: none;
  background: transparent;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.btn-pos-tab.active {
  background: #ffffff;
  color: #1e3a8a;
  font-weight: 700;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

/* Event Nature Filter Tabs */
.nature-filter-tabs {
  display: flex;
  gap: 2px;
  background: #f1f5f9;
  padding: 2px;
  border-radius: 8px;
}
.btn-nature-tab {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.28rem 0.2rem;
  font-size: 0.67rem;
  font-weight: 600;
  border: none;
  background: transparent;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.btn-nature-tab.active {
  background: #ffffff;
  color: #1e3a8a;
  font-weight: 700;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}
.nature-count-badge {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0 0.25rem;
  border-radius: 9999px;
  background: #e2e8f0;
  color: #334155;
}
.btn-nature-tab.active .nature-count-badge {
  background: #eff6ff;
  color: #1e3a8a;
}

/* Event Nature Badges */
.nature-tag {
  display: inline-flex;
  align-items: center;
  font-size: 0.62rem;
  font-weight: 700;
  border-radius: 4px;
  padding: 0.05rem 0.35rem;
  line-height: 1.2;
}
.nature-general {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
.nature-personal {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

/* Participants Chips in Detail Dialog */
.participant-mini-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  font-size: 0.72rem;
}
.role-badge {
  font-size: 0.6rem;
  font-weight: 700;
  padding: 0.05rem 0.3rem;
  border-radius: 3px;
}
.role-chair {
  background: #fef3c7;
  color: #92400e;
}
.role-organizer {
  background: #e0e7ff;
  color: #3730a3;
}
.role-speaker {
  background: #d1fae5;
  color: #065f46;
}
.role-participant {
  background: #f1f5f9;
  color: #475569;
}
.role-secretary {
  background: #fdf4ff;
  color: #a21caf;
}
.role-guest {
  background: #e0f2fe;
  color: #0369a1;
}

/* Leaders List */
.leaders-section-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 200px;
}
.btn-link-action {
  background: transparent;
  border: none;
  font-size: 0.68rem;
  color: #2563eb;
  cursor: pointer;
}
.leader-search-input {
  width: 100%;
  padding: 0.35rem 0.6rem;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background-color: #ffffff !important;
  color: #1e293b !important;
  font-size: 0.72rem;
  outline: none;
}
.leader-search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
}
.leaders-list-scroll {
  flex: 1;
  overflow-y: auto;
}
.leader-checkbox-row {
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.leader-checkbox-row:hover {
  background: #f1f5f9;
}
.custom-color-checkbox {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 2px solid;
  display: flex;
  align-items: center;
  justify-content: center;
}
.leader-name {
  font-size: 0.78rem;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.25;
}
.leader-sub {
  font-size: 0.65rem;
}
.pos-badge-tiny {
  display: inline-block;
  font-size: 0.62rem;
  font-weight: 600;
  border-radius: 3px;
  padding: 0 0.3rem;
}
.pos-dg { background: #fef3c7; color: #92400e; }
.pos-ddg { background: #e0e7ff; color: #3730a3; }
.pos-dir { background: #d1fae5; color: #065f46; }

.btn-quick-perm {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-quick-perm:hover {
  background: #e2e8f0;
}

/* Main Calendar Viewport */
.calendar-main-viewport {
  flex: 1;
  overflow-y: auto;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

/* ======================================================== */
/* MONTH VIEW                                               */
/* ======================================================== */
.month-view-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.month-header-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
.month-header-cell {
  padding: 0.5rem 0.25rem;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: #475569;
  border-right: 1px solid #e2e8f0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.weekend-header {
  color: #94a3b8;
}
.month-grid-cells {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  flex: 1;
  min-height: 600px;
}
.month-cell {
  min-height: 105px;
  border-right: 1px solid #f1f5f9;
  border-bottom: 1px solid #f1f5f9;
  padding: 0.35rem 0.3rem;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  cursor: pointer;
  transition: background 0.15s ease;
  min-width: 0;
  overflow: hidden;
}
.month-cell:hover {
  background: #f8fafc;
}
.month-cell.outside-month {
  background: #fafafa;
  color: #94a3b8;
}
.month-cell.is-weekend {
  background-color: #fafbfc;
}
.day-number-badge {
  font-size: 0.72rem;
  font-weight: 700;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #334155;
  flex-shrink: 0;
}
.day-number-badge.today-badge {
  background: #1e3a8a;
  color: #ffffff;
}
.btn-cell-add {
  opacity: 0;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: #f1f5f9;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease;
  flex-shrink: 0;
}
.month-cell:hover .btn-cell-add {
  opacity: 1;
}

.cell-events-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.event-pill-card {
  padding: 0.15rem 0.38rem;
  border-radius: 4px;
  font-size: 0.68rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
}
.event-pill-card:hover {
  transform: translateY(-1px);
  filter: brightness(0.95);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.12);
}
.event-pill-time {
  font-size: 0.62rem;
  font-weight: 700;
  flex-shrink: 0;
  opacity: 0.85;
}
.event-pill-title {
  font-weight: 600;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.25;
}
.btn-more-events {
  background: transparent;
  border: none;
  font-size: 0.65rem;
  color: #2563eb;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  padding: 0.1rem 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  border-radius: 3px;
  transition: background 0.15s ease;
}
.btn-more-events:hover {
  background: #eff6ff;
}

/* ======================================================== */
/* WEEK VIEW & DAY VIEW                                     */
/* ======================================================== */
.week-view-container, .day-view-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.week-top-header, .day-top-header {
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 10;
  min-width: fit-content;
  width: 100%;
  overflow-y: scroll;
}
.week-top-header::-webkit-scrollbar,
.day-top-header::-webkit-scrollbar {
  visibility: hidden;
  background: transparent;
}
.week-top-header::-webkit-scrollbar-thumb,
.day-top-header::-webkit-scrollbar-thumb {
  visibility: hidden;
  background: transparent;
}
.time-gutter-header {
  width: 60px;
  flex-shrink: 0;
  padding: 0.5rem;
  text-align: center;
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  border-right: 1px solid #e2e8f0;
  position: sticky;
  left: 0;
  z-index: 12;
  background: #f8fafc;
  box-shadow: 1px 0 0 #e2e8f0;
}
.week-header-columns-wrap,
.day-header-columns-wrap,
.week-columns-wrap,
.day-columns-wrap {
  display: flex;
  flex: 1 1 0px;
  min-width: 0;
}
.week-day-header-col,
.week-day-column {
  flex: 1 1 0px !important;
  width: 0 !important;
  min-width: 80px !important;
  box-sizing: border-box !important;
}
.week-day-header-col {
  text-align: center;
  padding: 0.4rem 0.2rem;
  border-right: 1px solid #e2e8f0;
}
.week-day-header-col.is-today {
  background: #eff6ff;
}
.week-header-dayname {
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 600;
}
.week-header-daynum {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
  display: inline-block;
  width: 28px;
  height: 28px;
  line-height: 28px;
  border-radius: 50%;
}
.today-num-badge {
  background: #1e3a8a;
  color: #ffffff !important;
}

.day-official-header-col,
.day-official-column {
  flex: 1 1 0px !important;
  width: 0 !important;
  min-width: 110px !important;
  box-sizing: border-box !important;
}
.day-official-header-col {
  padding: 0.45rem 0.35rem;
  text-align: center;
  border-right: 1px solid #e2e8f0;
  border-top: 3px solid #1e3a8a;
  background: #ffffff;
  overflow: hidden;
}

.day-header-col-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  width: 100%;
  overflow: hidden;
}

.day-header-col-info {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-align: left;
}

.day-header-col-name {
  font-weight: 700;
  font-size: 0.74rem;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.25;
}

.day-header-col-pos {
  font-size: 0.65rem;
  color: #64748b;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}

.week-grid-scroll, .day-grid-scroll {
  flex: 1;
  overflow-y: scroll;
}
.week-grid-body, .day-grid-body {
  display: flex;
  min-height: 832px; /* 13 hours * 64px */
  min-width: fit-content;
  width: 100%;
}
.time-gutter-col {
  width: 60px;
  flex-shrink: 0;
  border-right: 1px solid #e2e8f0;
  position: sticky;
  left: 0;
  z-index: 11;
  background: #ffffff;
  box-shadow: 1px 0 0 #e2e8f0;
}
.hour-marker-cell {
  height: 64px;
  padding: 0.2rem 0.4rem;
  text-align: right;
  font-size: 0.68rem;
  color: #64748b;
  font-family: monospace;
  box-sizing: border-box;
}
.week-day-column, .day-official-column {
  position: relative;
  border-right: 1px solid #f1f5f9;
  cursor: pointer;
}
.hour-slot-line {
  height: 64px;
  border-bottom: 1px solid #f1f5f9;
  box-sizing: border-box;
}

.week-event-card {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 6px;
  padding: 0.35rem 0.45rem;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  z-index: 5;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  min-width: 0;
  box-sizing: border-box;
}
.week-event-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 8;
}
.week-event-card-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
.week-event-time {
  font-size: 0.65rem;
  font-weight: 700;
  white-space: nowrap;
}
.week-event-title {
  font-size: 0.74rem;
  line-height: 1.25;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
}
.week-event-leader, .week-event-room {
  font-size: 0.65rem;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
}

/* ======================================================== */
/* AGENDA VIEW                                              */
/* ======================================================== */
.agenda-view-container {
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}
.agenda-date-daynum {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e3a8a;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  min-width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  margin-right: 4px;
  flex-shrink: 0;
}
.agenda-event-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.15s ease;
}
.agenda-event-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #cbd5e1;
}
.agenda-time-box {
  width: 55px;
}
.agenda-start-time {
  font-size: 0.85rem;
}
.agenda-evt-title {
  font-size: 0.88rem;
}
.leader-badge-pill {
  padding: 0.12rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 700;
}

/* ======================================================== */
/* DIALOGS & FORMS                                          */
/* ======================================================== */
.dialog-rounded-card {
  border-radius: 16px !important;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
}
.dialog-header-gradient {
  background: linear-gradient(90deg, #091024 0%, #172554 45%, #1e3a8a 100%) !important;
  color: #ffffff;
}
.dialog-title-text {
  font-size: 0.92rem;
  color: #ffffff;
}
.btn-close-dialog, .btn-icon-white {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
}
.btn-close-dialog:hover, .btn-icon-white:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.15);
}
.dialog-footer-bar {
  padding: 0.85rem 1.25rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}
.btn-dialog-cancel {
  padding: 0.45rem 1rem;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #475569;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}
.btn-dialog-cancel:hover {
  background: #f1f5f9;
}
.btn-dialog-submit {
  padding: 0.45rem 1.15rem;
  border-radius: 8px;
  background: #1e3a8a;
  border: none;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}
.btn-dialog-submit:hover {
  background: #172554;
}
.form-field-label {
  display: block;
  font-size: 0.8rem;
  color: #1e293b;
  font-weight: 700;
  margin-bottom: 4px;
}
.btn-primary-action {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.8rem;
  background: #1e3a8a;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}
.btn-primary-action:hover {
  background: #172554;
}

/* Data Table */
.serc-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;
}
.serc-data-table thead tr {
  background: #f8fafc;
  color: #475569;
  font-weight: 700;
  font-size: 0.72rem;
  border-bottom: 1px solid #e2e8f0;
}
.serc-data-table th, .serc-data-table td {
  padding: 0.65rem 0.85rem;
}
.data-table-row {
  border-bottom: 1px solid #f1f5f9;
}

/* Status Chips & Badges */
.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.18rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.65rem;
  font-weight: 700;
}
.status-chip-clean {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
}
.badge-confirmed { background: #dcfce7; color: #15803d; }
.badge-pending { background: #fef3c7; color: #b45309; }
.badge-postponed { background: #fee2e2; color: #991b1b; }
.badge-completed { background: #f1f5f9; color: #475569; }

.dot-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.perm-pill {
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  font-size: 0.62rem;
  font-weight: 700;
}
.perm-green { background: #dcfce7; color: #166534; }
.perm-blue { background: #eff6ff; color: #1e3a8a; }
.perm-purple { background: #f3e8ff; color: #6b21a8; }
.perm-red { background: #fee2e2; color: #991b1b; }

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
  background: #fee2e2;
  border-color: #fca5a5;
}

.spin-anim {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Custom Location & Participant Box Styles */
.location-selection-box,
.participant-selection-box {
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

.participant-count-pill {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 9999px;
  background: #eff6ff;
  color: #1e3a8a;
  border: 1px solid #bfdbfe;
}

.btn-sub-toggle {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 600;
  color: #2563eb;
  background: #ffffff;
  border: 1px dashed #93c5fd;
  border-radius: 6px;
  padding: 0.2rem 0.55rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-sub-toggle:hover {
  background: #eff6ff;
  color: #1d4ed8;
}

.btn-add-part {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.4rem 0.8rem;
  background-color: #1e3a8a;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-add-part:hover {
  background-color: #172554;
}

.modal-inner-table {
  background: #ffffff;
}
.modal-inner-table th {
  background-color: #f1f5f9 !important;
  font-size: 0.72rem !important;
  padding: 0.4rem 0.6rem !important;
}
.modal-inner-table td {
  padding: 0.45rem 0.6rem !important;
  font-size: 0.75rem !important;
}

/* ======================================================== */
/* RESPONSIVE & MOBILE DESIGN STYLES                        */
/* ======================================================== */

/* Full vs Short labels */
.mode-text-short {
  display: none;
}
.mode-text-full {
  display: inline;
}
.create-btn-text-short {
  display: none;
}
.create-btn-text-full {
  display: inline;
}
.month-day-short {
  display: none;
}
.month-day-full {
  display: inline;
}

/* Mobile Sidebar Backdrop */
.calendar-sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(2px);
  z-index: 1040;
  transition: opacity 0.2s ease;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive Table Wrapper */
.table-responsive-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

/* Breakpoint: Small Desktop / Tablet (<= 959px) */
@media (max-width: 959px) {
  .calendar-workspace-layout {
    height: calc(100dvh - 116px);
    position: relative;
  }

  /* Off-canvas Mobile Drawer */
  .calendar-left-sidebar.mobile-drawer {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 310px;
    max-width: 86vw;
    z-index: 1050;
    background: #ffffff;
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.25);
    transform: translateX(-100%);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    display: flex !important;
  }
  .calendar-left-sidebar.mobile-drawer.mobile-drawer-open {
    transform: translateX(0);
  }

  .drawer-header-mobile {
    border-bottom: 1px solid #e2e8f0;
  }
}

/* Breakpoint: Tablets and Mobile Devices (<= 768px) */
@media (max-width: 768px) {
  .calendar-topbar {
    padding: 0.45rem 0.65rem !important;
  }

  .topbar-left-controls,
  .topbar-right-controls {
    width: 100%;
    justify-content: space-between;
  }

  .current-period-title .period-khmer {
    font-size: 0.95rem;
  }

  .view-mode-pill-group {
    flex: 1;
    justify-content: space-between;
  }

  .btn-view-mode {
    padding: 0.25rem 0.45rem;
    font-size: 0.72rem;
    flex: 1;
    text-align: center;
  }
  .btn-view-mode .mode-text-full {
    display: none;
  }
  .btn-view-mode .mode-text-short {
    display: inline;
  }

  .btn-google-create .create-btn-text-full {
    display: none;
  }
  .btn-google-create .create-btn-text-short {
    display: inline;
  }
  .btn-google-create {
    padding: 0.35rem 0.65rem;
    font-size: 0.75rem;
  }

  .btn-manage-permissions {
    padding: 0.35rem 0.5rem;
  }

  /* Week View Horizontal Scroll with Sticky Time Gutter */
  .week-view-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .week-top-header {
    min-width: 640px;
  }
  .week-grid-body {
    min-width: 640px;
  }
  .week-header-date-sub {
    display: none !important;
  }
  .week-view-container .time-gutter-header {
    position: sticky;
    left: 0;
    z-index: 15;
    background: #f8fafc;
    box-shadow: 1px 0 0 #e2e8f0;
  }
  .week-view-container .time-gutter-col {
    position: sticky;
    left: 0;
    z-index: 14;
    background: #ffffff;
    box-shadow: 1px 0 0 #e2e8f0;
  }

  /* Day View Horizontal Scroll with Sticky Time Gutter */
  .day-top-header {
    min-width: max-content;
  }
  .day-grid-body {
    min-width: max-content;
  }
  .day-official-header-col,
  .day-official-column {
    flex: 0 0 140px !important;
    width: 140px !important;
    min-width: 140px !important;
    max-width: 140px !important;
  }
  .day-view-container .time-gutter-header {
    position: sticky;
    left: 0;
    z-index: 15;
    background: #f8fafc;
    box-shadow: 1px 0 0 #e2e8f0;
  }
  .day-view-container .time-gutter-col {
    position: sticky;
    left: 0;
    z-index: 14;
    background: #ffffff;
    box-shadow: 1px 0 0 #e2e8f0;
  }
}

/* Breakpoint: Small Mobile Phones (<= 600px) */
@media (max-width: 600px) {
  /* Month View Compact */
  .month-header-cell .month-day-full {
    display: none;
  }
  .month-header-cell .month-day-short {
    display: inline;
  }
  .month-header-cell {
    padding: 0.35rem 0.1rem;
    font-size: 0.7rem;
  }
  .month-cell {
    min-height: 65px;
    padding: 0.2rem 0.15rem;
  }
  .day-number-badge {
    width: 20px;
    height: 20px;
    font-size: 0.65rem;
  }
  .cell-top-bar {
    margin-bottom: 2px !important;
  }
  .event-pill-card {
    padding: 0.08rem 0.25rem;
    font-size: 0.62rem;
    gap: 2px;
    border-radius: 3px;
  }
  .event-pill-time {
    font-size: 0.58rem;
  }
  .event-pill-title {
    display: none; /* Hide long text on tiny cells so time + icon badge show cleanly */
  }

  /* Agenda View Compact */
  .agenda-view-container {
    padding: 0.5rem !important;
  }
  .agenda-date-daynum {
    min-width: 32px;
    height: 32px;
    font-size: 1rem;
  }
  .agenda-time-box {
    width: 48px;
  }
  .agenda-start-time {
    font-size: 0.78rem;
  }
  .agenda-end-time {
    font-size: 0.64rem;
  }
  .agenda-evt-title {
    font-size: 0.82rem;
    line-height: 1.3;
  }
  .agenda-event-card {
    padding: 0.55rem 0.65rem !important;
  }
  .leader-badge-pill {
    font-size: 0.62rem;
    padding: 0.08rem 0.38rem;
  }
  .location-pill {
    font-size: 0.62rem;
  }

  /* Dialogs on Mobile */
  .v-overlay--active .v-overlay__content {
    margin: 10px !important;
    max-width: calc(100vw - 20px) !important;
  }
  .dialog-header-gradient {
    padding: 0.65rem 0.85rem !important;
  }
  .dialog-title-text {
    font-size: 0.84rem !important;
  }
  .dialog-footer-bar {
    padding: 0.65rem 0.85rem !important;
    flex-direction: column-reverse;
    gap: 0.4rem;
  }
  .btn-dialog-cancel,
  .btn-dialog-submit {
    width: 100% !important;
    justify-content: center;
    text-align: center;
  }
  .modal-inner-table {
    min-width: 360px;
  }
  .serc-data-table {
    min-width: 540px;
  }
}
</style>
