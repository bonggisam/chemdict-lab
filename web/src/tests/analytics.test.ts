import { afterEach, describe, expect, it, vi } from 'vitest';
import { _resetTrack, eventPath, expName, isAndroidApp, track, trackOpen } from '../lib/analytics';

describe('익명 사용 통계', () => {
  afterEach(() => {
    _resetTrack();
    for (const k of ['window', 'location', 'document', 'sessionStorage']) delete (globalThis as Record<string, unknown>)[k];
  });
  const fakePage = (search: string, referrer = '') => {
    const mem = new Map<string, string>();
    const g = globalThis as Record<string, unknown>;
    g.location = { search };
    g.document = { referrer };
    g.sessionStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
  };

  it('안드로이드 앱에서 열렸는지: ?src=android 또는 앱이 넘긴 경로, 그 탭에서는 계속 기억', () => {
    const count = vi.fn();
    (globalThis as { window?: unknown }).window = { goatcounter: { count } };
    fakePage('?src=android');
    expect(isAndroidApp()).toBe(true);
    (globalThis as Record<string, unknown>).location = { search: '' };
    expect(isAndroidApp()).toBe(true);          // 앱 안에서 주소가 바뀌어도
    trackOpen(); trackOpen();
    expect(count).toHaveBeenCalledTimes(1);
    expect(count.mock.calls[0][0].path).toBe('app/android');
  });

  it('브라우저로 연 웹앱은 안드로이드 앱으로 세지 않는다', () => {
    const count = vi.fn();
    (globalThis as { window?: unknown }).window = { goatcounter: { count } };
    fakePage('?src=web', 'https://www.google.com/');
    expect(isAndroidApp()).toBe(false);
    trackOpen();
    expect(count).not.toHaveBeenCalled();
    fakePage('', 'android-app://kr.chemdict.lab/');
    expect(isAndroidApp()).toBe(true);
  });

  it('경로에는 영문·숫자·-_. 만 남는다 (한글·공백·주소 문자 제거)', () => {
    expect(eventPath('exp', 'cur-rx-titration')).toBe('exp/cur-rx-titration');
    expect(eventPath('board', 'UNO R4 WiFi')).toBe('board/UNO_R4_WiFi');
    expect(eventPath('tool', '김철수/3모둠?x=1')).toBe('tool/_3_x_1');
    expect(eventPath('tool', '')).toBe('tool/unknown');
    expect(eventPath('tool', 'a'.repeat(200)).length).toBeLessThanOrEqual(5 + 60);
  });

  it('선생님이 만든 실험은 내용 대신 custom으로 묶는다', () => {
    expect(expName('my-1x2y3z')).toBe('custom');
    expect(expName('cur-c-chromate')).toBe('cur-c-chromate');
    expect(expName('quick-dht')).toBe('quick-dht');
  });

  it('같은 항목은 한 번만 보내고 이벤트로 보낸다', () => {
    const count = vi.fn();
    (globalThis as { window?: unknown }).window = { goatcounter: { count } };
    track('tool', 'area'); track('tool', 'area'); track('tool', 'derivative'); track('tool', null);
    expect(count).toHaveBeenCalledTimes(2);
    expect(count.mock.calls[0][0]).toEqual({ path: 'tool/area', title: 'tool/area', event: true });
  });
});
