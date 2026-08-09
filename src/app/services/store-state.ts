import { Injectable, signal, computed, effect } from '@angular/core';

export type AppView =
  | 'auth'
  | 'dashboard'
  | 'tasks'
  | 'focus'
  | 'store'
  | 'community'
  | 'ai'
  | 'profile'
  | 'settings'
  | 'support';

export type TaskDifficulty = 'easy' | 'medium' | 'hard';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  name: string;
  category: string;
  description: string;
  difficulty: TaskDifficulty;
  durationMin: number;
  bonusPoints: number;
  status: TaskStatus;
  createdAt: string;
  completedAt?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatar: string;
  streak: number;
  points: number;
  totalFocusMinutes: number;
  completedTasksCount: number;
  dailyGoalMinutes: number;
  memberSince: string;
  isAuthenticated: boolean;
  levelTitle: string;
}

export interface RewardItem {
  id: string;
  title: string;
  category: 'theme' | 'badge' | 'pass' | 'sound' | 'custom';
  description: string;
  cost: number;
  icon: string;
  unlocked: boolean;
  isCustom?: boolean;
}

export interface CommunityComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  avatar: string;
  title: string;
  category: string;
  content: string;
  likes: number;
  hasLiked?: boolean;
  createdAt: string;
  comments: CommunityComment[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export type AppTheme =
  | 'soft-sage'
  | 'nordic-dusk'
  | 'lavender-mist'
  | 'sunset-horizon'
  | 'emerald-sanctuary';

export type AppLanguage = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'pt' | 'zh';

const STORAGE_KEY = 'focusspace_app_data_v1';

@Injectable({
  providedIn: 'root',
})
export class StoreStateService {
  private isBrowser = typeof window !== 'undefined';

  // State Signals
  readonly activeView = signal<AppView>('dashboard');
  readonly currentTheme = signal<AppTheme>('soft-sage');
  readonly currentLanguage = signal<AppLanguage>('en');

  readonly user = signal<UserProfile>({
    name: 'Alex Rivera',
    email: 'alex.rivera@study.edu',
    bio: 'Computer Science student dedicated to deep focus, active recall, and continuous learning.',
    avatar: 'scholar_1',
    streak: 5,
    points: 450,
    totalFocusMinutes: 380,
    completedTasksCount: 12,
    dailyGoalMinutes: 120,
    memberSince: 'August 2026',
    isAuthenticated: true,
    levelTitle: 'Scholar Scholar V',
  });

  readonly tasks = signal<Task[]>([
    {
      id: 'task-1',
      name: 'Algorithm Design & Binary Trees Review',
      category: 'Computer Science',
      description: 'Practice 5 LeetCode medium problems on binary search trees and tree traversal.',
      difficulty: 'hard',
      durationMin: 45,
      bonusPoints: 200,
      status: 'todo',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-2',
      name: 'Calculus III Vector Integrals',
      category: 'Mathematics',
      description: 'Work through Chapter 14 problems on Green Theorem and Surface Integrals.',
      difficulty: 'medium',
      durationMin: 30,
      bonusPoints: 100,
      status: 'todo',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      name: 'Modern World History Essay Outline',
      category: 'History',
      description: 'Synthesize sources and outline thesis statement for Industrial Revolution impact paper.',
      difficulty: 'easy',
      durationMin: 25,
      bonusPoints: 50,
      status: 'completed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      completedAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ]);

  readonly activeFocusTask = signal<Task | null>(null);

  readonly rewards = signal<RewardItem[]>([
    {
      id: 'reward-dark-theme',
      title: 'Nordic Dusk Theme',
      category: 'theme',
      description: 'Unlock a calming deep slate dark palette for night study sessions.',
      cost: 200,
      icon: 'dark_mode',
      unlocked: false,
    },
    {
      id: 'reward-lavender-theme',
      title: 'Lavender Mist Theme',
      category: 'theme',
      description: 'A cozy, pastel lavender theme designed for soothing reading.',
      cost: 250,
      icon: 'palette',
      unlocked: false,
    },
    {
      id: 'reward-badge-master',
      title: 'Master Scholar Avatar Frame',
      category: 'badge',
      description: 'Display a shiny golden laurel badge on your community posts and profile.',
      cost: 300,
      icon: 'workspace_premium',
      unlocked: true,
    },
    {
      id: 'reward-coffee-pass',
      title: 'Guilt-Free Coffee Pass',
      category: 'pass',
      description: 'Treat yourself to a special brew after completing 3 hard focus blocks.',
      cost: 150,
      icon: 'coffee',
      unlocked: false,
    },
    {
      id: 'reward-gaming-pass',
      title: '1-Hour Gaming Reward',
      category: 'pass',
      description: 'Exchange 400 focus points for an uninterrupted guilt-free gaming session.',
      cost: 400,
      icon: 'sports_esports',
      unlocked: false,
    },
  ]);

  readonly communityPosts = signal<CommunityPost[]>([
    {
      id: 'post-1',
      author: 'Sophia Lin',
      avatar: 'scholar_2',
      title: 'How I increased my study focus from 20 mins to 2 hours using Pomodoro + Ambient Rain',
      category: 'Study Techniques',
      content:
        'Hey everyone! I used to get distracted by my phone every 10 minutes. Switching to 25-min sprints paired with the Gentle Rain soundscape transformed my retention. What soundscape do you prefer for deep coding?',
      likes: 24,
      hasLiked: false,
      createdAt: '2 hours ago',
      comments: [
        {
          id: 'c-1',
          author: 'Alex Rivera',
          avatar: 'scholar_1',
          text: 'Gentle Rain is my absolute favorite too! Helps me stay in flow state for Calculus.',
          createdAt: '1 hour ago',
        },
        {
          id: 'c-2',
          author: 'David Kim',
          avatar: 'scholar_3',
          text: 'Pink noise is super effective when studying in noisy coffee shops!',
          createdAt: '45 mins ago',
        },
      ],
    },
    {
      id: 'post-2',
      author: 'Marcus Vance',
      avatar: 'scholar_4',
      title: 'Late Night Physics Exam Sprint — Join room!',
      category: 'Exam Prep',
      content:
        'Prepping for Quantum Mechanics exam tomorrow. Let us do a 3x 45-minute focus challenge together. Drop your goal in the comments!',
      likes: 18,
      hasLiked: true,
      createdAt: '4 hours ago',
      comments: [
        {
          id: 'c-3',
          author: 'Elena Rostova',
          avatar: 'scholar_5',
          text: 'Count me in! Finishing my thermodynamics practice problems tonight.',
          createdAt: '3 hours ago',
        },
      ],
    },
  ]);

  readonly chatMessages = signal<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: 'Hello Alex! I am your FocusSpace AI Study Assistant. I can help explain difficult subjects, create custom study schedules, summarize notes, or suggest active recall questions. What are we studying today?',
      timestamp: 'Just now',
    },
  ]);

  // Computed signals
  readonly uncompletedTasks = computed(() =>
    this.tasks().filter((t) => t.status !== 'completed')
  );
  readonly completedTasks = computed(() =>
    this.tasks().filter((t) => t.status === 'completed')
  );

  readonly userRank = computed(() => {
    const pts = this.user().points;
    if (pts < 200) return 'Focus Apprentice';
    if (pts < 500) return 'Dedicated Scholar';
    if (pts < 1000) return 'Focus Specialist';
    if (pts < 2000) return 'Grand Master Scholar';
    return 'Legendary Polymath';
  });

  constructor() {
    this.loadFromStorage();

    // Auto sync state changes to LocalStorage
    effect(() => {
      if (this.isBrowser) {
        const stateToSave = {
          user: this.user(),
          tasks: this.tasks(),
          rewards: this.rewards(),
          communityPosts: this.communityPosts(),
          chatMessages: this.chatMessages(),
          currentTheme: this.currentTheme(),
          currentLanguage: this.currentLanguage(),
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
        } catch (e) {
          console.warn('LocalStorage save failed:', e);
        }
      }
    });
  }

  // View Navigation
  setView(view: AppView): void {
    this.activeView.set(view);
  }

  setTheme(theme: AppTheme): void {
    this.currentTheme.set(theme);
  }

  setLanguage(lang: AppLanguage): void {
    this.currentLanguage.set(lang);
  }

  // Auth methods
  login(name: string, email: string): void {
    this.user.update((u) => ({
      ...u,
      name,
      email,
      isAuthenticated: true,
    }));
    this.setView('dashboard');
  }

  logout(): void {
    this.user.update((u) => ({ ...u, isAuthenticated: false }));
    this.setView('auth');
  }

  // Task methods
  calculateBonusPoints(difficulty: TaskDifficulty, durationMin: number): number {
    let base = 50;
    if (difficulty === 'medium') base = 100;
    if (difficulty === 'hard') base = 200;

    // Bonus for longer duration
    const durationBonus = Math.floor(durationMin / 15) * 10;
    return base + durationBonus;
  }

  addTask(task: Omit<Task, 'id' | 'status' | 'createdAt'>): void {
    const newTask: Task = {
      ...task,
      id: 'task-' + Date.now(),
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    this.tasks.update((list) => [newTask, ...list]);
  }

  deleteTask(taskId: string): void {
    this.tasks.update((list) => list.filter((t) => t.id !== taskId));
    if (this.activeFocusTask()?.id === taskId) {
      this.activeFocusTask.set(null);
    }
  }

  startFocusSession(task: Task): void {
    this.activeFocusTask.set(task);
    this.tasks.update((list) =>
      list.map((t) => (t.id === task.id ? { ...t, status: 'in_progress' } : t))
    );
    this.setView('focus');
  }

  completeTask(taskId: string, durationCompletedMin: number): void {
    const currentTasks = this.tasks();
    const task = currentTasks.find((t) => t.id === taskId);

    const ptsAwarded = task ? task.bonusPoints : 50;

    this.tasks.update((list) =>
      list.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed',
              completedAt: new Date().toISOString(),
            }
          : t
      )
    );

    // Update user metrics
    this.user.update((u) => {
      const newMinutes = u.totalFocusMinutes + durationCompletedMin;
      const newCount = u.completedTasksCount + 1;
      const newPts = u.points + ptsAwarded;
      return {
        ...u,
        points: newPts,
        totalFocusMinutes: newMinutes,
        completedTasksCount: newCount,
      };
    });

    if (this.activeFocusTask()?.id === taskId) {
      this.activeFocusTask.set(null);
    }
  }

  // Reward Store methods
  redeemReward(rewardId: string): boolean {
    const r = this.rewards().find((item) => item.id === rewardId);
    if (!r) return false;
    const userPts = this.user().points;

    if (userPts < r.cost) return false;

    // Deduct points & unlock reward
    this.user.update((u) => ({ ...u, points: u.points - r.cost }));
    this.rewards.update((list) =>
      list.map((item) => (item.id === rewardId ? { ...item, unlocked: true } : item))
    );

    // If theme, apply immediately
    if (r.id === 'reward-dark-theme') this.setTheme('nordic-dusk');
    if (r.id === 'reward-lavender-theme') this.setTheme('lavender-mist');

    return true;
  }

  addCustomReward(title: string, description: string, cost: number, icon: string): void {
    const newReward: RewardItem = {
      id: 'custom-' + Date.now(),
      title,
      category: 'custom',
      description,
      cost,
      icon: icon || 'card_giftcard',
      unlocked: false,
      isCustom: true,
    };
    this.rewards.update((list) => [newReward, ...list]);
  }

  // Community methods
  addPost(title: string, category: string, content: string): void {
    const u = this.user();
    const newPost: CommunityPost = {
      id: 'post-' + Date.now(),
      author: u.name,
      avatar: u.avatar,
      title,
      category,
      content,
      likes: 1,
      hasLiked: true,
      createdAt: 'Just now',
      comments: [],
    };
    this.communityPosts.update((list) => [newPost, ...list]);
  }

  toggleLikePost(postId: string): void {
    this.communityPosts.update((list) =>
      list.map((p) => {
        if (p.id === postId) {
          const hasLiked = !p.hasLiked;
          const likes = hasLiked ? p.likes + 1 : p.likes - 1;
          return { ...p, likes, hasLiked };
        }
        return p;
      })
    );
  }

  addCommentToPost(postId: string, text: string): void {
    const u = this.user();
    const newComment: CommunityComment = {
      id: 'comm-' + Date.now(),
      author: u.name,
      avatar: u.avatar,
      text,
      createdAt: 'Just now',
    };

    this.communityPosts.update((list) =>
      list.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
      )
    );
  }

  // Chatbot methods
  addChatMessage(sender: 'user' | 'ai', text: string): void {
    const msg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    this.chatMessages.update((msgs) => [...msgs, msg]);
  }

  clearChat(): void {
    this.chatMessages.set([
      {
        id: 'm-init',
        sender: 'ai',
        text: 'Chat history cleared. How can I assist your study session now?',
        timestamp: 'Just now',
      },
    ]);
  }

  // User Profile edit
  updateUserProfile(data: Partial<UserProfile>): void {
    this.user.update((u) => ({ ...u, ...data }));
  }

  // Storage helper
  private loadFromStorage(): void {
    if (!this.isBrowser) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) this.user.set(parsed.user);
        if (parsed.tasks) this.tasks.set(parsed.tasks);
        if (parsed.rewards) this.rewards.set(parsed.rewards);
        if (parsed.communityPosts) this.communityPosts.set(parsed.communityPosts);
        if (parsed.chatMessages) this.chatMessages.set(parsed.chatMessages);
        if (parsed.currentTheme) this.currentTheme.set(parsed.currentTheme);
        if (parsed.currentLanguage) this.currentLanguage.set(parsed.currentLanguage);
      }
    } catch (e) {
      console.warn('Failed to parse localStorage:', e);
    }
  }

  resetAllData(): void {
    if (this.isBrowser) {
      localStorage.removeItem(STORAGE_KEY);
    }
    window.location.reload();
  }
}
