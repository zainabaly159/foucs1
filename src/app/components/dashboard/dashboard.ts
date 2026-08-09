import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { StoreStateService, Task } from '../../services/store-state';
import { TaskFormComponent } from '../task-form/task-form';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [TaskFormComponent],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <!-- Top Welcome Header / Hero Banner -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-6 sm:p-8 text-white shadow-lg shadow-[#8A9A5B]/20 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="relative z-10 max-w-2xl space-y-3">
          <div class="flex items-center space-x-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
              Welcome back, {{ store.user().name }} 👋
            </span>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#D27D56] text-white shadow-xs flex items-center space-x-1">
              <span class="material-icons text-xs">local_fire_department</span>
              <span>{{ store.user().streak }} Day Streak</span>
            </span>
          </div>

          <h1 class="text-2xl sm:text-4xl font-light font-serif tracking-tight leading-tight">
            Ready for a calm, deeply focused study session?
          </h1>
          
          <p class="text-white/85 text-xs sm:text-sm leading-relaxed">
            Eliminate distractions with ambient soundscapes, complete study tasks, and earn points for virtual rewards.
          </p>

          <div class="pt-2 flex flex-wrap items-center gap-3">
            <button
              (click)="openTaskModal.set(true)"
              class="px-6 py-3 bg-white text-[#8A9A5B] font-bold rounded-full shadow-sm hover:bg-slate-50 transition-all flex items-center space-x-1.5 text-sm cursor-pointer"
            >
              <span class="material-icons text-base">add_circle</span>
              <span>Add New Study Task</span>
            </button>

            <button
              (click)="startQuickFocus()"
              class="px-6 py-3 bg-[#7B8B4F] hover:bg-[#6C7B42] text-white font-bold rounded-full shadow-xs transition-all flex items-center space-x-1.5 text-sm cursor-pointer"
            >
              <span class="material-icons text-base">timer</span>
              <span>Quick 25m Focus</span>
            </button>
          </div>
        </div>

        <div class="hidden md:flex flex-col items-center justify-center p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-center min-w-[200px]">
          <span class="text-[10px] uppercase font-bold tracking-widest text-white/80 mb-1">Focus Points</span>
          <span class="text-3xl font-bold font-serif text-white">💎 {{ store.user().points }}</span>
          <span class="text-xs text-white/70 mt-1 font-medium">Rank: {{ store.userRank() }}</span>
        </div>

        <div class="absolute top-[-50px] right-[-50px] w-64 h-64 bg-[#99AA6C] rounded-full blur-3xl opacity-50 pointer-events-none"></div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Streak Card -->
        <div class="bg-white rounded-2xl p-5 border border-[#E5DFD3] shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-[#D27D56]/15 text-[#D27D56] flex items-center justify-center font-bold text-2xl border border-[#D27D56]/20">
            <span class="material-icons">local_fire_department</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-[#A69F96] block uppercase tracking-widest">Streak</span>
            <div class="text-2xl font-bold text-[#3D3833]">{{ store.user().streak }} <span class="text-xs font-normal text-[#A69F96]">Days</span></div>
          </div>
        </div>

        <!-- Points Balance Card -->
        <div class="bg-white rounded-2xl p-5 border border-[#E5DFD3] shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-2xl border border-[#8A9A5B]/20">
            <span class="material-icons">stars</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-[#A69F96] block uppercase tracking-widest">Points Balance</span>
            <div class="text-2xl font-bold text-[#8A9A5B]">{{ store.user().points }} <span class="text-xs font-normal text-[#A69F96]">PTS</span></div>
          </div>
        </div>

        <!-- Total Focus Hours -->
        <div class="bg-white rounded-2xl p-5 border border-[#E5DFD3] shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-[#3D3833]/10 text-[#3D3833] flex items-center justify-center font-bold text-2xl border border-[#E5DFD3]">
            <span class="material-icons">schedule</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-[#A69F96] block uppercase tracking-widest">Focus Time</span>
            <div class="text-2xl font-bold text-[#3D3833]">{{ (store.user().totalFocusMinutes / 60).toFixed(1) }} <span class="text-xs font-normal text-[#A69F96]">Hours</span></div>
          </div>
        </div>

        <!-- Completed Tasks -->
        <div class="bg-white rounded-2xl p-5 border border-[#E5DFD3] shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-2xl border border-[#8A9A5B]/20">
            <span class="material-icons">task_alt</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-[#A69F96] block uppercase tracking-widest">Tasks Done</span>
            <div class="text-2xl font-bold text-[#3D3833]">{{ store.user().completedTasksCount }} <span class="text-xs font-normal text-[#A69F96]">Done</span></div>
          </div>
        </div>
      </div>

      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Task Management List -->
        <div class="lg:col-span-8 bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5DFD3] shadow-xs space-y-4 flex flex-col">
          <div class="flex items-center justify-between pb-4 border-b border-[#E5DFD3]">
            <div>
              <h2 class="text-xl font-bold text-[#3D3833] flex items-center space-x-2">
                <span class="material-icons text-[#8A9A5B]">list_alt</span>
                <span>Today's Study Missions</span>
              </h2>
              <p class="text-xs text-[#A69F96]">Click Start Focus to begin a distraction-free study session</p>
            </div>

            <button
              (click)="openTaskModal.set(true)"
              class="px-4 py-2 bg-[#F7F3EF] text-[#8A9A5B] hover:bg-[#EAE4D9] px-4 py-2 rounded-full text-xs font-bold border border-[#E5DFD3] transition-colors cursor-pointer flex items-center space-x-1"
            >
              <span class="material-icons text-sm">add</span>
              <span>Add New Task</span>
            </button>
          </div>

          <!-- Task Cards List -->
          <div class="space-y-3 flex-1">
            @for (task of store.tasks(); track task.id) {
              <div class="p-4 bg-[#FDFBF9] border border-[#E5DFD3] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#8A9A5B]/40 transition-colors">
                <div class="space-y-1">
                  <div class="flex items-center space-x-2">
                    <span [class]="getDifficultyBadge(task.difficulty)" class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {{ task.difficulty }}
                    </span>
                    <span class="text-xs font-medium text-[#4A443F] bg-[#F2EDE4] px-2.5 py-0.5 rounded-full border border-[#E5DFD3]">
                      {{ task.category }}
                    </span>
                    <span class="text-xs font-bold text-[#8A9A5B]">
                      +{{ task.bonusPoints }} 💎
                    </span>
                  </div>

                  <h3 [class.line-through]="task.status === 'completed'" [class.opacity-60]="task.status === 'completed'" class="font-bold text-[#3D3833] text-base leading-snug">
                    {{ task.name }}
                  </h3>

                  @if (task.description) {
                    <p class="text-xs text-[#A69F96] line-clamp-1 italic">
                      {{ task.description }}
                    </p>
                  }
                </div>

                <div class="flex items-center space-x-2 self-end sm:self-center">
                  <span class="text-xs font-semibold text-[#A69F96] flex items-center space-x-1 mr-1">
                    <span class="material-icons text-sm">timer</span>
                    <span>{{ task.durationMin }}m</span>
                  </span>

                  @if (task.status !== 'completed') {
                    <button
                      (click)="store.startFocusSession(task)"
                      class="px-4 py-2 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
                    >
                      <span class="material-icons text-sm">play_arrow</span>
                      <span>Start Focus</span>
                    </button>
                  } @else {
                    <span class="px-3 py-1 bg-[#8A9A5B]/10 text-[#8A9A5B] font-bold text-xs rounded-full border border-[#8A9A5B]/30 flex items-center space-x-1">
                      <span class="material-icons text-sm">check_circle</span>
                      <span>Completed</span>
                    </span>
                  }

                  <button
                    (click)="store.deleteTask(task.id)"
                    title="Delete task"
                    class="p-2 text-[#A69F96] hover:text-[#D27D56] rounded-xl hover:bg-[#D27D56]/10 transition-colors cursor-pointer"
                  >
                    <span class="material-icons text-sm">delete_outline</span>
                  </button>
                </div>
              </div>
            } @empty {
              <div class="text-center py-12 text-[#A69F96]">
                <span class="material-icons text-4xl block mb-2 text-[#E5DFD3]">task</span>
                <p class="text-sm font-medium">No tasks created yet. Click "+ Add New Task" to set your study goals!</p>
              </div>
            }
          </div>
        </div>

        <!-- Sidebar Widgets: AI Study Ally & Virtual Store Teaser -->
        <div class="lg:col-span-4 space-y-6">
          
          <!-- AI Study Ally Card -->
          <div class="bg-[#F2EDE4] rounded-[32px] p-6 border border-[#E5DFD3] flex flex-col justify-between space-y-4">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xs text-sm">✨</div>
              <h3 class="text-xs font-bold uppercase tracking-widest text-[#3D3833]">AI Study Ally</h3>
            </div>

            <div class="bg-white p-4 rounded-2xl rounded-tl-none shadow-xs border border-[#E5DFD3]">
              <p class="text-xs text-[#4A443F] leading-relaxed">
                "Hello {{ store.user().name }}! Ready to tackle your study goals? I can help explain tough topics, format formulas, or quiz you!"
              </p>
            </div>

            <button
              (click)="store.setView('ai')"
              class="w-full py-3 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Chat with AI Ally</span>
              <span class="material-icons text-sm">arrow_forward</span>
            </button>
          </div>

          <!-- Virtual Store Teaser Card -->
          <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#3D3833] text-sm flex items-center space-x-1.5">
                <span class="material-icons text-[#D27D56] text-lg">shopping_bag</span>
                <span>Virtual Rewards</span>
              </h3>
              <span class="text-xs font-bold text-[#8A9A5B]">💎 {{ store.user().points }}</span>
            </div>

            <p class="text-xs text-[#A69F96] leading-relaxed">
              Redeem earned study points for custom theme soundscapes, coffee pass badges, and personal reward breaks!
            </p>

            <button
              (click)="store.setView('store')"
              class="w-full py-2.5 bg-[#F7F3EF] hover:bg-[#EAE4D9] text-[#3D3833] font-bold rounded-full text-xs border border-[#E5DFD3] transition-colors text-center cursor-pointer"
            >
              Explore Store Rewards
            </button>
          </div>
        </div>
      </div>

      <!-- Task Modal Container -->
      @if (openTaskModal()) {
        <div class="fixed inset-0 z-50 bg-[#3D3833]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <app-task-form (closeModal)="openTaskModal.set(false)" />
        </div>
      }
    </div>
  `,
})
export class DashboardComponent {
  readonly store = inject(StoreStateService);
  openTaskModal = signal(false);

  getDifficultyBadge(diff: string): string {
    if (diff === 'easy') return 'bg-[#E5DFD3] text-[#3D3833] border border-[#D8D0C3]';
    if (diff === 'medium') return 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]';
    return 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]';
  }

  startQuickFocus(): void {
    const quickTask: Task = {
      id: 'quick-' + Date.now(),
      name: '25-Minute Quick Focus Sprint',
      category: 'General Study',
      description: 'Pomodoro focus block to tackle top priority study goals.',
      difficulty: 'medium',
      durationMin: 25,
      bonusPoints: 100,
      status: 'in_progress',
      createdAt: new Date().toISOString(),
    };
    this.store.startFocusSession(quickTask);
  }
}
