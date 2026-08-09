import {
  Component,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { StoreStateService, AppTheme, AppLanguage } from '../../services/store-state';

interface ThemeOption {
  id: AppTheme;
  label: string;
  desc: string;
  badgeBg: string;
}

interface LanguageOption {
  code: AppLanguage;
  name: string;
  flag: string;
}

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      
      <!-- Settings Header -->
      <div class="flex items-center space-x-3 pb-4 border-b border-[#E5DFD3]">
        <div class="w-12 h-12 rounded-2xl bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-2xl border border-[#8A9A5B]/20">
          <span class="material-icons">settings</span>
        </div>
        <div>
          <h1 class="text-2xl font-bold font-serif text-[#3D3833] tracking-tight">App Settings & Preferences</h1>
          <p class="text-xs text-[#A69F96]">Customize visual theme palettes, language, and study session defaults.</p>
        </div>
      </div>

      <!-- Theme Selector Card -->
      <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
        <div>
          <h2 class="font-bold font-serif text-[#3D3833] text-base flex items-center space-x-2">
            <span class="material-icons text-[#8A9A5B]">palette</span>
            <span>App Color Theme Palette</span>
          </h2>
          <p class="text-xs text-[#A69F96]">Select a comforting color palette optimized for long study sessions without eye strain.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          @for (t of themes; track t.id) {
            <button
              (click)="store.setTheme(t.id)"
              [class]="store.currentTheme() === t.id ? 'ring-2 ring-[#8A9A5B] border-[#8A9A5B]/40 bg-[#8A9A5B]/10' : 'border-[#E5DFD3] hover:bg-[#FDFBF9]'"
              class="p-4 rounded-2xl border text-left transition-all space-y-2 flex flex-col justify-between cursor-pointer"
            >
              <div class="flex items-center justify-between">
                <span class="font-bold text-xs text-[#3D3833]">{{ t.label }}</span>
                <span [class]="t.badgeBg" class="w-4 h-4 rounded-full border border-white/40 shadow-2xs"></span>
              </div>
              <p class="text-[11px] text-[#A69F96]">{{ t.desc }}</p>
            </button>
          }
        </div>
      </div>

      <!-- Language Selector Card -->
      <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
        <div>
          <h2 class="font-bold font-serif text-[#3D3833] text-base flex items-center space-x-2">
            <span class="material-icons text-[#8A9A5B]">language</span>
            <span>App Language</span>
          </h2>
          <p class="text-xs text-[#A69F96]">Choose your preferred display language for the FocusSpace interface.</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          @for (lang of languages; track lang.code) {
            <button
              (click)="store.setLanguage(lang.code)"
              [class]="store.currentLanguage() === lang.code ? 'bg-[#8A9A5B] text-white font-bold shadow-xs' : 'bg-[#FDFBF9] text-[#3D3833] font-semibold border border-[#E5DFD3] hover:bg-[#F2EDE4]'"
              class="p-3 rounded-full text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>{{ lang.flag }}</span>
              <span>{{ lang.name }}</span>
            </button>
          }
        </div>
      </div>

      <!-- Account & Data Management Card -->
      <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
        <div>
          <h2 class="font-bold font-serif text-[#3D3833] text-base flex items-center space-x-2">
            <span class="material-icons text-[#D27D56]">storage</span>
            <span>Data & Local Storage</span>
          </h2>
          <p class="text-xs text-[#A69F96]">All your tasks, streak metrics, and custom rewards are saved locally in your browser.</p>
        </div>

        <div class="pt-3 flex items-center justify-between border-t border-[#E5DFD3]">
          <div>
            <span class="text-xs font-bold text-[#3D3833]">Reset Local App Data</span>
            <p class="text-[11px] text-[#A69F96]">Restores default tasks, rewards, and clears cached local state.</p>
          </div>

          <button
            (click)="onReset()"
            class="px-4 py-2 bg-[#D27D56]/15 hover:bg-[#D27D56]/25 text-[#D27D56] border border-[#D27D56]/30 font-bold text-xs rounded-full transition-colors cursor-pointer"
          >
            Reset App Data
          </button>
        </div>
      </div>
    </div>
  `,
})
export class SettingsComponent {
  readonly store = inject(StoreStateService);

  readonly themes: ThemeOption[] = [
    { id: 'soft-sage', label: 'Soft Sage (Default)', desc: 'Warm neutral light canvas with soothing sage green highlights.', badgeBg: 'bg-emerald-500' },
    { id: 'nordic-dusk', label: 'Nordic Dusk (Dark)', desc: 'Calming slate dark theme designed for night-time focus sessions.', badgeBg: 'bg-slate-800' },
    { id: 'lavender-mist', label: 'Lavender Mist', desc: 'Cozy pastel lavender backdrop ideal for reading and writing.', badgeBg: 'bg-purple-400' },
    { id: 'sunset-horizon', label: 'Sunset Horizon', desc: 'Warm cream canvas with amber accents for an inviting atmosphere.', badgeBg: 'bg-amber-500' },
    { id: 'emerald-sanctuary', label: 'Emerald Sanctuary', desc: 'Vibrant forest dark aesthetic for deep immersion.', badgeBg: 'bg-teal-600' },
  ];

  readonly languages: LanguageOption[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ];

  onReset(): void {
    if (confirm('Are you sure you want to reset all local data? This will restore default tasks and rewards.')) {
      this.store.resetAllData();
    }
  }
}
