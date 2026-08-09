import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnDestroy,
} from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { AudioService } from '../../services/audio';

@Component({
  selector: 'app-focus-mode',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <div [class]="isFullscreen() ? 'fixed inset-0 z-50 overflow-y-auto bg-[#FDFBF9] text-[#3D3833] p-6 flex flex-col justify-between' : 'p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6'">
      
      <!-- Top Bar / Header -->
      <div class="flex items-center justify-between pb-4 border-b border-[#E5DFD3]">
        <div class="flex items-center space-x-3">
          <button
            (click)="store.setView('dashboard')"
            class="p-2 rounded-xl bg-[#F2EDE4] hover:bg-[#EAE4D9] text-[#3D3833] transition-colors flex items-center space-x-1 cursor-pointer"
          >
            <span class="material-icons text-lg">arrow_back</span>
            <span class="text-xs font-semibold hidden sm:inline">Dashboard</span>
          </button>
          <div>
            <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-[#8A9A5B]/15 text-[#8A9A5B] border border-[#8A9A5B]/20 uppercase tracking-widest">
              Focus Sanctuary
            </span>
            <h2 class="text-xl sm:text-2xl font-bold font-serif text-[#3D3833] tracking-tight leading-snug">
              {{ activeTask() ? activeTask()?.name : 'Deep Focus Session' }}
            </h2>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <!-- Fullscreen Toggle -->
          <button
            (click)="toggleFullscreen()"
            title="Toggle Fullscreen Focus"
            class="p-2.5 rounded-xl bg-[#F2EDE4] hover:bg-[#EAE4D9] text-[#3D3833] transition-colors cursor-pointer"
          >
            <span class="material-icons text-xl">{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</span>
          </button>
        </div>
      </div>

      <!-- Main Focus Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- Timer Circle Container -->
        <div class="lg:col-span-7 bg-[#8A9A5B] text-white rounded-[32px] p-6 sm:p-8 shadow-xl shadow-[#8A9A5B]/20 text-center flex flex-col items-center justify-center relative overflow-hidden">
          
          <!-- Task Category & Target -->
          <div class="relative z-10 mb-2 flex items-center space-x-2">
            <span class="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md text-white border border-white/20">
              <span class="material-icons text-xs align-middle mr-1">category</span>
              {{ activeTask() ? activeTask()?.category : 'General Deep Focus' }}
            </span>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#D27D56] text-white shadow-xs">
              +{{ activeTask() ? activeTask()?.bonusPoints : 100 }} 💎 Reward
            </span>
          </div>

          <!-- Circular Timer SVG & Digital Display -->
          <div class="relative w-64 h-64 sm:w-72 sm:h-72 my-2 flex items-center justify-center">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <!-- Background track -->
              <circle
                cx="50"
                cy="50"
                r="42"
                class="stroke-white/20"
                stroke-width="5"
                fill="transparent"
              />
              <!-- Progress ring -->
              <circle
                cx="50"
                cy="50"
                r="42"
                class="stroke-white transition-all duration-1000 ease-linear"
                stroke-width="5"
                stroke-linecap="round"
                fill="transparent"
                [attr.stroke-dasharray]="263.89"
                [attr.stroke-dashoffset]="strokeOffset()"
              />
            </svg>

            <!-- Center Digital Time Display -->
            <div class="absolute inset-0 flex flex-col items-center justify-center z-10">
              <span class="text-5xl sm:text-6xl font-light font-serif tracking-tight text-white drop-shadow-xs">
                {{ formattedTime() }}
              </span>
              <span class="text-xs font-bold tracking-widest uppercase mt-2 text-white/80">
                {{ isRunning() ? 'Focusing...' : isPaused() ? 'Paused' : 'Ready' }}
              </span>
            </div>
          </div>

          <!-- Timer Controls -->
          <div class="relative z-10 flex items-center justify-center space-x-3 mt-2">
            @if (!isRunning()) {
              <button
                (click)="startTimer()"
                class="px-8 py-3.5 bg-white text-[#8A9A5B] font-bold rounded-full shadow-md hover:bg-slate-50 transition-all transform hover:-translate-y-0.5 flex items-center space-x-2 text-base cursor-pointer"
              >
                <span class="material-icons">play_arrow</span>
                <span>{{ isPaused() ? 'Resume Focus' : 'Start Focus Session' }}</span>
              </button>
            } @else {
              <button
                (click)="pauseTimer()"
                class="px-6 py-3 bg-[#D27D56] hover:bg-[#C16C45] text-white font-bold rounded-full shadow-md transition-all flex items-center space-x-2 text-sm cursor-pointer"
              >
                <span class="material-icons">pause</span>
                <span>Pause</span>
              </button>
            }

            <button
              (click)="resetTimer()"
              title="Reset Timer"
              class="p-3.5 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors cursor-pointer"
            >
              <span class="material-icons text-xl">replay</span>
            </button>

            <button
              (click)="completeSessionEarly()"
              title="Complete Task Now"
              class="px-4 py-3 bg-[#7B8B4F] hover:bg-[#6C7B42] text-white rounded-full font-bold text-xs transition-colors flex items-center space-x-1 cursor-pointer"
            >
              <span class="material-icons text-base">check_circle</span>
              <span>Finish Task</span>
            </button>
          </div>

          <!-- Motivational Banner -->
          <div class="mt-6 pt-4 border-t border-white/20 w-full text-xs text-white/80 italic font-serif">
            "The successful warrior is the average person, with laser-like focus."
          </div>
        </div>

        <!-- Ambient Soundscapes Deck -->
        <div class="lg:col-span-5 bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
            <div class="flex items-center space-x-2">
              <span class="material-icons text-[#8A9A5B]">graphic_eq</span>
              <h3 class="font-bold text-[#3D3833] text-base">Ambient Soundscapes</h3>
            </div>
            
            <button
              (click)="audio.toggleMute()"
              class="text-xs font-bold px-3 py-1 rounded-full bg-[#F2EDE4] text-[#3D3833] hover:bg-[#EAE4D9] flex items-center space-x-1 cursor-pointer"
            >
              <span class="material-icons text-sm">{{ audio.isMuted() ? 'volume_off' : 'volume_up' }}</span>
              <span>{{ audio.isMuted() ? 'Unmute' : 'Mute' }}</span>
            </button>
          </div>

          <p class="text-xs text-[#A69F96]">
            Play synthesized calming white noise and nature soundscapes to eliminate distractions:
          </p>

          <!-- Master Volume Slider -->
          <div class="p-3.5 bg-[#FDFBF9] border border-[#E5DFD3] rounded-2xl flex items-center space-x-3">
            <span class="material-icons text-[#A69F96] text-sm">volume_down</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              [value]="audio.masterVolume()"
              (input)="onMasterVolumeChange($event)"
              class="w-full accent-[#8A9A5B] h-1.5 bg-[#E5DFD3] rounded-lg cursor-pointer"
            />
            <span class="material-icons text-[#A69F96] text-sm">volume_up</span>
          </div>

          <!-- Sound Tracks List -->
          <div class="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            @for (track of audio.tracks(); track track.id) {
              <div
                [class]="track.isPlaying ? 'border-[#8A9A5B] bg-[#8A9A5B]/10' : 'border-[#E5DFD3] bg-[#FDFBF9]'"
                class="p-3.5 rounded-2xl border transition-all flex flex-col space-y-2"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <button
                      (click)="audio.toggleTrack(track.id)"
                      [class]="track.isPlaying ? 'bg-[#8A9A5B] text-white shadow-xs' : 'bg-[#E5DFD3] text-[#3D3833] hover:bg-[#D8D0C3]'"
                      class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                    >
                      <span class="material-icons text-lg">{{ track.isPlaying ? 'pause' : 'play_arrow' }}</span>
                    </button>
                    <div>
                      <h4 class="text-xs font-bold text-[#3D3833] flex items-center space-x-1">
                        <span class="material-icons text-xs text-[#8A9A5B]">{{ track.icon }}</span>
                        <span>{{ track.name }}</span>
                      </h4>
                      <p class="text-[10px] text-[#A69F96] leading-tight">{{ track.description }}</p>
                    </div>
                  </div>

                  @if (track.isPlaying) {
                    <span class="flex h-2 w-2 relative">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8A9A5B] opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-2 w-2 bg-[#8A9A5B]"></span>
                    </span>
                  }
                </div>

                <!-- Individual Track Volume -->
                @if (track.isPlaying) {
                  <div class="flex items-center space-x-2 pt-1">
                    <span class="text-[10px] font-bold text-[#A69F96]">Vol</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      [value]="track.volume"
                      (input)="onTrackVolumeChange(track.id, $event)"
                      class="w-full accent-[#8A9A5B] h-1 bg-[#E5DFD3] rounded-lg cursor-pointer"
                    />
                  </div>
                }
              </div>
            }
          </div>

          <button
            (click)="audio.stopAll()"
            class="w-full py-2 text-xs font-bold text-[#A69F96] hover:text-[#D27D56] transition-colors text-center cursor-pointer"
          >
            Stop All Audio Tracks
          </button>
        </div>
      </div>

      <!-- Celebration Modal on Task Completion -->
      @if (showCompletionModal()) {
        <div class="fixed inset-0 z-50 bg-[#3D3833]/50 backdrop-blur-md flex items-center justify-center p-4">
          <div class="bg-white rounded-[32px] p-8 max-w-md w-full border border-[#E5DFD3] shadow-2xl text-center space-y-4">
            <div class="w-16 h-16 rounded-full bg-[#8A9A5B]/20 text-[#8A9A5B] mx-auto flex items-center justify-center font-extrabold text-3xl border border-[#8A9A5B]/30 shadow-inner">
              <span class="material-icons text-4xl">emoji_events</span>
            </div>

            <h3 class="text-2xl font-bold font-serif text-[#3D3833] tracking-tight">
              Focus Session Completed! 🎉
            </h3>
            <p class="text-sm text-[#4A443F]">
              Outstanding work! You focused uninterrupted for <strong class="text-[#8A9A5B]">{{ completedDuration() }} minutes</strong>.
            </p>

            <div class="p-4 bg-[#F2EDE4] rounded-2xl border border-[#E5DFD3] flex items-center justify-around">
              <div>
                <span class="block text-[10px] font-bold uppercase tracking-widest text-[#A69F96]">Points Awarded</span>
                <span class="text-2xl font-bold text-[#8A9A5B]">+{{ awardedPoints() }} 💎</span>
              </div>
              <div class="w-px h-8 bg-[#E5DFD3]"></div>
              <div>
                <span class="block text-[10px] font-bold uppercase tracking-widest text-[#A69F96]">Current Streak</span>
                <span class="text-2xl font-bold text-[#D27D56]">{{ store.user().streak }} Days 🔥</span>
              </div>
            </div>

            <button
              (click)="dismissCelebration()"
              class="w-full py-3.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full shadow-md transition-all cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class FocusModeComponent implements OnDestroy {
  readonly store = inject(StoreStateService);
  readonly audio = inject(AudioService);

  activeTask = computed(() => this.store.activeFocusTask());

  totalSeconds = signal(1800); // default 30 mins = 1800s
  remainingSeconds = signal(1800);
  isRunning = signal(false);
  isPaused = signal(false);
  isFullscreen = signal(false);

  showCompletionModal = signal(false);
  completedDuration = signal(30);
  awardedPoints = signal(100);

  private timerInterval: unknown = null;

  constructor() {
    const task = this.activeTask();
    if (task) {
      const secs = task.durationMin * 60;
      this.totalSeconds.set(secs);
      this.remainingSeconds.set(secs);
    }
  }

  ngOnDestroy(): void {
    this.stopInterval();
  }

  formattedTime = computed(() => {
    const total = this.remainingSeconds();
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  });

  strokeOffset = computed(() => {
    const total = this.totalSeconds();
    const current = this.remainingSeconds();
    if (total <= 0) return 0;
    const fraction = current / total;
    const circumference = 263.89; // 2 * pi * 42
    return circumference * (1 - fraction);
  });

  startTimer(): void {
    if (this.remainingSeconds() <= 0) {
      this.resetTimer();
    }
    this.isRunning.set(true);
    this.isPaused.set(false);

    this.stopInterval();
    this.timerInterval = setInterval(() => {
      const rem = this.remainingSeconds();
      if (rem > 1) {
        this.remainingSeconds.set(rem - 1);
      } else {
        this.remainingSeconds.set(0);
        this.onTimerFinished();
      }
    }, 1000);
  }

  pauseTimer(): void {
    this.isRunning.set(false);
    this.isPaused.set(true);
    this.stopInterval();
  }

  resetTimer(): void {
    this.stopInterval();
    this.isRunning.set(false);
    this.isPaused.set(false);
    this.remainingSeconds.set(this.totalSeconds());
  }

  completeSessionEarly(): void {
    this.onTimerFinished();
  }

  private onTimerFinished(): void {
    this.stopInterval();
    this.isRunning.set(false);
    this.isPaused.set(false);

    // Audio chime
    this.audio.playCompletionChime();

    const task = this.activeTask();
    const durationMin = Math.round(this.totalSeconds() / 60);
    const pts = task ? task.bonusPoints : 100;

    this.completedDuration.set(durationMin);
    this.awardedPoints.set(pts);

    if (task) {
      this.store.completeTask(task.id, durationMin);
    }

    this.showCompletionModal.set(true);
  }

  dismissCelebration(): void {
    this.showCompletionModal.set(false);
    this.store.setView('dashboard');
  }

  toggleFullscreen(): void {
    this.isFullscreen.update((f) => !f);
  }

  onMasterVolumeChange(event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.audio.setMasterVolume(val);
  }

  onTrackVolumeChange(trackId: string, event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.audio.setTrackVolume(trackId, val);
  }

  private stopInterval(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval as number);
      this.timerInterval = null;
    }
  }
}
