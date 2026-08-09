import { Component, ChangeDetectionStrategy, inject, output, signal } from '@angular/core';
import { StoreStateService, TaskDifficulty } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-task-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl max-w-xl w-full mx-auto">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
        <div class="flex items-center space-x-2.5">
          <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <span class="material-icons text-xl">add_task</span>
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">Create New Study Task</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Set task goals and calculate earned focus points</p>
          </div>
        </div>
        <button (click)="closeModal.emit()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg">
          <span class="material-icons">close</span>
        </button>
      </div>

      <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="space-y-4">
        <!-- Task Name -->
        <div>
          <label for="tf_name" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Task Title <span class="text-rose-500">*</span>
          </label>
          <input
            id="tf_name"
            type="text"
            formControlName="name"
            placeholder="e.g. Calculus III Vector Integrals Review"
            class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Category -->
          <div>
            <label for="tf_category" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Subject Category
            </label>
            <select
              id="tf_category"
              formControlName="category"
              class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            >
              @for (cat of categories; track cat) {
                <option [value]="cat">{{ cat }}</option>
              }
            </select>
          </div>

          <!-- Target Duration -->
          <div>
            <label for="tf_duration" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Target Duration (Minutes)
            </label>
            <div class="flex items-center space-x-2">
              <input
                id="tf_duration"
                type="number"
                min="5"
                max="180"
                step="5"
                formControlName="durationMin"
                (input)="updateBonusPreview()"
                class="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <span class="text-xs text-slate-500 font-medium">mins</span>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div>
          <label for="tf_description" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Task Description & Sub-goals
          </label>
          <textarea
            id="tf_description"
            rows="2"
            formControlName="description"
            placeholder="e.g. Complete problems 1-10 on Green's Theorem. Review key formula sheet."
            class="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          ></textarea>
        </div>

        <!-- Difficulty Level Selector -->
        <div>
          <span class="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Difficulty Level
          </span>
          <div class="grid grid-cols-3 gap-3">
            <button
              type="button"
              (click)="setDifficulty('easy')"
              [class]="getDifficultyBtnClass('easy')"
              class="py-2.5 px-3 rounded-xl border text-center text-xs font-semibold transition-all flex flex-col items-center space-y-1"
            >
              <span class="material-icons text-base">sentiment_satisfied_alt</span>
              <span>Easy (50 Pts)</span>
            </button>
            <button
              type="button"
              (click)="setDifficulty('medium')"
              [class]="getDifficultyBtnClass('medium')"
              class="py-2.5 px-3 rounded-xl border text-center text-xs font-semibold transition-all flex flex-col items-center space-y-1"
            >
              <span class="material-icons text-base">psychology</span>
              <span>Medium (100 Pts)</span>
            </button>
            <button
              type="button"
              (click)="setDifficulty('hard')"
              [class]="getDifficultyBtnClass('hard')"
              class="py-2.5 px-3 rounded-xl border text-center text-xs font-semibold transition-all flex flex-col items-center space-y-1"
            >
              <span class="material-icons text-base">whatshot</span>
              <span>Hard (200 Pts)</span>
            </button>
          </div>
        </div>

        <!-- Calculated Bonus Points Display -->
        <div class="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-extrabold text-xl">
              <span class="material-icons">stars</span>
            </div>
            <div>
              <p class="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">Calculated Bonus Reward</p>
              <p class="text-xs text-amber-700 dark:text-amber-400">Based on difficulty + {{ taskForm.value.durationMin }}m focus duration</p>
            </div>
          </div>
          <div class="text-right">
            <span class="text-2xl font-black text-amber-600 dark:text-amber-400">+{{ calculatedPoints() }}</span>
            <span class="text-xs font-semibold text-amber-700 dark:text-amber-300 block">PTS</span>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="flex items-center justify-end space-x-3 pt-3">
          <button
            type="button"
            (click)="closeModal.emit()"
            class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="taskForm.invalid"
            class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center space-x-1.5 disabled:opacity-50"
          >
            <span class="material-icons text-base">check_circle</span>
            <span>Save Task</span>
          </button>
        </div>
      </form>
    </div>
  `,
})
export class TaskFormComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  closeModal = output<void>();

  categories = [
    'Computer Science',
    'Mathematics',
    'Literature & Essay',
    'Science & Biology',
    'History & Politics',
    'Languages',
    'Exam Prep',
    'General Study',
  ];

  taskForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    category: ['Computer Science'],
    description: [''],
    difficulty: ['medium' as TaskDifficulty],
    durationMin: [30, [Validators.required, Validators.min(5)]],
  });

  calculatedPoints = signal(120);

  constructor() {
    this.updateBonusPreview();
  }

  setDifficulty(diff: TaskDifficulty): void {
    this.taskForm.patchValue({ difficulty: diff });
    this.updateBonusPreview();
  }

  getDifficultyBtnClass(diff: TaskDifficulty): string {
    const current = this.taskForm.value.difficulty;
    if (current === diff) {
      if (diff === 'easy') return 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold';
      if (diff === 'medium') return 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300 font-bold';
      return 'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300 font-bold';
    }
    return 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100';
  }

  updateBonusPreview(): void {
    const diff = (this.taskForm.value.difficulty || 'medium') as TaskDifficulty;
    const duration = this.taskForm.value.durationMin || 30;
    const pts = this.store.calculateBonusPoints(diff, duration);
    this.calculatedPoints.set(pts);
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const val = this.taskForm.value;
      const diff = (val.difficulty || 'medium') as TaskDifficulty;
      const duration = val.durationMin || 30;
      const bonus = this.store.calculateBonusPoints(diff, duration);

      this.store.addTask({
        name: val.name!,
        category: val.category || 'General Study',
        description: val.description || '',
        difficulty: diff,
        durationMin: duration,
        bonusPoints: bonus,
      });

      this.closeModal.emit();
    }
  }
}
