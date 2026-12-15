import { describe, expect, it, vi } from 'vitest';
import { playlist } from './soundtrack-manifest.ts';
import { scheduleTrack, SoundtrackMix } from './soundtrack-mix.ts';

function gain() {
  return {
    gain: {
      value: 0,
      cancelScheduledValues: vi.fn<AudioParam['cancelScheduledValues']>(),
      setValueAtTime: vi.fn<AudioParam['setValueAtTime']>(),
      linearRampToValueAtTime: vi.fn<AudioParam['linearRampToValueAtTime']>(),
    },
    connect: vi.fn<GainNode['connect']>(),
  };
}

describe('Kinetic soundtrack', () => {
  it('keeps distinct, validated CDN playlists', () => {
    const menu = 'after-midnight-v1.123456789abc.m4a';
    const workshop = 'industrial-pulse-v2.abcdef123456.m4a';
    const manifest = { menu: [null, '../wrong.m4a', menu, menu], workshop: [workshop] };
    expect(playlist(manifest, 'menu')).toEqual([menu]);
    expect(playlist(manifest, 'workshop')).toEqual([workshop]);
    expect(playlist({ menu: workshop }, 'menu')).toEqual([]);
  });

  it('ramps from the current level if mute interrupts the previous ramp', () => {
    const output = gain();
    const context = { currentTime: 0, createGain: () => output };
    const mix = new SoundtrackMix(context as unknown as AudioContext);
    mix.set(1, 1);
    context.currentTime = 0.25;
    mix.set(0, 1);
    expect(output.gain.setValueAtTime).toHaveBeenLastCalledWith(0.25, 0.25);
    expect(output.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0, 1.25);
  });

  it('fades both ends of even a short track and schedules its replacement during fade-out', () => {
    const level = gain();
    const voice = {
      start: vi.fn<AudioBufferSourceNode['start']>(),
      stop: vi.fn<AudioBufferSourceNode['stop']>(),
      connect: vi.fn<() => typeof level>(() => level),
      addEventListener: vi.fn<AudioBufferSourceNode['addEventListener']>(),
    };
    const context = { createGain: () => level, createBufferSource: () => voice } as unknown as AudioContext;
    const output = gain() as unknown as GainNode;
    const buffer = { duration: 3 } as AudioBuffer;
    const track = scheduleTrack(context, output, buffer, 4);
    expect(level.gain.setValueAtTime.mock.calls).toEqual([
      [0, 4],
      [1, 6],
    ]);
    expect(level.gain.linearRampToValueAtTime.mock.calls).toEqual([
      [1, 5],
      [0, 7],
    ]);
    scheduleTrack(context, output, buffer, track.end - track.fade);
    expect(voice.start.mock.calls).toEqual([[4], [6]]);
  });

  it('cancels a queued future track before it starts when the campaign changes', () => {
    const level = gain();
    const voice = {
      start: vi.fn<AudioBufferSourceNode['start']>(),
      stop: vi.fn<AudioBufferSourceNode['stop']>(),
      connect: vi.fn<() => typeof level>(() => level),
      addEventListener: vi.fn<AudioBufferSourceNode['addEventListener']>(),
    };
    const context = { currentTime: 2, createGain: () => level, createBufferSource: () => voice };
    const track = scheduleTrack(
      context as unknown as AudioContext,
      gain() as unknown as GainNode,
      { duration: 10 } as AudioBuffer,
      5,
    );
    track.fadeOut();
    expect(voice.stop).toHaveBeenCalledWith(2);
  });
});
