import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <!-- Profile Header Banner -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-6 sm:p-8 text-white shadow-lg shadow-[#8A9A5B]/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        
        <div class="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left z-10">
          <div class="relative">
            <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/20 text-white flex items-center justify-center font-extrabold text-4xl border-2 border-white/20 shadow-lg">
              <span class="material-icons text-5xl">face</span>
            </div>
            <span class="absolute -bottom-1 -right-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#D27D56] text-white shadow-xs border border-white">
              Rank V
            </span>
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 class="text-2xl sm:text-3xl font-bold font-serif tracking-tight">{{ store.user().name }}</h1>
              <span class="px-3 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white border border-white/20">
                {{ store.userRank() }}
              </span>
            </div>
            <p class="text-xs text-white/80 font-medium">{{ store.user().email }} • Member since {{ store.user().memberSince }}</p>
            <p class="text-xs text-white/90 max-w-md pt-1 italic font-serif">"{{ store.user().bio }}"</p>
          </div>
        </div>

        <button
          (click)="showEditModal.set(true)"
          class="px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white font-bold rounded-full text-xs border border-white/20 transition-all flex items-center space-x-1.5 self-center sm:self-auto z-10 cursor-pointer"
        >
          <span class="material-icons text-sm">edit</span>
          <span>Edit Profile</span>
        </button>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-[32px] p-5 border border-[#E5DFD3] shadow-xs text-center">
          <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest block mb-1">Current Streak</span>
          <div class="text-3xl font-bold font-serif text-[#D27D56] flex items-center justify-center space-x-1">
            <span class="material-icons text-2xl">local_fire_department</span>
            <span>{{ store.user().streak }}d</span>
          </div>
        </div>

        <div class="bg-white rounded-[32px] p-5 border border-[#E5DFD3] shadow-xs text-center">
          <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest block mb-1">Points Earned</span>
          <div class="text-3xl font-bold font-serif text-[#8A9A5B] flex items-center justify-center space-x-1">
            <span>💎 {{ store.user().points }}</span>
          </div>
        </div>

        <div class="bg-white rounded-[32px] p-5 border border-[#E5DFD3] shadow-xs text-center">
          <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest block mb-1">Hours Focused</span>
          <div class="text-3xl font-bold font-serif text-[#3D3833] flex items-center justify-center space-x-1">
            <span class="material-icons text-2xl">schedule</span>
            <span>{{ (store.user().totalFocusMinutes / 60).toFixed(1) }}h</span>
          </div>
        </div>

        <div class="bg-white rounded-[32px] p-5 border border-[#E5DFD3] shadow-xs text-center">
          <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest block mb-1">Completed Tasks</span>
          <div class="text-3xl font-bold font-serif text-[#8A9A5B] flex items-center justify-center space-x-1">
            <span class="material-icons text-2xl">task_alt</span>
            <span>{{ store.user().completedTasksCount }}</span>
          </div>
        </div>
      </div>

      <!-- Analytics Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Weekly Focus Hours Bar Chart Visualizer -->
        <div class="lg:col-span-7 bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
            <h3 class="font-bold font-serif text-[#3D3833] text-sm flex items-center space-x-2">
              <span class="material-icons text-[#8A9A5B]">bar_chart</span>
              <span>Weekly Focus Activity (Hours)</span>
            </h3>
            <span class="text-xs font-bold text-[#A69F96]">Target: {{ store.user().dailyGoalMinutes }}m/day</span>
          </div>

          <!-- CSS Bar Chart -->
          <div class="h-48 flex items-end justify-between gap-2 pt-6 px-2">
            @for (day of weeklyData; track day.day) {
              <div class="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span class="text-[10px] font-bold text-[#A69F96]">{{ day.hours }}h</span>
                <div
                  [style.height.%]="(day.hours / maxHours) * 100"
                  class="w-full max-w-[32px] bg-[#8A9A5B] rounded-t-xl transition-all duration-500 hover:bg-[#7B8B4F]"
                ></div>
                <span class="text-xs font-bold text-[#3D3833]">{{ day.day }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Category Subject Breakdown -->
        <div class="lg:col-span-5 bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
          <h3 class="font-bold font-serif text-[#3D3833] text-sm flex items-center space-x-2 pb-3 border-b border-[#E5DFD3]">
            <span class="material-icons text-[#D27D56]">pie_chart</span>
            <span>Subject Time Distribution</span>
          </h3>

          <div class="space-y-3">
            @for (cat of categoryDistribution; track cat.name) {
              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs font-bold text-[#3D3833]">
                  <span>{{ cat.name }}</span>
                  <span>{{ cat.pct }}%</span>
                </div>
                <div class="w-full h-2.5 bg-[#F2EDE4] rounded-full overflow-hidden">
                  <div [style.width.%]="cat.pct" [class]="cat.color" class="h-full rounded-full transition-all duration-500"></div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Edit Profile Modal -->
      @if (showEditModal()) {
        <div class="fixed inset-0 z-50 bg-[#3D3833]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5DFD3] shadow-2xl max-w-md w-full space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
              <h3 class="font-bold font-serif text-[#3D3833] text-lg">Edit Personal Data</h3>
              <button (click)="showEditModal.set(false)" class="text-[#A69F96] hover:text-[#3D3833] cursor-pointer">
                <span class="material-icons">close</span>
              </button>
            </div>

            <form [formGroup]="profileForm" (ngSubmit)="onSaveProfile()" class="space-y-4">
              <div>
                <label for="prof_name" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Display Name
                </label>
                <input
                  id="prof_name"
                  type="text"
                  formControlName="name"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>

              <div>
                <label for="prof_bio" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Personal Bio / Quote
                </label>
                <textarea
                  id="prof_bio"
                  rows="2"
                  formControlName="bio"
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                ></textarea>
              </div>

              <div>
                <label for="prof_goal" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Daily Focus Goal (Minutes)
                </label>
                <input
                  id="prof_goal"
                  type="number"
                  min="15"
                  max="600"
                  formControlName="dailyGoalMinutes"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>

              <div class="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  (click)="showEditModal.set(false)"
                  class="px-4 py-2.5 rounded-full border border-[#E5DFD3] text-[#3D3833] hover:bg-[#F2EDE4] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-5 py-2.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class ProfileComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  showEditModal = signal(false);

  weeklyData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.8 },
    { day: 'Wed', hours: 1.5 },
    { day: 'Thu', hours: 4.2 },
    { day: 'Fri', hours: 3.0 },
    { day: 'Sat', hours: 5.0 },
    { day: 'Sun', hours: 2.0 },
  ];

  maxHours = 5.5;

  categoryDistribution = [
    { name: 'Computer Science', pct: 45, color: 'bg-emerald-500' },
    { name: 'Mathematics', pct: 30, color: 'bg-teal-500' },
    { name: 'Literature & History', pct: 15, color: 'bg-indigo-500' },
    { name: 'Languages', pct: 10, color: 'bg-amber-500' },
  ];

  profileForm = this.fb.group({
    name: [this.store.user().name, [Validators.required]],
    bio: [this.store.user().bio],
    dailyGoalMinutes: [this.store.user().dailyGoalMinutes],
  });

  onSaveProfile(): void {
    if (this.profileForm.valid) {
      const val = this.profileForm.value;
      this.store.updateUserProfile({
        name: val.name || 'Alex Rivera',
        bio: val.bio || '',
        dailyGoalMinutes: val.dailyGoalMinutes || 120,
      });
      this.showEditModal.set(false);
    }
  }
}
