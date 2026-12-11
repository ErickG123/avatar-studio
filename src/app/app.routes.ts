import type { Routes } from '@angular/router';

const unavailablePage = () =>
  import('./features/shared-unavailable/unavailable-page.component').then(
    (module) => module.UnavailablePageComponent,
  );

const unavailableRoutes: Routes = [
  {
    path: 'pose-lab',
    data: {
      title: 'pages.poseLab.title',
      description: 'pages.poseLab.description',
      phase: 'AF-14',
    },
    loadComponent: () =>
      import('./features/pose-lab/pose-lab-page.component').then(
        (module) => module.PoseLabPageComponent,
      ),
  },
  {
    path: 'motion-studio',
    data: { title: 'pages.motion.title', description: 'pages.motion.description', phase: 'AF-15' },
    loadComponent: () =>
      import('./features/motion-studio/motion-studio-page.component').then(
        (module) => module.MotionStudioPageComponent,
      ),
  },
  {
    path: 'scenes',
    data: { title: 'pages.scenes.title', description: 'pages.scenes.description', phase: 'AF-18' },
    loadComponent: () =>
      import('./features/scene-studio/scene-studio-page.component').then(
        (module) => module.SceneStudioPageComponent,
      ),
  },
  {
    path: 'recordings',
    data: {
      title: 'pages.recordings.title',
      description: 'pages.recordings.description',
      phase: 'AF-19',
    },
    loadComponent: () =>
      import('./features/recordings/recordings-page.component').then(
        (module) => module.RecordingsPageComponent,
      ),
  },
  {
    path: 'settings',
    data: {
      title: 'pages.settings.title',
      description: 'pages.settings.description',
      phase: 'AF-02+',
    },
    loadComponent: unavailablePage,
  },
  {
    path: 'diagnostics',
    data: {
      title: 'pages.diagnostics.title',
      description: 'pages.diagnostics.description',
      phase: 'AF-21',
    },
    loadComponent: unavailablePage,
  },
];

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/studio-shell/studio-shell.component').then(
        (module) => module.StudioShellComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard · AvatarForge Studio',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page.component').then(
            (module) => module.DashboardPageComponent,
          ),
      },
      {
        path: 'rig-lab',
        title: 'Rig Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/rig-lab/rig-lab-page.component').then(
            (module) => module.RigLabPageComponent,
          ),
      },
      {
        path: 'hand-lab',
        title: 'Hand Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/hand-lab/hand-lab-page.component').then(
            (module) => module.HandLabPageComponent,
          ),
      },
      {
        path: 'face-lab',
        title: 'Face Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/face-lab/face-lab-page.component').then(
            (module) => module.FaceLabPageComponent,
          ),
      },
      {
        path: 'head-lab',
        title: 'Head Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/head-lab/head-lab-page.component').then(
            (module) => module.HeadLabPageComponent,
          ),
      },
      {
        path: 'audio-lab',
        title: 'Audio Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/audio-lab/audio-lab-page.component').then(
            (module) => module.AudioLabPageComponent,
          ),
      },
      {
        path: 'creator',
        title: 'Creator · AvatarForge Studio',
        loadComponent: () =>
          import('./features/creator/creator-page.component').then(
            (module) => module.CreatorPageComponent,
          ),
      },
      {
        path: 'gestures-lab',
        title: 'Gestures Lab · AvatarForge Studio',
        loadComponent: () =>
          import('./features/gestures-lab/gestures-lab-page.component').then(
            (module) => module.GesturesLabPageComponent,
          ),
      },
      {
        path: 'avatars',
        title: 'Avatars · AvatarForge Studio',
        loadComponent: () =>
          import('./features/creator/avatar-library-page.component').then(
            (module) => module.AvatarLibraryPageComponent,
          ),
      },
      {
        path: 'camera',
        title: 'Camera · AvatarForge Studio',
        loadComponent: () =>
          import('./features/camera/camera-page.component').then(
            (module) => module.CameraPageComponent,
          ),
      },
      ...unavailableRoutes,
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
