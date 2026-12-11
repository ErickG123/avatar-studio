import { describe, expect, it, vi } from 'vitest';
import { MotionScheduler } from './motion-scheduler';
import { MotionSessionController } from './motion-session';

describe('MotionScheduler', () => {
  it('orders profile work with hands first and rejects out-of-profile results', () => {
    const scheduler = new MotionScheduler();
    scheduler.setProfile('complete');
    expect(scheduler.scheduledSources()).toEqual(['hands', 'pose', 'face']);
    expect(scheduler.submit({ source: 'face', timestamp: 10, inferenceMs: 2, data: {} })).toBe(
      true,
    );
    scheduler.setProfile('hands');
    expect(scheduler.submit({ source: 'face', timestamp: 11, inferenceMs: 2, data: {} })).toBe(
      false,
    );
  });

  it('drops old or unordered results and omits stale channels from a render snapshot', () => {
    const scheduler = new MotionScheduler(100);
    expect(
      scheduler.submit({ source: 'hands', timestamp: 100, inferenceMs: 10, data: { frame: 1 } }),
    ).toBe(true);
    expect(
      scheduler.submit({ source: 'hands', timestamp: 100, inferenceMs: 12, data: { frame: 2 } }),
    ).toBe(false);
    const frame = scheduler.createFrame(250);
    expect(frame?.observations['hands']).toBeUndefined();
    expect(frame?.staleSources).toEqual(['hands']);
    expect(scheduler.metrics().droppedFrames).toBe(1);
  });

  it('calculates rates, inference percentiles, and result age from supplied timestamps', () => {
    const scheduler = new MotionScheduler();
    scheduler.setProfile('hands');
    scheduler.recordCameraFrame(0);
    scheduler.recordCameraFrame(100);
    scheduler.recordRenderFrame(0);
    scheduler.recordRenderFrame(50);
    scheduler.recordRenderFrame(100);
    scheduler.submit({ source: 'hands', timestamp: 80, inferenceMs: 10, data: 0 });
    scheduler.submit({ source: 'hands', timestamp: 90, inferenceMs: 20, data: 1 });
    scheduler.createFrame(100);
    expect(scheduler.metrics()).toMatchObject({
      cameraFps: 10,
      renderFps: 20,
      trackingFps: 100,
      inferenceP50Ms: 10,
      inferenceP95Ms: 20,
      estimatedResultAgeMs: 10,
    });
  });
});

describe('MotionSessionController', () => {
  it('owns one initialization, supports pause/resume and disposes resources on stop', async () => {
    const session = new MotionSessionController();
    const dispose = vi.fn();
    expect(await session.start(async () => dispose)).toBe(true);
    expect(await session.start(async () => dispose)).toBe(false);
    session.pause();
    expect(session.state).toBe('paused');
    session.resume();
    expect(session.state).toBe('running');
    await session.stop();
    await session.stop();
    expect(dispose).toHaveBeenCalledOnce();
    expect(session.state).toBe('idle');
  });

  it('cancels an in-flight start and resets calibration when avatar/profile changes', async () => {
    const session = new MotionSessionController();
    let resolve: ((dispose: () => void) => void) | undefined;
    const dispose = vi.fn();
    const starting = session.start(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    await session.stop();
    resolve?.(dispose);
    expect(await starting).toBe(false);
    expect(dispose).toHaveBeenCalledOnce();
    expect(session.setCalibrationKey('avatar-a', 'hands')).toBe(true);
    expect(session.setCalibrationKey('avatar-a', 'hands')).toBe(false);
    expect(session.setCalibrationKey('avatar-a', 'face')).toBe(true);
  });
});
